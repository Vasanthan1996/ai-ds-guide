import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "customers_churn_clean.csv"
CUSTOMER = {"age": 34, "gender": "Female", "city": "Chennai", "plan": "Basic", "contract": "Monthly", "tenure_months": 3,
            "monthly_charges": 499, "total_charges": 1497, "support_tickets": 4, "last_login_days": 21,
            "payment_method": "UPI", "satisfaction": 2}


@pytest.fixture(scope="session")
def client(tmp_path_factory):
    from churn_service.train import train
    out = tmp_path_factory.mktemp("artifacts")
    train(DATA, out)
    os.environ["MODEL_DIR"] = str(out)
    from churn_service.app import app
    return TestClient(app)


def test_health(client):
    assert client.get("/health").json()["status"] == "ok"


def test_predict_returns_probability(client):
    body = client.post("/predict", json=CUSTOMER).json()
    assert 0 <= body["churn_probability"] <= 1 and isinstance(body["will_churn"], bool)


def test_rejects_invalid_input(client):
    assert client.post("/predict", json={**CUSTOMER, "plan": "Platinum"}).status_code == 422
    assert client.post("/predict", json={**CUSTOMER, "tenure_months": -5}).status_code == 422


def test_missing_optional_fields_are_imputed(client):
    body = {k: v for k, v in CUSTOMER.items() if k not in ("age", "satisfaction")}
    assert client.post("/predict", json=body).status_code == 200


def test_batch_and_metrics(client):
    assert len(client.post("/predict/batch", json=[CUSTOMER] * 3).json()) == 3
    assert "churn_predictions_total" in client.get("/metrics").text
