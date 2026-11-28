<!-- Generated from agent-rules.yaml by tools/sync_agent_rules.py. Do not edit by hand. -->
# churn-service

FastAPI service that serves a scikit-learn churn model, with tests, a model-quality gate, Docker and a GitHub Actions pipeline (Part 12 of the AI & Data Science Mastery guide).

## Commands

- setup: `pip install -r requirements-dev.txt`
- test: `pytest -q`
- lint: `ruff check churn_service tests`
- train: `python -m churn_service.train --data data/customers_churn_clean.csv --out artifacts`
- serve: `MODEL_DIR=artifacts uvicorn churn_service.app:app --port 8000`

## General conventions

- Python 3.12. Type hints on public functions; short docstrings on modules and public functions.
- Keep all preprocessing inside the scikit-learn Pipeline in `churn_service/features.py`; never re-implement it in `app.py` (training–serving skew).
- Never commit `artifacts/`, `mlruns/`, `.env` or any dataset other than `data/customers_churn_clean.csv`.
- Don't add dependencies without asking; if you must, pin a minimum version in `requirements.txt` and explain why.
- Before saying a task is done, run the lint and test commands and report their real output.

## Writing tests (`tests/**/*.py`)

- Use pytest. No network calls. Train models into `tmp_path`, never into `artifacts/`.
- Every bug fix gets a regression test that fails before the fix.
- Behavioural expectations (directional and invariance tests) belong in `tests/test_behaviour.py`.

## API code (`churn_service/app.py`)

- Endpoints take and return Pydantic models; invalid input must produce HTTP 422, never 500.
- New request fields need validation constraints (ranges, allowed values) in the schema.
- Never log names, phone numbers or raw customer IDs; use the pseudonymised reference from the monitoring guide (12.7).
