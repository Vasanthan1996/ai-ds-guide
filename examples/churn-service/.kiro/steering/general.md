---
inclusion: always
---
<!-- Generated from agent-rules.yaml by tools/sync_agent_rules.py. Do not edit by hand. -->
# General conventions

- Python 3.12. Type hints on public functions; short docstrings on modules and public functions.
- Keep all preprocessing inside the scikit-learn Pipeline in `churn_service/features.py`; never re-implement it in `app.py` (training–serving skew).
- Never commit `artifacts/`, `mlruns/`, `.env` or any dataset other than `data/customers_churn_clean.csv`.
- Don't add dependencies without asking; if you must, pin a minimum version in `requirements.txt` and explain why.
- Before saying a task is done, run the lint and test commands and report their real output.
