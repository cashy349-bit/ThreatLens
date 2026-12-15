SEVERITY_WEIGHT = {"low": 5, "medium": 15, "high": 30, "critical": 50}

def score_analysis(analysis: dict) -> dict:
    score = 0
    reasons = []

    for hit in analysis.get("yara_hits") or []:
        w = SEVERITY_WEIGHT.get(hit.get("severity", "low"), 5)
        score += w
        reasons.append(f"+{w} rule: {hit['rule']}")

    vt = analysis.get("virustotal") or {}
    if vt.get("malicious", 0) > 0:
        ratio = vt["malicious"] / max(vt.get("total", 1), 1)
        pts = min(40, int(ratio * 50))
        score += pts
        reasons.append(f"+{pts} VirusTotal {vt['malicious']}/{vt['total']} engines flagged")

    if (analysis.get("entropy") or 0) > 7.2:
        score += 10
        reasons.append("+10 high entropy (packed/encrypted payload)")

    pe = analysis.get("pe") or {}
    if pe.get("imports"):
        suspicious_imports = {"VirtualAlloc", "WriteProcessMemory",
                              "CreateRemoteThread", "SetWindowsHookEx"}
        names = {i["name"] for i in pe["imports"]}
        overlap = names & suspicious_imports
        if overlap:
            pts = min(20, len(overlap) * 6)
            score += pts
            reasons.append(f"+{pts} suspicious API imports: {', '.join(sorted(overlap))}")

    score = min(score, 100)
    if score >= 70:
        category, verdict = "critical", "likely malicious"
    elif score >= 40:
        category, verdict = "high", "suspicious"
    elif score >= 15:
        category, verdict = "medium", "worth a look"
    else:
        category, verdict = "low", "likely benign"

    return {
        "score": score,
        "category": category,
        "verdict": verdict,
        "reasons": reasons,
    }
