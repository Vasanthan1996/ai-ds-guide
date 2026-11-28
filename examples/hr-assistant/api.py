"""FastAPI backend for the HR assistant.  Run:  uvicorn api:app --reload --port 8000"""
from __future__ import annotations

import sqlite3
import time
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from rag_core import HandbookRAG

app = FastAPI(title="Kaveri HR Assistant API", version="1.0")
rag = HandbookRAG()
db = sqlite3.connect("feedback.db", check_same_thread=False)
db.execute("CREATE TABLE IF NOT EXISTS feedback (ts TEXT, question TEXT, answer TEXT, helpful INTEGER, comment TEXT)")
_cache: dict[str, dict] = {}


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    k: int = Field(default=3, ge=1, le=8)


class Feedback(BaseModel):
    question: str
    answer: str
    helpful: bool
    comment: str = ""


@app.get("/health")
def health():
    return {"status": "ok", "chunks": len(rag.chunks), "generator": "claude" if rag.client else "extractive"}


@app.post("/ask")
def ask(req: AskRequest):
    key = f"{req.question.strip().lower()}|{req.k}"
    if key in _cache:                                          # identical questions are answered from cache
        return {**_cache[key], "cached": True}
    answer = rag.ask(req.question, req.k)
    result = {"answer": answer.text, "sources": answer.sources, "generator": answer.generator,
              "latency_ms": answer.latency_ms, "cached": False}
    _cache[key] = result
    return result


@app.post("/feedback")
def feedback(fb: Feedback):
    if not fb.answer:
        raise HTTPException(status_code=422, detail="answer is required")
    db.execute("INSERT INTO feedback VALUES (?, ?, ?, ?, ?)",
               (datetime.now(timezone.utc).isoformat(), fb.question, fb.answer, int(fb.helpful), fb.comment))
    db.commit()
    return {"saved": True}
