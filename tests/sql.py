"""Run the downloadable SQL book and check every lab solution against its data."""

import contextlib
import io
import json
import subprocess
from pathlib import Path

book = json.loads(Path("static/studio/notebooks/sql.ipynb").read_text())
labs = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import {lessons} from './src/studio/lessons.mjs';console.log(JSON.stringify(lessons.filter(l=>l.sql)))",
        ]
    )
)
cells = ["".join(c["source"]) for c in book["cells"] if c["cell_type"] == "code"]
assert len(cells) == 1 + len(labs) * 2
ns = {}
exec(cells[0], ns)
for i, l in enumerate(labs):
    for cell in cells[1 + 2 * i : 3 + 2 * i]:
        with contextlib.redirect_stdout(io.StringIO()) as output:
            exec(cell, ns)
        assert output.getvalue().strip() == l["expected"], (
            l["slug"],
            output.getvalue(),
        )
    with contextlib.redirect_stdout(io.StringIO()) as output:
        ns["report"](l["solution"])
    assert output.getvalue().strip() == l["target"], (l["slug"], output.getvalue())
ns["db"].close()
print(
    "Validated SQL notebook, starter outputs and solutions for", len(labs), "lessons."
)
