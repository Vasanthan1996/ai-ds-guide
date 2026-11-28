"""Behavioural tests: the model must respond to inputs the way the business expects."""
from pathlib import Path

import joblib
import pandas as pd
import pytest

from churn_service.train import train

DATA = Path(__file__).resolve().parents[1] / "data" / "customers_churn_clean.csv"
BASE = {"age": 34, "gender": "Female", "city": "Chennai", "plan": "Basic", "contract": "Monthly", "tenure_months": 12,
        "monthly_charges": 499, "total_charges": 5988, "support_tickets": 1, "last_login_days": 10,
        "payment_method": "UPI", "satisfaction": 3}


@pytest.fixture(scope="module")
def score(tmp_path_factory):
    out = tmp_path_factory.mktemp("model")
    train(DATA, out)
    model = joblib.load(out / "model.joblib")
    return lambda **changes: model.predict_proba(pd.DataFrame([{**BASE, **changes}]))[0, 1]


@pytest.mark.parametrize("change, direction", [
    ({"support_tickets": 6}, "up"),           # more complaints → more risk
    ({"last_login_days": 60}, "up"),          # inactive customers churn more
    ({"satisfaction": 5}, "down"),            # happy customers stay
    ({"contract": "Yearly"}, "down"),         # long contracts reduce churn
])
def test_directional_expectations(score, change, direction):
    before, after = score(), score(**change)
    assert (after > before) if direction == "up" else (after < before), f"{change}: {before:.3f} → {after:.3f}"


@pytest.mark.parametrize("change", [{"gender": "Male"}, {"city": "Delhi"}])
def test_invariance_to_attributes_that_should_not_matter(score, change):
    assert abs(score(**change) - score()) < 0.02, f"{change} moved the score too much"
