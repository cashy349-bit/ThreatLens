import os
import tempfile
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from analyzer import analyze_file
from feeds import enrich
import db

app = FastAPI(title="ThreatLens", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DIST = Path(__file__).parent.parent / "frontend" / "dist"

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

@app.get("/api/scans")
def scans(limit: int = 50):
    return {"scans": db.list_recent(min(limit, 200))}

@app.get("/api/scan/{sha256}")
def get_scan(sha256: str):
    r = db.get_by_sha(sha256)
    if not r:
        raise HTTPException(404, "not found")
    return r

# Serve frontend assets
if (DIST / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(DIST / "assets")), name="assets")

@app.get("/{full_path:path}")
def spa(full_path: str):
    # API routes are already matched above — anything else is the SPA
    index = DIST / "index.html"
    if index.exists():
        return FileResponse(index)
    return {"message": "frontend not built — run 'npm run build' in frontend/"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8420, log_level="info")
