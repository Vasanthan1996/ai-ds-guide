"""Offline evaluation on the handbook eval set (static/data/handbook_eval.csv).

    python eval/run_eval.py                    # report + regression gate against eval/baseline.json
    python eval/run_eval.py --update-baseline  # after a reviewed improvement, record the new scores

Metrics
  key_facts  answerable questions whose reference numbers (days, ₹ amounts…) all appear in the answer
  cited      answerable questions answered with a [handbook section] citation
  abstained  unanswerable questions where the copilot says it doesn't know instead of guessing
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from copilot.core import ask, kt  # noqa: E402

EVAL = ROOT.parents[1] / "static" / "data" / "handbook_eval.csv"
BASELINE = ROOT / "eval" / "baseline.json"
TOLERANCE = 0.02
ABSTAIN = re.compile(r"not sure|couldn't find|don't know|no information|contact hr|ask hr", re.I)


def key_facts(reference: str) -> list[str]:
    return re.findall(r"₹?\d[\d,]*(?:\.\d+)?", reference)


def evaluate() -> pd.DataFrame:
    rows = []
    for case in pd.read_csv(EVAL).itertuples():
        kt.reset()
        r = ask(case.question, "KA-1042")
        facts = key_facts(case.reference_answer)
        rows.append({"question": case.question, "answerable": bool(case.answerable),
                     "facts_found": all(f in r.answer for f in facts) if facts else None,
                     "cited": "[" in r.answer, "abstained": bool(ABSTAIN.search(r.answer)),
                     "tokens": r.usage["input_tokens"] + r.usage["output_tokens"]})
    return pd.DataFrame(rows)


def scores(df: pd.DataFrame) -> dict:
    ans, unans = df[df.answerable], df[~df.answerable]
    return {"key_facts": round(float(ans.facts_found.dropna().mean()), 3), "cited": round(float(ans.cited.mean()), 3),
            "abstained": round(float(unans.abstained.mean()), 3)}


if __name__ == "__main__":
    df = evaluate()
    now = scores(df)
    base = json.loads(BASELINE.read_text()) if BASELINE.exists() else now
    print(f"{len(df)} questions ({df.answerable.sum()} answerable) · avg tokens {df.tokens.mean():.0f}")
    for k, v in now.items():
        print(f"  {k:10} {v:6.1%}   baseline {base[k]:6.1%}   {'✅' if v >= base[k] - TOLERANCE else '❌ regression'}")
    if "--update-baseline" in sys.argv:
        BASELINE.write_text(json.dumps(now, indent=2) + "\n")
        print("baseline updated")
    sys.exit(0 if all(v >= base[k] - TOLERANCE for k, v in now.items()) else 1)
