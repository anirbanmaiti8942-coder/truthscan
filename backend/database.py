"""SQLite history. Only a short preview of the text is stored, never the full article."""
import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "history.db"


def _conn():
    c = sqlite3.connect(DB_PATH)
    c.row_factory = sqlite3.Row
    return c


def init_db():
    with _conn() as c:
        c.execute("""CREATE TABLE IF NOT EXISTS analyses(
            id INTEGER PRIMARY KEY AUTOINCREMENT, preview TEXT NOT NULL, label TEXT NOT NULL,
            score INTEGER, mode TEXT NOT NULL, result_json TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')))""")


def add(preview, result):
    with _conn() as c:
        cur = c.execute("INSERT INTO analyses(preview,label,score,mode,result_json) VALUES(?,?,?,?,?)",
                        (preview[:200], result["label"], result["score"], result["mode"], json.dumps(result)))
        return cur.lastrowid


def _row(r):
    return {"id": r["id"], "preview": r["preview"], "label": r["label"], "score": r["score"],
            "mode": r["mode"], "created_at": r["created_at"], "result": json.loads(r["result_json"])}


def search(q="", label=""):
    sql, args = "SELECT * FROM analyses WHERE 1=1", []
    if q:
        sql += " AND preview LIKE ?"; args.append(f"%{q}%")
    if label:
        sql += " AND label = ?"; args.append(label)
    with _conn() as c:
        return [_row(r) for r in c.execute(sql + " ORDER BY id DESC LIMIT 200", args)]


def delete(item_id):
    with _conn() as c:
        c.execute("DELETE FROM analyses WHERE id=?", (item_id,))


def clear():
    with _conn() as c:
        c.execute("DELETE FROM analyses")
