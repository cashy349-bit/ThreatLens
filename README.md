<p align="center">
  <img src="docs/banner.svg" alt="ThreatLens" width="100%">
</p>

<p align="center">
  <a href="#install"><img src="https://img.shields.io/badge/install-2%20minutes-brightgreen?style=flat-square" alt="install"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="license"></a>
  <img src="https://img.shields.io/badge/backend-FastAPI-009688?style=flat-square" alt="FastAPI">
  <img src="https://img.shields.io/badge/frontend-React%20%2B%20TS-3178c6?style=flat-square" alt="React">
  <img src="https://img.shields.io/badge/rules-YARA-c4302b?style=flat-square" alt="YARA">
  <img src="https://img.shields.io/badge/telemetry-zero-black?style=flat-square" alt="zero telemetry">
  <img src="https://img.shields.io/badge/platform-Termux%20%7C%20Linux%20%7C%20macOS-lightgrey?style=flat-square" alt="platform">
</p>

<h3 align="center">File triage, in one drop.</h3>

<p align="center">
  Drop a suspicious file. Get a 0-100 risk score where <strong>every point is traceable</strong> — a YARA rule, a PE section entropy, a suspicious API import, or a VirusTotal hit.<br>
  No accounts. No cloud upload. Nothing leaves your machine.
</p>

## Why ThreatLens

Triaging one suspicious file usually means **six tools, four browser tabs, and copy-pasting hashes into VirusTotal at 3 AM.**

ThreatLens does it in one drop. Every point in the score shows up in `risk.reasons` — no black box. You can point at any number and say *that is the YARA rule that fired, that is the PE section that looks packed, that is the VirusTotal engine that flagged it.*

If you are on an air-gapped machine or under a no-cloud-uploads rule, it still works — VirusTotal is optional enrichment, not a dependency.

## Features

| | |
|---|---|
| **Hashes** | MD5 · SHA1 · SHA256 |
| **Entropy** | Shannon entropy — flags packed/encrypted payloads above 7.2 |
| **PE analysis** | Sections, per-section entropy, imports, DLLs via pefile |
| **Archive inspection** | zip / tar listing, compression ratio, ratio-bomb detection |
| **Strings to IOCs** | Printable strings -> URLs, IPs, emails |
| **YARA** | Bundled rules: PowerShell-encoded, Mimikatz, credential harvest, download-execute, dropper, anti-VM |
| **URL reputation** | Redirect chain, TLS cert, WHOIS age, phishing patterns — no API key |
| **Batch mode** | Drop a .zip → sorted risk table across every file inside |
| **Score breakdown** | Click the score — every point traced to a rule + byte offset |
| **TLSH similarity** | Fuzzy hash detection — near-duplicate samples clustered |
| **Feeds** | VirusTotal (optional key), MalwareBazaar (free) |
| **Scoring** | 0-100 with a per-point reason trace |
| **History** | SQLite, queryable at /api/scans |
| **UI** | React + TypeScript + Tailwind, animated score ring, drag-anywhere, Ctrl/Cmd+V paste |

## Install

**Requirements:** Python 3.10+. Node 18+ only if you rebuild the frontend — prebuilt assets ship in `frontend/dist/`.

```bash
git clone https://github.com/cashy349-bit/ThreatLens.git
cd ThreatLens
pip install -r requirements.txt
pip install yara-python --no-binary yara-python   # Termux/ARM64
cd backend
python main.py
```

Open **http://127.0.0.1:8420/** — the built UI loads from `frontend/dist/`.

### Termux / Android

```bash
pkg install -y python git clang rust make openssl libffi automake autoconf libtool pkg-config
export ANDROID_API_LEVEL=$(getprop ro.build.version.sdk 2>/dev/null || echo 24)
pip install -r requirements.txt
pip install yara-python --no-binary yara-python
cd backend && python main.py
```

### Optional: VirusTotal

```bash
# get a free key: https://www.virustotal.com/gui/join-us -> avatar -> API key
export VT_API_KEY="your-key"
cd backend && python main.py
```

Without a key, ThreatLens runs fully offline and still produces a complete score.

## Usage

**UI:** drag a file, click **Choose file**, or Ctrl/Cmd+V to paste.

**API:**

```bash
curl -F "file=@samples/suspicious_ps.txt" http://127.0.0.1:8420/api/analyze
```

## Samples

| File | Expected |
|---|---|
| `samples/suspicious_ps.txt` | 15 · medium · PowerShell-encoded |
| `samples/mimikatz_strings.txt` | 30 · medium · Mimikatz + credential harvest |
| `samples/vm_detect.txt` | 15 · medium · anti-VM |

## Architecture

```
file -> analyzer/   hashes · entropy · strings · PE · archive · YARA
         feeds/      VirusTotal (opt) · MalwareBazaar
         score.py    0-100 + reasons
         SQLite      scan history
         FastAPI     /api/analyze · /api/scans
         frontend/   React + TS + Tailwind
```

## License

MIT — see [LICENSE](LICENSE).
