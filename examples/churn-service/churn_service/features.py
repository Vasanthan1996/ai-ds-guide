"""Feature definitions and the training pipeline, shared by training, serving and monitoring."""
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

NUMERIC = ["age", "tenure_months", "monthly_charges", "total_charges", "support_tickets", "last_login_days", "satisfaction"]
CATEGORICAL = ["gender", "city", "plan", "contract", "payment_method"]
TARGET = "churned"


def build_pipeline(model: str = "hgb", **params) -> Pipeline:
    """model: 'hgb' (gradient boosting) or 'logreg' (logistic regression baseline)."""
    numeric = Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
    # categoricals are required fields at the API, so no imputer: unseen categories are ignored instead
    categorical = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
    prep = ColumnTransformer([("num", numeric, NUMERIC), ("cat", categorical, CATEGORICAL)])
    if model == "logreg":
        clf = LogisticRegression(max_iter=2000, C=params.get("C", 1.0), class_weight="balanced")
    else:
        clf = HistGradientBoostingClassifier(learning_rate=params.get("learning_rate", 0.05),
                                             max_depth=params.get("max_depth", 4),
                                             max_iter=params.get("max_iter", 300), random_state=42)
    return Pipeline([("prep", prep), ("model", clf)])
