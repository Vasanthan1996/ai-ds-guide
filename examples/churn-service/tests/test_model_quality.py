"""Quality gate: block a release if the model is worse than required or worse than production."""
import json
from pathlib import Path

from churn_service.train import train

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "customers_churn_clean.csv"
MIN_ROC_AUC = 0.80
PRODUCTION = ROOT / "production_metrics.json"       # metrics of the model currently in production


def test_model_meets_minimum(tmp_path):
    assert train(DATA, tmp_path)["metrics"]["roc_auc"] >= MIN_ROC_AUC


def test_no_regression_against_production(tmp_path):
    new = train(DATA, tmp_path)["metrics"]
    prod = json.loads(PRODUCTION.read_text())
    assert new["roc_auc"] >= prod["roc_auc"] - 0.01, f"ROC-AUC dropped: {new['roc_auc']} vs production {prod['roc_auc']}"
