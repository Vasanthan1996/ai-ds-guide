import { columns, sampleSQL } from './briefs.mjs'
import { sqlText } from './checks.mjs'
const credit =
  'Bike Sharing by Hadi Fanaee-T, UCI Machine Learning Repository, https://doi.org/10.24432/C5W894, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Selected daily fields, renamed columns and derived examples. Changed rows are identified test fixtures.'
const runner = `"""Run with Python 3.12 from this folder. Only run code that you wrote or reviewed."""
import json
import runpy
from pathlib import Path

root = Path(__file__).parent
cases = json.loads((root / "checks.json").read_text())
out = root / "report.json"
out.unlink(missing_ok=True)
results = []
for task in cases:
    path = root / task["file"]
    if path.suffix == ".sql":
        import duckdb
        db = duckdb.connect()
        db.execute("CREATE TABLE rentals AS SELECT * FROM read_csv_auto(?)", [str(root/"bike-days.csv")])
        query = path.read_text().strip().removesuffix(";")
    else:
        fn = runpy.run_path(str(path))[task["function"]]
    for case in task["cases"]:
        expected = case["expected"]
        if path.suffix == ".sql":
            db.execute("CREATE OR REPLACE TEMP VIEW sample AS " + case["setup"])
            result = db.execute("SELECT * FROM (" + query + "\\n) AS report LIMIT 101")
            if [col[0] for col in result.description] != task["columns"]:
                raise ValueError("Check the column names in " + path.name)
            actual = [list(x) for x in result.fetchall()]
        else:
            try:
                actual = fn(*case["input"])
            except Exception as exc:
                actual = {"raises": type(exc).__name__}
        def matches(a, b):
            if isinstance(b, list):
                return isinstance(a, (list, tuple)) and len(a) == len(b) and all(matches(x, y) for x, y in zip(a,b))
            if isinstance(b, (int,float)) and not isinstance(b, bool):
                return type(a) in (float,int) and a == b
            return type(a) is type(b) and a == b
        if not matches(actual, expected):
            raise AssertionError((path.name, case["name"], actual, expected))
        results.append(dict(task=task["id"], case=case["name"], result=actual))
        print("PASS", path.name, case["name"])
    if path.suffix == ".sql":
        db.close()
out.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
print(len(results), "checks passed. Review report.json before sharing.")
`
const serve = `"""Serve only the verified example outputs on localhost for a release rehearsal."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json

report = Path(__file__).with_name("report.json").read_bytes()
json.loads(report)
class Report(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path not in ("/health", "/report"):
            self.send_error(404)
            return
        body = b'{"status":"ok"}' if self.path == "/health" else report
        self.send_response(200)
        self.send_header("Content-Type","application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8765), Report).serve_forever()
`
export function portfolio(brief, entry, csv) {
  const files = { 'check.py': runner, 'serve_report.py': serve }
  const checks = brief.tasks.map((t) => {
    const record = entry[t.id]
    const file = t.id + (brief.sql ? '.sql' : '.py')
    files[file] = (brief.sql ? sqlText(record.code) : record.code) + '\n'
    return {
      id: t.id,
      file,
      columns: columns[t.id],
      function: brief.sql ? undefined : t.starter.match(/def (\w+)/)[1],
      cases: t.cases.map(([name, input, expected]) => ({
        name,
        input,
        expected,
        setup: brief.sql ? sampleSQL(input) : undefined,
      })),
    }
  })
  files['checks.json'] = JSON.stringify(checks, null, 2)
  if (brief.sql) files['bike-days.csv'] = csv
  files['README.md'] =
    [
      '# ' + brief.title,
      brief.goal,
      '## Decision record',
      ...brief.prompts.flatMap((q, i) => ['### ' + q, entry.notes[i].trim()]),
      '## Evidence',
      ...brief.tasks.map(
        (t) =>
          '- ' +
          t.title +
          ' · ' +
          t.cases.length +
          ' practice cases' +
          (entry[t.id].assisted ? ' · reference viewed' : '') +
          '\n\n' +
          t.brief,
      ),
      '## Reproduce on Python 3.12',
      'Review the source before running it. Run these commands in this folder. Use a fresh virtual environment.',
      '~~~bash\n' +
        (brief.sql ? 'python -m pip install duckdb\n' : '') +
        'python check.py\npython serve_report.py\n~~~',
      'Check http://127.0.0.1:8765/health and http://127.0.0.1:8765/report in a browser. This read-only local exercise serves JSON from the latest successful check. Stop with Ctrl+C before changing files. It is not a production prediction service.',
      '## Release drill',
      '1. Commit a passing version and label it v1. Record the output and one known limitation.\n2. Stop the local server. In a separate branch, deliberately break one rule. Run python check.py and confirm the failing case blocks a new report.\n3. Restore the passing logic, rerun all checks, restart and compare one response against v1. Record what failed, who would respond and how you would monitor it.',
      '## Independent extension',
      brief.next,
      '## Scope',
      'This is personal practice on supplied cases. Passing them does not certify production readiness. Review the reasoning and add an original edge case before sharing.',
      ...(brief.sql || brief.skill.includes('backtesting') ? ['## Data credit', credit] : []),
    ].join('\n\n') + '\n'
  return files
}
