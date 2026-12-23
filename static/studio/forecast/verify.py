"""Local smoke tests using a temporary HTTP port. No external requests."""

import csv
import http.client
import json
import threading
from copy import deepcopy
from http.server import HTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
import serve
from train import experiment, history, predict

ROOT = Path(__file__).resolve().parent
csv_file = ROOT / "bike-days.csv"
if not csv_file.exists():
    csv_file = ROOT.parent / csv_file.name
dates, rides = history(csv_file)
summary = serve.RESULT
assert summary["training"][2] == 544
assert len(summary["test"]) == len(summary["valid"]) == 90
assert summary["valid"][-1]["date"] < summary["test"][0]["date"]
assert summary["selected"] == min(summary["validation"], key=summary["validation"].get)
for i, row in enumerate(summary["valid"] + summary["test"], len(rides) - 180):
    assert row["actual"] == rides[i] and row["date"] == dates[i]
    assert {**row, **predict(serve.MODEL, rides[i - 7 : i])} == row

# A later observation must never influence an earlier decision.
with TemporaryDirectory() as folder:
    altered = Path(folder) / "changed.csv"
    with csv_file.open() as source:
        rows = list(csv.DictReader(source))
    for k in ("rides", "members"):
        rows[-1][k] = str(int(rows[-1][k]) + 1)
    with altered.open("w", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    _, other = experiment(altered)
    assert summary["valid"] == other["valid"]
    assert summary["test"][:-1] == other["test"][:-1]
    assert summary["test"][-1]["ridge"] == other["test"][-1]["ridge"]
    assert summary["test"][-1]["actual"] != other["test"][-1]["actual"]

body = json.loads((ROOT / "request.json").read_text())
with HTTPServer(("127.0.0.1", 0), serve.Handler) as server:
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    def request(data=None, code=200, content="application/json"):
        conn = http.client.HTTPConnection("127.0.0.1", server.server_port, timeout=5)
        if data is None:
            conn.request("GET", "/health")
        else:
            conn.request(
                "POST", "/forecast", json.dumps(data), {"Content-Type": content}
            )
        response = conn.getresponse()
        assert response.status == code
        result = json.loads(response.read())
        conn.close()
        return result

    try:
        for route in (serve.CHAMPION, "weekly"):
            serve.ROUTE = route
            assert request()["model"] == route
            assert request(body)["rides"] == summary["test"][0][route]
        for invalid in (-1, 1.25, True, None, 1000001, "70"):
            bad = deepcopy(body)
            bad["days"][1]["rides"] = invalid
            request(bad, 400)
        request({**body, "days": body["days"][1:]}, 400)
        request({**body, "days": body["days"][::-1]}, 400)
        request({**body, "target": "2012-10-02"}, 400)
        request(body, 415, "text/plain")
    finally:
        server.shutdown()
        thread.join()
print(
    "Verified all 180 predictions, future isolation, HTTP inputs, selection and rollback."
)
