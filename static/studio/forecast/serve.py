"""Local inference rehearsal. Run train.py first. Keep this service on loopback."""

from datetime import date, timedelta
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json
import sys

from train import predict

ROOT = Path(__file__).resolve().parent
MODEL = json.loads((ROOT / "model.json").read_text())
RESULT = json.loads((ROOT / "evaluation.json").read_text())
VERSION = "rides-1"
CHAMPION = RESULT["selected"]
ROUTE = CHAMPION


def forecast(body, route):
    if type(body) is not dict or set(body) != {"target", "days"}:
        raise ValueError("Provide target and days only.")
    target = date.fromisoformat(body["target"])
    if body["target"] != target.isoformat():
        raise ValueError("Use YYYY-MM-DD")
    days = body["days"]
    if type(days) is not list or len(days) != 7:
        raise ValueError("Provide seven completed days.")
    counts = []
    for i, row in enumerate(days):
        expected = (target - timedelta(days=7 - i)).isoformat()
        if (
            type(row) is not dict
            or set(row) != {"date", "rides"}
            or row["date"] != expected
        ):
            raise ValueError("Expected date and rides for " + expected)
        counts.append(row["rides"])
    guesses = predict(MODEL, counts)
    return dict(
        version=VERSION, model=route, target=target.isoformat(), rides=guesses[route]
    )


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, value):
        data = json.dumps(value, allow_nan=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path != "/health":
            return self.send_json(404, {"error": "Use GET /health"})
        self.send_json(200, dict(version=VERSION, model=ROUTE))

    def do_POST(self):
        if self.path != "/forecast":
            return self.send_json(404, {"error": "Use POST /forecast"})
        if self.headers.get_content_type() != "application/json":
            return self.send_json(415, {"error": "Use application/json"})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 4096:
                raise ValueError("Provide 1 to 4096 bytes")
            body = json.loads(self.rfile.read(size))
            result = forecast(body, ROUTE)
        except (ValueError, TypeError, OverflowError, RecursionError):
            return self.send_json(
                400,
                {
                    "error": "Check the target date and the seven preceding whole counts in order."
                },
            )
        self.send_json(200, result)


if __name__ == "__main__":
    if sys.argv[1:] == ["--fallback"]:
        ROUTE = "weekly"
    elif sys.argv[1:]:
        raise SystemExit("Usage: python serve.py [--fallback]")
    with HTTPServer(("127.0.0.1", 8765), Handler) as server:
        print("http://127.0.0.1:8765/health", VERSION, ROUTE, flush=True)
        server.serve_forever()
