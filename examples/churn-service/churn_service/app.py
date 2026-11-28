"""FastAPI service that serves the churn model.

    MODEL_DIR=artifacts uvicorn churn_service.app:app --port 8000
"""
from __future__ import annotations

import json
import os
import time
from pathlib import Path
from typing import Literal

import joblib
import pandas as pd
from fastapi import FastAPI, Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
from pydantic import BaseModel, Field

MODEL_DIR = Path(os.environ.get("MODEL_DIR", "artifacts"))
model = joblib.load(MODEL_DIR / "model.joblib")
META = json.loads((MODEL_DIR / "metadata.json").read_text())
THRESHOLD = float(os.environ.get("CHURN_THRESHOLD", "0.5"))

PREDICTIONS = Counter("churn_predictions_total", "Predictions served", ["outcome"])
LATENCY = Histogram("churn_predict_latency_seconds", "Prediction latency", buckets=(0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 1))
PRED_LOG: list[dict] = []        # in production: a table or a message queue, read by monitoring (12.7, 12.8)


class Customer(BaseModel):
    age: float | None = Field(None, ge=18, le=100)
    gender: Literal["Female", "Male"]
    city: str
    plan: Literal["Basic", "Standard", "Premium"]
    contract: Literal["Monthly", "Quarterly", "Yearly"]
    tenure_months: int = Field(ge=0, le=600)
    monthly_charges: float = Field(gt=0)
    total_charges: float = Field(ge=0)
    support_tickets: int = Field(ge=0)
    last_login_days: float | None = Field(None, ge=0)
    payment_method: Literal["UPI", "Credit Card", "Debit Card", "Net Banking", "Wallet"]
    satisfaction: float | None = Field(None, ge=1, le=5)


class Prediction(BaseModel):
    churn_probability: float
    will_churn: bool
    model_version: str


app = FastAPI(title="Churn prediction API", version=META["model_version"])


@app.get("/health")
def health():
    return {"status": "ok", "model_version": META["model_version"], "roc_auc": META["metrics"]["roc_auc"]}


@app.post("/predict", response_model=Prediction)
def predict(customer: Customer):
    return predict_batch([customer])[0]


@app.post("/predict/batch", response_model=list[Prediction])
def predict_batch(customers: list[Customer]):
    start = time.perf_counter()
    X = pd.DataFrame([c.model_dump() for c in customers])
    proba = model.predict_proba(X)[:, 1]
    LATENCY.observe(time.perf_counter() - start)
    out = []
    for row, p in zip(X.to_dict("records"), proba):
        churn = bool(p >= THRESHOLD)
        PREDICTIONS.labels("churn" if churn else "stay").inc()
        PRED_LOG.append({**row, "churn_probability": float(p), "ts": time.time()})
        out.append(Prediction(churn_probability=round(float(p), 4), will_churn=churn, model_version=META["model_version"]))
    return out


@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
