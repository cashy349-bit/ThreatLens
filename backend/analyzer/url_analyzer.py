import socket
import ssl
import re
from datetime import datetime, timezone
from urllib.parse import urlparse
import httpx

def _tls_cert(host: str, port: int = 443) -> dict | None:
    try:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        with socket.create_connection((host, port), timeout=5) as sock:
            with ctx.wrap_socket(sock, server_hostname=host) as ss:
                cert = ss.getpeercert()
                if not cert:
                    return {"valid": False, "note": "self-signed or unreadable"}
                not_after = cert.get("notAfter", "")
                try:
                    expiry = datetime.strptime(not_after, "%b %d %H:%M:%S %Y %Z").replace(tzinfo=timezone.utc)
                    days_left = (expiry - datetime.now(timezone.utc)).days
                except Exception:
                    days_left = None
                issuer = dict(x[0] for x in cert.get("issuer", [])).get("organizationName", "?")
                return {
                    "valid": True,
                    "issuer": issuer,
                    "not_after": not_after,
                    "days_left": days_left,
                }
    except Exception as e:
        return {"valid": False, "error": str(e)[:100]}

def _whois_age(domain: str) -> dict | None:
    try:
        import whois
        w = whois.whois(domain)
        created = w.creation_date
        if isinstance(created, list):
            created = created[0]
        if not created:
            return None
        if isinstance(created, str):
            created = datetime.fromisoformat(created)
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        age_days = (datetime.now(timezone.utc) - created).days
        return {"created": created.strftime("%Y-%m-%d"), "age_days": age_days}
    except Exception:
        return None

SUSPICIOUS_TLDS = {".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top", ".click", ".zip", ".mov"}
SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly"}
PHISH_WORDS = {"login", "verify", "secure", "account", "update", "confirm", "signin", "wallet", "bank", "paypal", "apple-id", "microsoft"}

def analyze_url(url: str) -> dict:
    if not re.match(r'^https?://', url, re.I):
        url = "http://" + url

    p = urlparse(url)
    host = p.hostname or ""
    domain = host.lower()
    reasons = []
    score = 0

    chain = []
    final_url = url
    status = 0
    try:
        with httpx.Client(follow_redirects=True, timeout=10.0, verify=False) as c:
            r = c.get(url)
            status = r.status_code
            final_url = str(r.url)
            for h in r.history:
                chain.append({"url": str(h.url), "status": h.status_code})
            chain.append({"url": final_url, "status": r.status_code})
    except Exception as e:
        reasons.append(f"fetch error: {str(e)[:80]}")

    hops = len(chain) - 1 if chain else 0
    if hops >= 3:
        score += 15
        reasons.append(f"+15 redirect chain — {hops} hops")
    if hops >= 5:
        score += 15
        reasons.append("+15 long redirect chain (>=5 hops)")

    if any(domain.endswith(s) or f".{s}" in domain for s in SHORTENERS):
        score += 10
        reasons.append("+10 URL shortener — hides destination")

    for tld in SUSPICIOUS_TLDS:
        if domain.endswith(tld):
            score += 12
            reasons.append(f"+12 suspicious TLD: {tld}")
            break

    if any(w in domain for w in PHISH_WORDS) and domain.count(".") >= 2:
        score += 10
        reasons.append("+10 phishing-style hostname")

    if re.match(r'^\d+\.\d+\.\d+\.\d+$', host):
        score += 20
        reasons.append("+20 raw IP as host — no domain")

    tls = _tls_cert(host) if p.scheme == "https" else None
    if tls and tls.get("valid") and tls.get("days_left") is not None:
        if tls["days_left"] < 30:
            score += 10
            reasons.append(f"+10 TLS cert expires in {tls['days_left']} days")
    if p.scheme == "http":
        score += 8
        reasons.append("+8 plain HTTP — no TLS")

    wh = _whois_age(domain) if domain and not re.match(r'^\d+\.\d+\.\d+\.\d+$', host) else None
    if wh:
        if wh["age_days"] < 30:
            score += 25
            reasons.append(f"+25 domain registered {wh['age_days']} days ago")
        elif wh["age_days"] < 180:
            score += 10
            reasons.append(f"+10 young domain ({wh['age_days']} days old)")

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
        "url": url,
        "final_url": final_url,
        "status": status,
        "host": host,
        "redirect_chain": chain,
        "tls": tls,
        "whois": wh,
        "risk": {
            "score": score,
            "category": category,
            "verdict": verdict,
            "reasons": reasons,
        },
    }
