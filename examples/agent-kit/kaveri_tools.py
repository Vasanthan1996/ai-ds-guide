"""Kaveri Analytics agent toolkit — the tools used throughout Part 10.

Everything is local and deterministic (no API keys): a BM25 search over the employee handbook,
an in-memory HR system built from static/data/hrms_employees.csv, an IT ticket desk and a safe calculator.
Tools return plain dicts / lists so any framework (plain Python, LangChain, LangGraph, CrewAI, AutoGen, MCP)
can wrap them. Side effects are recorded in LEDGER so pages can show exactly what an agent changed.
"""
from __future__ import annotations

import ast
import operator
import re
from datetime import date, datetime, timedelta
from pathlib import Path

import numpy as np
import pandas as pd
from rank_bm25 import BM25Okapi

DATA = Path(__file__).resolve().parents[2] / "static" / "data"
TODAY = date(2026, 12, 1)  # a fixed "today" so every run gives identical output

# ── handbook search ───────────────────────────────────────────────────────────────────────────
STOP = set("the a an of to and or in on for is are be my i do can how what when much many does with by at as it "
           "this that from per get me please i'm im you your our we".split())


def toks(text: str) -> list[str]:
    return [w for w in re.findall(r"[a-z0-9₹]+", text.lower()) if w not in STOP]


def _load_chunks() -> pd.DataFrame:
    rows = []
    for path in sorted((DATA / "handbook").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        title = text.splitlines()[0].lstrip("# ").strip()
        for sec in re.split(r"\n(?=## )", text)[1:]:
            head = sec.splitlines()[0].lstrip("# ").strip()
            body = "\n".join(sec.splitlines()[1:]).strip().replace("**", "")
            rows.append({"doc": path.stem, "title": title, "section": head, "text": body})
    return pd.DataFrame(rows)


CHUNKS = _load_chunks()
_BM25 = BM25Okapi([toks(f"{r.title} {r.section} {r.text}") for r in CHUNKS.itertuples()])


def search_handbook(query: str, k: int = 3) -> list[dict]:
    """Search the Kaveri Analytics employee handbook. Returns the k best sections with their source."""
    scores = _BM25.get_scores(toks(query))
    out = []
    for i in np.argsort(-scores)[:k]:
        if scores[i] <= 0:
            continue
        r = CHUNKS.iloc[i]
        out.append({"source": f"{r.title} › {r.section}", "doc": r.doc, "text": r.text[:1200], "score": round(float(scores[i]), 2)})
    return out


# ── HR system ─────────────────────────────────────────────────────────────────────────────────
EMPLOYEES = pd.read_csv(DATA / "hrms_employees.csv", dtype={"manager_id": str}).set_index("emp_id")
LEAVE_COLUMN = {"CL": "cl_balance", "SL": "sl_balance", "EL": "el_balance"}
LEDGER: dict[str, list] = {"leave_requests": [], "tickets": []}
_balances = EMPLOYEES[list(LEAVE_COLUMN.values())].copy()


def reset() -> None:
    """Restore balances and clear every recorded side effect."""
    global _balances
    _balances = EMPLOYEES[list(LEAVE_COLUMN.values())].copy()
    LEDGER["leave_requests"].clear()
    LEDGER["tickets"].clear()


def _employee(emp_id: str) -> pd.Series:
    if emp_id not in EMPLOYEES.index:
        raise ValueError(f"unknown employee id {emp_id!r}")
    return EMPLOYEES.loc[emp_id]


def get_employee(emp_id: str) -> dict:
    """Look up an employee's profile: name, department, grade, location and manager."""
    e = _employee(emp_id)
    manager = EMPLOYEES.loc[e.manager_id, "name"] if isinstance(e.manager_id, str) and e.manager_id else None
    return {"emp_id": emp_id, "name": e["name"], "department": e.department, "grade": e.grade,
            "location": e.location, "manager": manager}


def get_leave_balance(emp_id: str) -> dict:
    """Return an employee's remaining casual (CL), sick (SL) and earned (EL) leave days."""
    _employee(emp_id)
    b = _balances.loc[emp_id]
    return {"emp_id": emp_id, "name": EMPLOYEES.loc[emp_id, "name"],
            "CL": int(b.cl_balance), "SL": int(b.sl_balance), "EL": int(b.el_balance)}


def apply_leave(emp_id: str, leave_type: str, start_date: str, days: int, reason: str = "") -> dict:
    """Submit a leave request (side effect!). leave_type is CL, SL or EL; start_date is YYYY-MM-DD."""
    e = _employee(emp_id)
    leave_type = leave_type.upper()
    if leave_type not in LEAVE_COLUMN:
        raise ValueError("leave_type must be CL, SL or EL")
    start = datetime.strptime(start_date, "%Y-%m-%d").date()
    if start < TODAY:
        raise ValueError(f"start_date {start_date} is in the past")
    if not 1 <= int(days) <= 30:
        raise ValueError("days must be between 1 and 30")
    if _balances.loc[emp_id, LEAVE_COLUMN[leave_type]] < int(days):
        raise ValueError(f"insufficient {leave_type} balance ({int(_balances.loc[emp_id, LEAVE_COLUMN[leave_type]])} days left)")
    _balances.loc[emp_id, LEAVE_COLUMN[leave_type]] -= int(days)
    request = {"request_id": f"LR-{len(LEDGER['leave_requests']) + 1:04d}", "emp_id": emp_id, "leave_type": leave_type,
               "start_date": start_date, "end_date": str(start + timedelta(days=int(days) - 1)), "days": int(days),
               "reason": reason, "status": "pending manager approval",
               "approver": EMPLOYEES.loc[e.manager_id, "name"] if isinstance(e.manager_id, str) else None}
    LEDGER["leave_requests"].append(request)
    return request


SLA = {"P1": ("30 minutes", "4 hours"), "P2": ("2 hours", "1 working day"), "P3": ("1 working day", "5 working days")}


def create_it_ticket(emp_id: str, category: str, summary: str, priority: str = "P3") -> dict:
    """Raise an IT helpdesk ticket (side effect!). priority is P1 (critical), P2 (high) or P3 (normal)."""
    _employee(emp_id)
    priority = priority.upper()
    if priority not in SLA:
        raise ValueError("priority must be P1, P2 or P3")
    ticket = {"ticket_id": f"IT-{len(LEDGER['tickets']) + 1:04d}", "emp_id": emp_id, "category": category,
              "summary": summary, "priority": priority, "first_response": SLA[priority][0], "target_resolution": SLA[priority][1]}
    LEDGER["tickets"].append(ticket)
    return ticket


_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.Pow: operator.pow, ast.USub: operator.neg, ast.UAdd: operator.pos}


