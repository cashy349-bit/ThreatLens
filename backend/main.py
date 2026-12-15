import os
import io
import zipfile
import tempfile
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from analyzer import analyze_file
from analyzer import url_analyzer
from analyzer import tlsh_hash
from feeds import enrich
import db

app = FastAPI(title="ThreatLens", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DIST = Path(__file__).parent.parent / "frontend" / "dist"


class UrlPayload(BaseModel):
    url: str


@app.on_event("startup")
def _startup():
    db.init()


@app.get("/api/health")
def health():
    return {"ok": True, "version": app.version}


@app.post("/api/analyze")
async def analyze(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(400, "no filename")
    data = await file.read()
    if len(data) > 20 * 1024 * 1024:
        raise HTTPException(413, "file too large (20MB cap)")

    tmp = Path(tempfile.gettempdir()) / f"tl_{os.getpid()}_{file.filename}"
    try:
        tmp.write_bytes(data)
        result = analyze_file(tmp)
        result = enrich(result)
        db.save(result)
        return result
    except Exception as e:
        raise HTTPException(500, f"analysis failed: {str(e)[:200]}")
    finally:
        try:
            tmp.unlink()
        except Exception:
            pass


@app.post("/api/analyze_url")
def analyze_url(payload: UrlPayload):
    if not payload.url or len(payload.url) > 2048:
        raise HTTPException(400, "invalid url")
    try:
        return url_analyzer.analyze_url(payload.url)
    except Exception as e:
        raise HTTPException(500, f"url analysis failed: {str(e)[:200]}")


@app.post("/api/batch")
async def batch(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith((".zip", ".tar", ".tar.gz", ".tgz")):
        raise HTTPException(400, "send a .zip / .tar archive")
    data = await file.read()
    if len(data) > 100 * 1024 * 1024:
        raise HTTPException(413, "archive too large (100MB cap)")

    results = []
    if file.filename.lower().endswith(".zip"):
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as zf:
                for info in zf.infolist()[:50]:
                    if info.is_dir():
                        continue
                    try:
                        inner = zf.read(info)[:20 * 1024 * 1024]
                        tmp = Path(tempfile.gettempdir()) / f"tl_batch_{os.getpid()}_{info.filename.replace('/', '_')}"
                        tmp.write_bytes(inner)
                        try:
                            r = analyze_file(tmp)
                            db.save(r)
                            results.append({
                                "filename": info.filename,
                                "score": r["risk"]["score"],
                                "category": r["risk"]["category"],
                                "verdict": r["risk"]["verdict"],
                                "size": r["hashes"]["size"],
                                "sha256": r["hashes"]["sha256"],
                                "yara_rules": [h["rule"] for h in r["yara_hits"]],
                            })
                        finally:
                            try:
                                tmp.unlink()
                            except Exception:
                                pass
                    except Exception:
                        continue
        except Exception as e:
            raise HTTPException(400, f"bad archive: {str(e)[:120]}")
    else:
        raise HTTPException(400, "only .zip supported in batch v0.2")

    results.sort(key=lambda x: x["score"], reverse=True)
    summary = {
        "count": len(results),
        "critical": sum(1 for r in results if r["category"] == "critical"),
        "high": sum(1 for r in results if r["category"] == "high"),
        "medium": sum(1 for r in results if r["category"] == "medium"),
        "low": sum(1 for r in results if r["category"] == "low"),
    }
    return {"summary": summary, "files": results}


@app.get("/api/scans")
def scans(limit: int = 50):
    return {"scans": db.list_recent(min(limit, 200))}


@app.get("/api/scan/{sha256}")
def get_scan(sha256: str):
    r = db.get_by_sha(sha256)
    if not r:
        raise HTTPException(404, "not found")
    return r


@app.get("/api/similar/{sha256}")
def similar(sha256: str):
    cur = db.get_by_sha(sha256)
    if not cur:
        raise HTTPException(404, "not found")
    my_tlsh = cur.get("tlsh")
    if not my_tlsh:
        return {"similar": []}
    out = []
    for row in db.list_recent_with_tlsh(200):
        if row["sha256"] == sha256 or not row.get("tlsh"):
            continue
        sim = tlsh_hash.similarity(my_tlsh, row["tlsh"])
        if sim is not None and sim >= 70:
            out.append({
                "sha256": row["sha256"],
                "filename": row["filename"],
                "score": row["score"],
                "category": row["category"],
                "similarity": sim,
            })
    out.sort(key=lambda x: x["similarity"], reverse=True)
    return {"similar": out[:10]}


if (DIST / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(DIST / "assets")), name="assets")


@app.get("/{full_path:path}")
def spa(full_path: str):
    index = DIST / "index.html"
    if index.exists():
        return FileResponse(index)
    return {"message": "frontend not built"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8420, log_level="info")
