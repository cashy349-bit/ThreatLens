import re

PRINTABLE_RE = re.compile(rb'[\x20-\x7e]{4,}')
URL_RE = re.compile(r'https?://[^\s"\'<>]+', re.IGNORECASE)
IP_RE = re.compile(r'\b\d{1,3}(?:\.\d{1,3}){3}\b')
EMAIL_RE = re.compile(r'[\w\.\-]+@[\w\.\-]+\.\w+')

def extract_strings(data: bytes, min_len: int = 6, limit: int = 500):
    out = []
    for m in PRINTABLE_RE.finditer(data):
        s = m.group().decode('ascii', errors='ignore')
        if len(s) >= min_len:
            out.append(s)
            if len(out) >= limit:
                break
    return out

def extract_indicators(strings):
    text = "\n".join(strings)
    urls = list(dict.fromkeys(URL_RE.findall(text)))[:25]
    ips = list(dict.fromkeys(IP_RE.findall(text)))[:25]
    emails = list(dict.fromkeys(EMAIL_RE.findall(text)))[:10]
    return {"urls": urls, "ips": ips, "emails": emails}
