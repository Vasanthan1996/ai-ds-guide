"""Train the Arivu one-day rental study. Requires Python 3.11+ and NumPy."""

import csv
import json
from datetime import date, timedelta
from pathlib import Path

import numpy as np


# %% History
def history(path):
    with path.open(encoding="utf-8") as source:
        rows = list(csv.DictReader(source))
    if len(rows) != 731:
        raise ValueError("Expected 731 consecutive dates")
    for i, row in enumerate(rows):
        expected = date(2011, 1, 1) + timedelta(days=i)
        if row["ride_date"] != expected.isoformat():
            raise ValueError(
                f"Expected {expected}. Check ordering, duplicates and gaps."
            )
        count = int(row["rides"])
        if count < 0 or int(row["members"]) + int(row["casual"]) != count:
            raise ValueError(f"Check counts for {expected}")
    return [r["ride_date"] for r in rows], [int(r["rides"]) for r in rows]


def features(last_seven):
    if len(last_seven) != 7 or any(
        type(n) is not int or n < 0 or n > 1_000_000 for n in last_seven
    ):
        raise ValueError("Expected seven whole counts from 0 to 1000000, oldest first.")
    return [last_seven[-1], last_seven[0], sum(last_seven) / 7]


# %% Fit
def train(x, y):
    center, scale = x.mean(axis=0), x.std(axis=0)
    if (scale == 0).any() or y.std() == 0:
        raise ValueError("Check for a constant training column")
    z = (x - center) / scale
    target = (y - y.mean()) / y.std()
    # Three input weights. Both x and y are centred, so no bias penalty.
    ridge = np.linalg.solve(z.T @ z + 2 * np.eye(z.shape[1]), z.T @ target)
    # A small feed-forward network. Freeze the seed and settings before validation.
    rng = np.random.default_rng(21)
    w = rng.normal(0, 0.5, (3, 8))
    b = np.zeros(8)
    v = rng.normal(0, 0.3, 8)
    c = 0.0
    rate = 0.02
    for _ in range(800):
        hidden = np.maximum(0, z @ w + b)
        pred = hidden @ v + c
        # Gradients of half the mean squared error, calculated before the update.
        delta = (pred - target) / len(y)
        back = delta[:, None] * v * (hidden > 0)
        dv, dc = hidden.T @ delta, delta.sum()
        dw, db = z.T @ back, back.sum(axis=0)
        w, b, v, c = w - rate * dw, b - rate * db, v - rate * dv, c - rate * dc
    return dict(
        center=center.tolist(),
        scale=scale.tolist(),
        mean=float(y.mean()),
        std=float(y.std()),
        ridge=ridge.tolist(),
        w=w.tolist(),
        b=b.tolist(),
        v=v.tolist(),
        c=float(c),
    )


# %% Inference
def predict(model, last_seven):
    z = (np.array(features(last_seven)) - model["center"]) / model["scale"]
    hidden = np.maximum(0, z @ model["w"] + model["b"])

    def count(score):
        return max(0, round(float(score) * model["std"] + model["mean"]))

    return dict(
        weekly=last_seven[0],
        ridge=count(z @ model["ridge"]),
        relu=count(hidden @ model["v"] + model["c"]),
    )


def score(rows):
    return {
        k: round(sum(abs(r[k] - r["actual"]) for r in rows) / len(rows), 2)
        for k in ("weekly", "ridge", "relu")
    }


# %% Evaluation
def experiment(path):
    dates, rides = history(path)
    stop, final = len(rides) - 180, len(rides) - 90
    x = np.array([features(rides[i - 7 : i]) for i in range(7, stop)])
    y = np.array(rides[7:stop])
    model = train(x, y)

    def replay(start, end):
        result = []
        for i in range(start, end):
            # Only yesterday and earlier are available at the time of prediction.
            guesses = predict(model, rides[i - 7 : i])
            result.append(dict(date=dates[i], actual=rides[i], **guesses))
        return result

    valid = replay(stop, final)
    errors = score(valid)
    # Ties at two decimals favour the simpler model, starting with the weekly baseline.
    selected = min(errors, key=errors.get)
    test = replay(final, len(dates))
    summary = dict(
        training=[dates[7], dates[stop - 1], len(y)],
        validation=errors,
        selected=selected,
        valid=valid,
        test=test,
        final=score(test),
    )
    return model, summary


# %% Local output
if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    csv_path = here / "bike-days.csv"
    if not csv_path.is_file():
        csv_path = here.parent / csv_path.name
    model, summary = experiment(csv_path)
    for name, data in [("model", model), ("evaluation", summary)]:
        (here / (name + ".json")).write_text(
            json.dumps(data, separators=(",", ":")) + "\n"
        )
    print("Training", summary["training"])
    print("Validation", summary["validation"], "Selected", summary["selected"])
    print("Test", summary["final"])
