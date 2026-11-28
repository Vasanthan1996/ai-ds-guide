"""Data validation: fail fast if the training data breaks the assumptions the model relies on."""
from pathlib import Path

import pandas as pd
import pytest

from churn_service.features import CATEGORICAL, NUMERIC, TARGET

DATA = Path(__file__).resolve().parents[1] / "data" / "customers_churn_clean.csv"


@pytest.fixture(scope="module")
def df():
    return pd.read_csv(DATA)


def test_schema(df):
    missing = set(NUMERIC + CATEGORICAL + [TARGET]) - set(df.columns)
    assert not missing, f"missing columns: {missing}"


def test_target_is_binary_and_plausible(df):
    assert set(df[TARGET].unique()) <= {0, 1}
    assert 0.05 <= df[TARGET].mean() <= 0.60, "churn rate outside the plausible range"


def test_value_ranges(df):
    assert df["tenure_months"].between(0, 600).all()
    assert (df["monthly_charges"] > 0).all()
    assert df["satisfaction"].dropna().between(1, 5).all()


def test_missing_values_within_limits(df):
    worst = df[NUMERIC + CATEGORICAL].isna().mean().max()
    assert worst <= 0.20, f"a feature is {worst:.0%} missing"


def test_no_duplicate_customers(df):
    assert df["customer_id"].is_unique
