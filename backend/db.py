import sqlite3
import json
from pathlib import Path

DB_PATH = Path(__file__).parent / "threatlens.db"

def _conn():
    c = sqlite3.connect(DB_PATH)
    c.row_factory = sqlite3.Row
    return c

def init():
    with _conn() as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sha256 TEXT NOT NULL,
                filename TEXT NOT NULL,
                score INTEGER NOT NULL,
                category TEXT NOT NULL,
                tlsh TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                result_json TEXT NOT NULL
            )
        """)
        c.execute("CREATE INDEX IF NOT EXISTS idx_sha ON scans(sha256)")

def save(analysis: dict):
    with _conn() as c:
        c.execute(
            "INSERT INTO scans (sha256, filename, score, category, tlsh, result_json) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (
                analysis["hashes"]["sha256"],
                analysis["filename"],
                analysis["risk"]["score"],
                analysis["risk"]["category"],
                analysis.get("tlsh"),
                json.dumps(analysis),
            ),
        )

def list_recent_with_tlsh(limit: int = 200) -> list:
    with _conn() as c:
        rows = c.execute(
            "SELECT sha256, filename, score, category, tlsh, created_at "
            "FROM scans ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]

def list_recent(limit: int = 50) -> list:
    with _conn() as c:
        rows = c.execute(
            "SELECT sha256, filename, score, category, created_at "
            "FROM scans ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]

def get_by_sha(sha256: str):
    with _conn() as c:
        row = c.execute(
            "SELECT result_json FROM scans WHERE sha256=? ORDER BY id DESC LIMIT 1",
            (sha256,),
        ).fetchone()
        return json.loads(row["result_json"]) if row else None
