# ThreatLens

**Local-first file triage for SOC analysts.**

Drop a file → get a risk score, a list of indicators, and a reason for every point. No cloud, no accounts, no telemetry — everything stays on the machine.

## Why

Triaging one suspicious file means 6 tools, 4 browser tabs, and copy-pasting hashes into VirusTotal at 3 AM. ThreatLens does it in one command, entirely local. Every point in the score is traceable to a rule or a feed hit — no opaque black box.

## Install

```bash
git clone https://github.com/YOUR_USERNAME/threatlens.git
cd threatlens
pip install -r requirements.txt
pip install yara-python --no-binary yara-python   # needed on Termux/ARM64
cd backend
python main.py
