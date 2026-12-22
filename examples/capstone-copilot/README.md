# 🏆 capstone-copilot — Kaveri People-Ops Copilot (Part 14 capstone skeleton)

A walking skeleton of the capstone: an HR & IT copilot that answers handbook questions with citations and performs
leave and IT actions through tools — with authorization, human approval, guardrails, tracing, metrics, acceptance
tests and an evaluation gate. It runs **offline** with a deterministic stand-in model; set `ANTHROPIC_API_KEY` to use Claude.

```
copilot/core.py     agent loop: tools, authorization, approvals (HITL), guardrails, tracing
copilot/api.py      FastAPI: POST /ask, POST /confirm, GET /health, GET /metrics
tests/              acceptance tests R1–R7
eval/run_eval.py    handbook eval set → key facts, citations, abstentions; regression gate vs eval/baseline.json
```

## Run it (from this folder)

```bash
pip install -r requirements-dev.txt
pytest -q
python eval/run_eval.py
uvicorn copilot.api:app --port 8000          # then open http://localhost:8000/docs
```

Docker (build from the `examples/` folder so the agent kit is included, and copy `static/data` to `examples/data`
first): `docker build -f capstone-copilot/Dockerfile -t copilot .`

The capstone brief, milestones and rubric are in Part 14.4 of the guide.

## Evaluate a change before releasing it

With the model key unset, the offline planner routes information requests to the handbook and quotes a matching line with a section citation. Compare a policy lookup with a request to open a ticket. Check that only the second waits for approval. The API logs the trace ID, timings, tool names and outcomes without recording question text or tool arguments.

1. Run the tests and the evaluation above. Keep the reviewed baseline unchanged.
2. Inspect the actual excerpts against the source in `static/data/handbook`. The evaluation checks for numbers in the response, an opening bracket and phrases used when declining a question. Those shortcuts can count an incorrect answer as a success.
3. Add an unseen paraphrase and an unsupported question. Check whether the quote answers the question in context, whether the citation is correct and whether a refusal was warranted. Avoid putting private questions into the fixtures.
4. Record one failure, its impact and a condition for rolling the change back. Review the results before changing a baseline or switching to a hosted model.

This example runs locally with fictional employees. A public deployment would need verified identity, employee-bound approvals, durable storage and a separate review of the model and data handling.
