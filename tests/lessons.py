"""Run only the course examples from this repository. SQL parity runs in the browser."""

import contextlib, io, json, subprocess, sys, os

os.environ["MPLBACKEND"] = "Agg"
import matplotlib.pyplot as plt

lessons = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            'import {lessons} from "./src/studio/lessons.mjs";console.log(JSON.stringify(lessons))',
        ]
    )
)
for lab in lessons:
    if lab.get("retail"):
        continue  # tested by tests/retail.mjs and tests/retail-browser.py
    assert lab["solution"] != lab["source"]
    assert len(lab["steps"]) == len(lab["source"].splitlines()), lab["slug"]
    if lab["sql"]:
        continue
    for key, expected in [("source", "expected"), ("solution", "target")]:
        sys.stdin = io.StringIO("3\n")
        with contextlib.redirect_stdout(io.StringIO()) as out:
            exec(lab[key], {})
        if lab.get("plot"):
            assert len(plt.get_fignums()) == 1 and plt.gca().has_data(), lab["slug"]
            plt.close("all")
        assert out.getvalue().strip() == lab[expected], (
            lab["slug"],
            key,
            out.getvalue(),
            lab[expected],
        )
print(
    "Verified examples and solutions for",
    sum(not l.get("retail") for l in lessons),
    "labs including layout checks for SQL.",
)
