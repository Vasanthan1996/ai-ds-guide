# capstone-copilot

Kaveri People-Ops Copilot: an HR & IT assistant (FastAPI) that answers handbook questions with citations and
performs leave and IT actions through tools, with human approval. Capstone of Part 14.

## Commands
- setup: `pip install -r requirements-dev.txt`
- test: `pytest -q`
- eval (regression gate): `python eval/run_eval.py`
- serve: `uvicorn copilot.api:app --port 8000`

## Conventions
- The agent loop lives in `copilot/core.py`; tools come from `../agent-kit/kaveri_tools.py` — don't duplicate them.
- Every action that changes data (`apply_leave`, `create_it_ticket`) must stay in `NEEDS_APPROVAL`.
- Tools may act only for the signed-in employee (`execute_tool` enforces this); never weaken that check.
- Each requirement R1–R7 has an acceptance test in `tests/test_acceptance.py`; add a test for every new requirement.
- Never log raw questions: use `redact()`. Never commit API keys; read them from the environment.
- After changing prompts, retrieval or models, run the eval; update `eval/baseline.json` only for reviewed improvements.