def calculate(expression: str) -> float:
    """Evaluate an arithmetic expression such as '2500 * 3 + 1200'. Only numbers and + - * / ** ( ) are allowed."""
    def ev(node):
        if isinstance(node, ast.Expression):
            return ev(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.BinOp) and type(node.op) in _OPS:
            return _OPS[type(node.op)](ev(node.left), ev(node.right))
        if isinstance(node, ast.UnaryOp) and type(node.op) in _OPS:
            return _OPS[type(node.op)](ev(node.operand))
        raise ValueError(f"unsupported expression: {expression!r}")
    value = ev(ast.parse(expression.replace(",", "").replace("₹", ""), mode="eval"))
    return round(value, 2)


TOOLS = {f.__name__: f for f in [search_handbook, get_employee, get_leave_balance, apply_leave, create_it_ticket, calculate]}

# JSON Schemas in the format the Claude Messages API expects (name, description, input_schema)
TOOL_SPECS = [
    {"name": "search_handbook", "description": search_handbook.__doc__,
     "input_schema": {"type": "object", "properties": {"query": {"type": "string"}, "k": {"type": "integer", "default": 3}},
                      "required": ["query"]}},
    {"name": "get_employee", "description": get_employee.__doc__,
     "input_schema": {"type": "object", "properties": {"emp_id": {"type": "string"}}, "required": ["emp_id"]}},
    {"name": "get_leave_balance", "description": get_leave_balance.__doc__,
     "input_schema": {"type": "object", "properties": {"emp_id": {"type": "string"}}, "required": ["emp_id"]}},
    {"name": "apply_leave", "description": apply_leave.__doc__,
     "input_schema": {"type": "object", "properties": {
         "emp_id": {"type": "string"}, "leave_type": {"type": "string", "enum": ["CL", "SL", "EL"]},
         "start_date": {"type": "string", "format": "date"}, "days": {"type": "integer", "minimum": 1, "maximum": 30},
         "reason": {"type": "string"}}, "required": ["emp_id", "leave_type", "start_date", "days"]}},
    {"name": "create_it_ticket", "description": create_it_ticket.__doc__,
     "input_schema": {"type": "object", "properties": {
         "emp_id": {"type": "string"}, "category": {"type": "string", "enum": ["network", "hardware", "access", "software"]},
         "summary": {"type": "string"}, "priority": {"type": "string", "enum": ["P1", "P2", "P3"]}},
         "required": ["emp_id", "category", "summary"]}},
    {"name": "calculate", "description": calculate.__doc__,
     "input_schema": {"type": "object", "properties": {"expression": {"type": "string"}}, "required": ["expression"]}},
]
