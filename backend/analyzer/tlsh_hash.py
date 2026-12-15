try:
    import tlsh
    TLSH_AVAILABLE = True
except ImportError:
    tlsh = None
    TLSH_AVAILABLE = False

def compute(data: bytes) -> str | None:
    if not TLSH_AVAILABLE:
        return None
    if len(data) < 50:
        return None
    try:
        h = tlsh.hash(data)
        return h if h != "TNULL" else None
    except Exception:
        return None

def similarity(h1: str, h2: str) -> int | None:
    if not TLSH_AVAILABLE or not h1 or not h2:
        return None
    try:
        d = tlsh.diff(h1, h2)
        return max(0, 100 - d)
    except Exception:
        return None
