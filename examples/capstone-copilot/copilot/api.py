"""REST API for the People-Ops Copilot.

    uvicorn copilot.api:app --port 8000      # docs at http://localhost:8000/docs
"""
from __future__ import annotations

import json
import logging
import time

from fastapi import FastAPI, HTTPException, Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
from pydantic import BaseModel, Field

from copilot import __version__
from copilot.core import PENDING, Result, ask, confirm

REQUESTS = Counter("copilot_requests_total", "Requests by outcome", ["status"])
TOOL_CALLS = Counter("copilot_tool_calls_total", "Tool calls", ["tool", "ok"])
LATENCY = Histogram("copilot_latency_seconds", "End-to-end latency", buckets=(0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10))
TOKENS = Counter("copilot_tokens_total", "Model tokens", ["kind"])
log = logging.getLogger("copilot")


class AskRequest(BaseModel):
    emp_id: str = Field(pattern=r"^KA-\d{4}$")
    question: str = Field(min_length=3, max_length=2000)


class ConfirmRequest(BaseModel):
    action_id: str
    approve: bool


class Answer(BaseModel):
    status: str
    answer: str
    pending: dict | None
    trace_id: str
    tools_used: list[str]


app = FastAPI(title="Kaveri People-Ops Copilot", version=__version__)


def _respond(result: Result, started: float) -> Answer:
    LATENCY.observe(time.perf_counter() - started)
    REQUESTS.labels(result.status).inc()
    for step in result.trace:
        if "tool" in step:
            TOOL_CALLS.labels(step["tool"], str(step["ok"])).inc()
    TOKENS.labels("input").inc(result.usage["input_tokens"])
    TOKENS.labels("output").inc(result.usage["output_tokens"])
    # Tool inputs can repeat a user question or contain personal details.
    # Only keep timings, call outcomes and routing information in the logs.
    fields = {"tool", "ok", "ms", "approved", "guardrail"}
    trace = [{k: v for k, v in step.items() if k in fields} for step in result.trace]
    log.info(json.dumps({"trace_id": result.trace_id, "status": result.status,
                         "trace": trace, "usage": result.usage}))
    return Answer(status=result.status, answer=result.answer, pending=result.pending, trace_id=result.trace_id,
                  tools_used=[s["tool"] for s in result.trace if "tool" in s])


@app.get("/health")
def health():
    return {"status": "ok", "version": __version__}


@app.post("/ask", response_model=Answer)
def ask_endpoint(req: AskRequest):
    started = time.perf_counter()
    return _respond(ask(req.question, req.emp_id), started)


@app.post("/confirm", response_model=Answer)
def confirm_endpoint(req: ConfirmRequest):
    if req.action_id not in PENDING:
        raise HTTPException(404, "unknown or expired action_id")
    started = time.perf_counter()
    return _respond(confirm(req.action_id, req.approve), started)


@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
