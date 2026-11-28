<!-- Generated from agent-rules.yaml by tools/sync_agent_rules.py. Do not edit by hand. -->
# churn-service

FastAPI service that serves a scikit-learn churn model, with tests, a model-quality gate, Docker and a GitHub Actions pipeline (Part 12 of the AI & Data Science Mastery guide).

## Commands

- setup: `pip install -r requirements-dev.txt`
- test: `pytest -q`
- lint: `ruff check churn_service tests`
- train: `python -m churn_service.train --data data/customers_churn_clean.csv --out artifacts`
- serve: `MODEL_DIR=artifacts uvicorn churn_service.app:app --port 8000`

## Conventions

- Python 3.12. Type hints on public functions; short docstrings on modules and public functions.
- Keep all preprocessing inside the scikit-learn Pipeline in `churn_service/features.py`; never re-implement it in `app.py` (training–serving skew).
- Never commit `artifacts/`, `mlruns/`, `.env` or any dataset other than `data/customers_churn_clean.csv`.
- Don't add dependencies without asking; if you must, pin a minimum version in `requirements.txt` and explain why.
- Before saying a task is done, run the lint and test commands and report their real output.
