from . import virustotal, malwarebazaar

def enrich(analysis: dict) -> dict:
    sha = analysis["hashes"]["sha256"]
    analysis["virustotal"] = virustotal.lookup(sha)
    analysis["malwarebazaar"] = malwarebazaar.lookup(sha)
    return analysis
