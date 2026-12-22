"""Extract a cited passage for information requests in the offline teaching model."""
import re

from kaveri_tools import toks
from standin import RuleBasedPlanner, parse_days

QUESTION = re.compile(
    r"^(?:how|which|what|where|why|who|when|can|could|is|are|do|does|will|am|"
    r"tell me|explain|show me|may|must|should)\b"
)
ACTION = re.compile(
    r"\b(?:raise|create|open|file|log|submit)\b.*\b(?:ticket|incident)\b|"
    r"\b(?:apply|book|submit|request)\b.*\bleave\b.*\d|"
    r"\b(?:won't start|not working|locked out|cannot connect|broken)\b"
)
FILLER = set(
    "which who where why could would should will may must tell explain show about please "
    "policy rules company kaveri analytics days day have has need get gets there under "
    "all employees employee any long year years am if us".split()
)


def terms(text):
    """Use short prefixes for simple variants such as password and passwords."""
    return {w[:5] for w in toks(text) if len(w) > 1 and w not in FILLER}


def evidence(question, hits):
    """Prefer a single verbatim line with support in both the passage and its section."""
    requested = terms(question)
    best, score = "", 0
    for hit in hits:
        title = terms(hit["source"])
        for line in hit["text"].splitlines():
            line = line.strip(" -*|")
            direct = requested & terms(line)
            matches = direct | (requested & title)
            # One generic keyword in a longer question isn't enough to infer an answer.
            if not direct or len(matches) < min(2, len(requested)) or len(matches) * 2 < len(requested):
                continue
            rank = 2 * len(direct) + len(matches)
            if rank > score:
                score, best = rank, f'{line} [{hit["source"]}]'
    return best or "I couldn't find enough evidence in the handbook. Please contact HR."


class HandbookPlanner(RuleBasedPlanner):
    """Use the existing tool loop and keep transactional requests on the approval path."""

    def next_action(self, question, done, available):
        q = question.strip().lower()
        intent = self.intents(q)
        transaction = (
            ACTION.search(q)
            or re.search(r"\b(?:balance|left|remaining)\b", q)
            or (intent["per_diem"] and parse_days(q))
        )
        if transaction or not (QUESTION.search(q) or q.endswith("?")):
            return super().next_action(question, done, available)
        for name, _, hits in done:
            if name == "search_handbook":
                if not isinstance(hits, list):
                    return "answer", "I couldn't search the handbook. Please contact HR."
                return "answer", evidence(question, hits)
        if "search_handbook" in available:
            return "tools", [("search_handbook", {"query": question})]
        return "answer", "I couldn't search the handbook. Please contact HR."
