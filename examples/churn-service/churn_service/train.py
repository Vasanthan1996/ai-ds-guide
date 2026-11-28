"""Train, evaluate and save the churn model with its metadata.

    python -m churn_service.train --data ../../static/data/customers_churn_clean.csv --out artifacts/
"""
from __future__ import annotations

import argparse
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.model_selection import train_test_split

from churn_service import __version__
from churn_service.features import CATEGORICAL, NUMERIC, TARGET, build_pipeline


def file_sha256(path: Path) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()[:16]


def train(data: Path, out: Path, model: str = "logreg", **params) -> dict:
    df = pd.read_csv(data)
    X, y = df[NUMERIC + CATEGORICAL], df[TARGET]
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)
    pipe = build_pipeline(model, **params).fit(X_tr, y_tr)
    proba = pipe.predict_proba(X_te)[:, 1]
    metrics = {"roc_auc": round(roc_auc_score(y_te, proba), 4), "pr_auc": round(average_precision_score(y_te, proba), 4),
               "churn_rate_test": round(float(y_te.mean()), 4)}
    out.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipe, out / "model.joblib")
    meta = {"model_version": __version__, "model_type": model, "params": params, "metrics": metrics,
            "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "data_file": Path(data).name, "data_sha256": file_sha256(data), "n_train": len(X_tr), "n_test": len(X_te),
            "features": {"numeric": NUMERIC, "categorical": CATEGORICAL},
            "categories": {c: sorted(df[c].dropna().unique().tolist()) for c in CATEGORICAL}}
    (out / "metadata.json").write_text(json.dumps(meta, indent=2))
    return meta


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", type=Path, required=True)
    ap.add_argument("--out", type=Path, default=Path("artifacts"))
    ap.add_argument("--model", default="logreg", choices=["hgb", "logreg"])
    args = ap.parse_args()
    print(json.dumps(train(args.data, args.out, args.model)["metrics"]))
