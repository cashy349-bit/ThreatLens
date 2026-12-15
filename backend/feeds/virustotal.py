import os
import httpx

VT_URL = "https://www.virustotal.com/api/v3/files/{}"

def lookup(sha256: str):
    key = os.environ.get("VT_API_KEY", "").strip()
    if not key:
        return None
    try:
        r = httpx.get(
            VT_URL.format(sha256),
            headers={"x-apikey": key},
            timeout=15.0,
        )
        if r.status_code == 404:
            return {"error": "not found in VirusTotal"}
        if r.status_code != 200:
            return {"error": f"vt http {r.status_code}"}
        data = r.json().get("data", {}).get("attributes", {})
        stats = data.get("last_analysis_stats", {})
        return {
            "malicious": stats.get("malicious", 0),
            "suspicious": stats.get("suspicious", 0),
            "undetected": stats.get("undetected", 0),
            "total": sum(stats.values()),
        }
    except httpx.HTTPError as e:
        return {"error": str(e)[:120]}
