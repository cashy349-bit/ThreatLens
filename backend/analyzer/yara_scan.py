from pathlib import Path

try:
    import yara
    YARA_AVAILABLE = True
except ImportError:
    YARA_AVAILABLE = False

RULES_PATH = Path(__file__).parent / "yara_rules" / "rules.yar"
_compiled = None

def _load():
    global _compiled
    if _compiled is not None:
        return _compiled
    if not YARA_AVAILABLE:
        return None
    try:
        _compiled = yara.compile(filepath=str(RULES_PATH))
        return _compiled
    except Exception:
        return None

FALLBACK_PATTERNS = {
    "Suspicious_PowerShell_Encoded": [b"powershell", b"FromBase64String"],
    "Suspicious_Mimikatz_Strings":  [b"mimikatz", b"sekurlsa"],
    "Suspicious_Network_Download":  [b"DownloadString", b"Invoke-WebRequest"],
    "Suspicious_AntiAnalysis":      [b"VBoxService", b"IsDebuggerPresent"],
}

def scan(data: bytes) -> list:
    rules = _load()
    if rules is not None:
        try:
            matches = rules.match(data=data)
            out = []
            for m in matches:
                instances = getattr(m, "instances", [])
                inst = instances[0] if instances else None
                offset = int(inst.offset) if inst else None
                matched = inst.matched_data.hex()[:64] if inst else None
                out.append({
                    "rule": m.rule,
                    "severity": (m.meta or {}).get("severity", "low"),
                    "description": (m.meta or {}).get("description", ""),
                    "offset": hex(offset) if offset is not None else None,
                    "matched_hex": matched,
                })
            return out
        except Exception:
            pass

    low = data.lower()
    hits = []
    for rule, patterns in FALLBACK_PATTERNS.items():
        for p in patterns:
            if p in low:
                hits.append({
                    "rule": rule,
                    "severity": "medium",
                    "description": f"(fallback) matched {p.decode()}",
                    "offset": None,
                    "matched_hex": None,
                })
                break
    return hits
