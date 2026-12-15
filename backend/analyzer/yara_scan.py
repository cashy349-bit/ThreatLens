from pathlib import Path

try:
    import yara
    YARA_AVAILABLE = True
except ImportError:
    YARA_AVAILABLE = False

RULES_DIR = Path(__file__).parent / "yara_rules"
MAIN_RULES = RULES_DIR / "rules.yar"
CUSTOM_RULES = RULES_DIR / "custom.yar"
_compiled = None

def _load():
    global _compiled
    if _compiled is not None:
        return _compiled
    if not YARA_AVAILABLE:
        return None
    try:
        sources = {}
        if MAIN_RULES.exists():
            sources["main"] = str(MAIN_RULES)
        if CUSTOM_RULES.exists() and CUSTOM_RULES.stat().st_size > 0:
            try:
                yara.compile(filepath=str(CUSTOM_RULES))
                sources["custom"] = str(CUSTOM_RULES)
            except Exception:
                pass
        if not sources:
            return None
        _compiled = yara.compile(filepaths=sources)
        return _compiled
    except Exception:
        return None

def reload_rules():
    global _compiled
    _compiled = None

def validate_rule(rule_text: str) -> tuple[bool, str]:
    if not YARA_AVAILABLE:
        return False, "yara-python not installed"
    try:
        yara.compile(source=rule_text)
        return True, "ok"
    except Exception as e:
        return False, str(e)[:200]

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
                    "rule": rule, "severity": "medium",
                    "description": f"(fallback) matched {p.decode()}",
                    "offset": None, "matched_hex": None,
                })
                break
    return hits

def list_custom_rules() -> str:
    if CUSTOM_RULES.exists():
        return CUSTOM_RULES.read_text()
    return ""

def save_custom_rule(rule_text: str):
    CUSTOM_RULES.write_text(rule_text)
    reload_rules()
