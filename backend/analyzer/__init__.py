from pathlib import Path
from .hashes import compute_hashes
from .entropy import shannon_entropy
from .strings import extract_strings, extract_indicators
from .pe import analyze_pe
from .archive import analyze_archive
from . import yara_scan
from . import tlsh_hash
from .score import score_analysis

MAX_READ = 20 * 1024 * 1024

def analyze_file(path: Path) -> dict:
    path = Path(path)
    with open(path, "rb") as f:
        data = f.read(MAX_READ)

    hashes = compute_hashes(path)
    entropy = shannon_entropy(data)
    strings = extract_strings(data)
    indicators = extract_indicators(strings)

    is_pe = data[:2] == b"MZ"
    pe = analyze_pe(data) if is_pe else None
    archive = analyze_archive(data, path.name)
    yara_hits = yara_scan.scan(data)

    tlsh = tlsh_hash.compute(data)
    result = {
        "filename": path.name,
        "tlsh": tlsh,
        "hashes": hashes,
        "entropy": round(entropy, 2),
        "strings_sample": strings[:20],
        "indicators": indicators,
        "pe": pe,
        "archive": archive if archive.get("type") != "unknown" else None,
        "yara_hits": yara_hits,
        "virustotal": None,
    }
    result["risk"] = score_analysis(result)
    return result
