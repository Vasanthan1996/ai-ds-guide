# 🚀 churn-service — Part 12's MLOps example

A small but complete ML service: training with metadata, a FastAPI prediction API with input validation and Prometheus metrics, tests including a model-quality gate, a multi-stage Dockerfile, Docker Compose with Prometheus and Grafana, and a GitHub Actions pipeline.

```
churn_service/
  features.py    feature lists + sklearn pipeline (logistic regression or gradient boosting)
  train.py       train → evaluate → save model.joblib + metadata.json
  app.py         FastAPI: /health, /predict, /predict/batch, /metrics
tests/           API tests and the model-quality gate
data/            customers_churn_clean.csv (2,000 synthetic customers)
Dockerfile, docker-compose.yml, monitoring/   container + Prometheus/Grafana
.github/workflows/ci.yml                      lint → test → train → build & push image → deploy (with approval)
```

AI coding assistants (Part 13): `agent-rules.yaml` is the single source for `AGENTS.md`, `.github/copilot-instructions.md`,
`.github/instructions/`, `.cursor/rules/` and `.kiro/steering/` — regenerate them with `python tools/sync_agent_rules.py`.
`.github/workflows/copilot-setup-steps.yml` prepares the environment for GitHub Copilot cloud agent.

## Run it

```bash
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
python -m churn_service.train --data data/customers_churn_clean.csv --out artifacts
pytest -q
MODEL_DIR=artifacts uvicorn churn_service.app:app --port 8000     # docs at http://localhost:8000/docs
```

With Docker: `python -m churn_service.train --data data/customers_churn_clean.csv --out artifacts`, then
`GRAFANA_PASSWORD=change-me docker compose up --build` (API on 8000, Prometheus on 9090, Grafana on 3000).

To use the CI pipeline, copy this folder into its own GitHub repository (the workflow file must be at `.github/workflows/ci.yml` in the repo root) and create a `production` environment with required reviewers under **Settings → Environments**.
