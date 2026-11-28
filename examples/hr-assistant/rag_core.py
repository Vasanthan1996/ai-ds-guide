"""Kaveri HR Assistant — retrieval + answer generation (Part 9.7 of the AI & Data Science guide).

Retrieval: BM25 over handbook sections (title + section header prefixed).
Generation: Claude if ANTHROPIC_API_KEY is set, otherwise an extractive fallback that returns the best-matching
sentence with its citation (useful for offline demos and tests).
"""
from __future__ import annotations

import os
import re
import time
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from rank_bm25 import BM25Okapi

HANDBOOK = Path(os.getenv("HANDBOOK_DIR", Path(__file__).resolve().parents[2] / "static" / "data" / "handbook"))
MODEL = os.getenv("HR_ASSISTANT_MODEL", "claude-haiku-5-5")
STOP = set("the a an of to and or in on for is are be my i do can how what when much many does with by at as it "
           "this that from per get".split())
NOT_COVERED = "The handbook doesn't cover this. Please contact HR at hr@kaveri-analytics.example."
SYSTEM = f"""You answer Kaveri Analytics employees' questions using ONLY the handbook excerpts provided.
Cite the supporting source numbers in square brackets after each claim, e.g. [2].
If the sources do not contain the answer, reply exactly: "{NOT_COVERED}"
Quote numbers, limits and deadlines exactly. Answer in at most 4 sentences."""


def tokens(text: str) -> list[str]:
    return [w for w in re.findall(r"[a-z0-9₹]+", text.lower()) if w not in STOP]


@dataclass
class Chunk:
    doc_id: str
    title: str
    section: str
    body: str

    @property
    def text(self) -> str:
        return f"{self.title} — {self.section}\n{self.body}"


@dataclass
class Answer:
    question: str
    text: str
    sources: list[dict] = field(default_factory=list)
    generator: str = "extractive"
    latency_ms: int = 0


def load_chunks(folder: Path = HANDBOOK) -> list[Chunk]:
    chunks = []
    for path in sorted(folder.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        title = text.splitlines()[0].lstrip("# ").strip()
        for sec in re.split(r"\n(?=## )", text)[1:]:
            chunks.append(Chunk(path.stem, title, sec.splitlines()[0].lstrip("# ").strip(),
                                "\n".join(sec.splitlines()[1:]).strip().replace("**", "")))
    return chunks


class HandbookRAG:
    def __init__(self, folder: Path = HANDBOOK, min_score: float = 4.0):
        self.chunks = load_chunks(folder)
        self.index = BM25Okapi([tokens(c.text) for c in self.chunks])
        self.min_score = min_score
        self.client = None
        if os.getenv("ANTHROPIC_API_KEY"):
            import anthropic
            self.client = anthropic.Anthropic()

    def retrieve(self, question: str, k: int = 3) -> list[tuple[Chunk, float]]:
        scores = self.index.get_scores(tokens(question))
        return [(self.chunks[i], float(scores[i])) for i in np.argsort(-scores)[:k] if scores[i] > 0]

    def ask(self, question: str, k: int = 3) -> Answer:
        start = time.perf_counter()
        hits = self.retrieve(question, k)
        sources = [{"id": i, "doc_id": c.doc_id, "section": c.section, "score": round(s, 2), "text": c.body}
                   for i, (c, s) in enumerate(hits, start=1)]
        if not hits or hits[0][1] < self.min_score:
            text, generator = NOT_COVERED, "abstain"
        elif self.client:
            text, generator = self._generate(question, hits), MODEL
        else:
            text, generator = self._extract(question, hits), "extractive"
        return Answer(question, text, sources, generator, int((time.perf_counter() - start) * 1000))

    def _generate(self, question: str, hits) -> str:
        context = "\n\n".join(f'<source id="{i}" doc="{c.doc_id}" section="{c.section}">\n{c.text}\n</source>'
                              for i, (c, _) in enumerate(hits, start=1))
        reply = self.client.messages.create(
            model=MODEL, max_tokens=500, system=SYSTEM,
            messages=[{"role": "user", "content": f"<sources>\n{context}\n</sources>\n\n<question>{question}</question>"}])
        return next(b.text for b in reply.content if b.type == "text")

    @staticmethod
    def _extract(question: str, hits) -> str:
        q = set(tokens(question))
        best, best_score = NOT_COVERED, -1.0
        for i, (c, _) in enumerate(hits, start=1):
            for sentence in re.split(r"(?<=[.!?])\s+|\n", c.body):
                score = len(q & set(tokens(sentence))) / (1 + 0.02 * len(sentence.split()))
                if score > best_score:
                    best, best_score = f"{sentence.strip(' -*')} [{i}]", score
        return best
