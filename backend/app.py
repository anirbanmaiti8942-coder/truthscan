"""TruthScan API.  Run:  cd backend && python app.py"""
import logging
from flask import Flask, jsonify, request
import database
from model import Detector
from preprocessing import ValidationError, sanitize

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024
logging.basicConfig(level=logging.INFO)
database.init_db()
detector = Detector()

SAMPLES = [
    {"title": "Neutral wire-style report", "text": "The city council voted 7-2 on Tuesday to approve a new transit budget, according to a statement from the mayor's office. Officials said construction on the two new bus lines is expected to begin next spring, and the council will review costs quarterly."},
    {"title": "Sensational claim", "text": "SHOCKING!!! Scientists CLAIM a secret miracle cure was banned by the government and EXPOSED by insiders! Everyone knows doctors don't want you to see this. Share before it gets deleted!"},
    {"title": "Short headline", "text": "Local library extends opening hours for the summer reading programme"},
]


@app.after_request
def headers(r):
    r.headers["X-Content-Type-Options"] = "nosniff"
    r.headers["Cache-Control"] = "no-store"
    return r


@app.get("/api/health")
def health():
    return {"status": "ok", "mode": detector.mode}


@app.get("/api/samples")
def samples():
    return jsonify(SAMPLES)


@app.post("/api/analyze")
def analyze():
    body = request.get_json(silent=True) or {}
    try:
        text = sanitize(body.get("text"))
    except ValidationError as e:
        return jsonify(error=str(e)), 400
    result = detector.analyze(text)
    result["id"] = database.add(text, result)
    return jsonify(result)


@app.get("/api/history")
def history():
    return jsonify(database.search(request.args.get("q", "")[:100], request.args.get("label", "")[:40]))


@app.delete("/api/history")
def clear_history():
    database.clear()
    return "", 204


@app.delete("/api/history/<int:item_id>")
def delete_item(item_id):
    database.delete(item_id)
    return "", 204


@app.errorhandler(413)
def too_big(_):
    return jsonify(error="Request too large."), 413


@app.errorhandler(Exception)
def fail(e):
    if hasattr(e, "code") and isinstance(e.code, int) and e.code < 500:
        return jsonify(error=getattr(e, "description", "Bad request")), e.code
    app.logger.exception("Unhandled error")
    return jsonify(error="Something went wrong on the server. Try again."), 500


if __name__ == "__main__":
    app.run(port=5000, debug=False)
