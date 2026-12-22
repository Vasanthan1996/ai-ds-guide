"""Prepare reference plots for rendering. Run only on trusted lesson source."""

import json
import sys
from pathlib import Path
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

folder = Path(sys.argv[1]).resolve()
plt.rcParams.update(
    {"figure.figsize": (6, 3.8), "figure.dpi": 110, "figure.autolayout": True}
)
plt.show = lambda *a, **kw: None
for lesson in json.loads((folder / "story.json").read_text()):
    if lesson.get("plot"):
        exec(lesson["source"], {})
        plt.savefig(folder / (lesson["slug"] + ".png"), dpi=160)
        plt.close("all")
