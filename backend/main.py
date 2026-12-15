import os
import io
import zipfile
import tempfile
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel

from analyzer import analyze_file
from analyzer import url_analyzer
from analyzer import tlsh_hash
from analyzer import yara_scan
from feeds import enrich
import db

app = FastAPI(title="ThreatLens", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DIST = Path(__file__).parent.parent / "frontend" / "dist"


class UrlPayload(BaseModel):
    url: str

class RulePayload(BaseModel):
    rule: str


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
        raise HTTPException(400, "only .zip supported in batch")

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


# --- YARA Studio ---
@app.get("/api/rules")
def get_rules():
    return {"custom": yara_scan.list_custom_rules()}


@app.post("/api/rules")
def add_rule(payload: RulePayload):
    ok, msg = yara_scan.validate_rule(payload.rule)
    if not ok:
        raise HTTPException(400, f"invalid rule: {msg}")
    yara_scan.save_custom_rule(payload.rule)
    return {"ok": True, "saved": True}


# --- hash lookup ---
@app.get("/api/hash/{sha256}")
def lookup_hash(sha256: str):
    sha256 = sha256.strip().lower()
    if len(sha256) != 64 or not all(c in "0123456789abcdef" for c in sha256):
        raise HTTPException(400, "invalid sha256")
    r = db.get_by_sha(sha256)
    if r:
        return {"found": True, "source": "local", "result": r}
    vt = None
    try:
        from feeds import virustotal
        vt = virustotal.lookup(sha256)
    except Exception:
        pass
    return {"found": False, "source": "virustotal" if vt else "none", "virustotal": vt}


# --- printable HTML report ---
@app.get("/report/{sha256}", response_class=HTMLResponse)
def report(sha256: str):
    r = db.get_by_sha(sha256)
    if not r:
        raise HTTPException(404, "not found")
    risk = r.get("risk", {})
    yara = r.get("yara_hits", [])
    reasons = risk.get("reasons", [])
    hashes = r.get("hashes", {})
    cat = risk.get("category", "low")
    colors = {"low": "#34d399", "medium": "#fbbf24", "high": "#fb923c", "critical": "#f87171"}
    col = colors.get(cat, "#34d399")

    yara_html = "".join(
        f"<tr><td style='font-family:monospace'>{h['rule']}</td>"
        f"<td><span class='sev {h.get('severity','low')}'>{h.get('severity','low')}</span></td>"
        f"<td style='color:#555;font-size:12px'>{h.get('description','')}</td></tr>"
        for h in yara
    ) or "<tr><td colspan=3 style='color:#888'>no YARA hits</td></tr>"

    reasons_html = "".join(f"<li>{x}</li>" for x in reasons) or "<li>no contributing rules</li>"

    html = f"""<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>ThreatLens report — {sha256[:16]}</title>
<style>
  body {{ font-family: -apple-system, system-ui, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1.5rem; color: #1a1a1a; }}
  h1 {{ font-size: 1.5rem; margin-bottom: 0.25rem; }}
  h2 {{ font-size: 1rem; text-transform: uppercase; letter-spacing: 0.08em; color: #666; margin-top: 2rem; border-bottom: 1px solid #e0e0e0; padding-bottom: 0.5rem; }}
  .sub {{ color: #666; font-size: 0.9rem; margin: 0; }}
  .verdict {{ display: inline-block; padding: 0.5rem 1.25rem; border-radius: 8px; background: {col}; color: white; font-weight: 700; font-size: 1.1rem; margin: 1rem 0; }}
  .score {{ font-size: 3rem; font-weight: 700; color: {col}; line-height: 1; }}
  .score-den {{ font-size: 1rem; color: #666; }}
  .kv {{ display: grid; grid-template-columns: 120px 1fr; gap: 0.4rem 1rem; font-size: 0.9rem; }}
  .kv dt {{ color: #666; }}
  .kv dd {{ font-family: monospace; margin: 0; word-break: break-all; font-size: 0.82rem; }}
  table {{ width: 100%; border-collapse: collapse; font-size: 0.9rem; }}
  td, th {{ padding: 0.5rem 0.75rem; text-align: left; border-bottom: 1px solid #e0e0e0; }}
  th {{ font-size: 0.75rem; text-transform: uppercase; color: #666; }}
  .sev {{ padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; text-transform: uppercase; }}
  .sev.low {{ background: #e8f8f0; color: #059669; }}
  .sev.medium {{ background: #fef3c7; color: #b45309; }}
  .sev.high {{ background: #fed7aa; color: #c2410c; }}
  .sev.critical {{ background: #fecaca; color: #dc2626; }}
  @media print {{ body {{ margin: 0.5rem; }} }}
</style></head>
<body>
  <h1>ThreatLens — Analysis Report</h1>
  <p class="sub">File: {r.get('filename','?')} · {r.get('hashes',{}).get('size',0)} bytes</p>

  <div class="score">{risk.get('score',0)}<span class="score-den">/100</span></div>
  <div class="verdict">{risk.get('verdict','?')}</div>

  <h2>Hashes</h2>
  <dl class="kv">
    <dt>SHA256</dt><dd>{hashes.get('sha256','')}</dd>
    <dt>SHA1</dt><dd>{hashes.get('sha1','')}</dd>
    <dt>MD5</dt><dd>{hashes.get('md5','')}</dd>
    <dt>TLSH</dt><dd>{r.get('tlsh') or 'n/a'}</dd>
  </dl>

  <h2>Reasons</h2>
  <ul>{reasons_html}</ul>

  <h2>YARA hits ({len(yara)})</h2>
  <table><thead><tr><th>rule</th><th>severity</th><th>description</th></tr></thead>
  <tbody>{yara_html}</tbody></table>

  <h2>Metadata</h2>
  <dl class="kv">
    <dt>entropy</dt><dd>{r.get('entropy', 0)}</dd>
    <dt>file type</dt><dd>{'PE' if r.get('pe') else 'archive' if r.get('archive') else 'other'}</dd>
  </dl>

  <p style="margin-top:3rem;font-size:11px;color:#999;text-align:center">
    Generated by ThreatLens — local-first file triage · threatlens · {sha256[:16]}
  </p>
</body></html>"""
    return html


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
