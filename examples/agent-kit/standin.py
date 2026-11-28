"""A deterministic, rule-based stand-in for an LLM's decisions — so Part 10's agents run offline.

It is a *test double*: it reads the user's request and the tool results so far, then either asks for
tool calls or writes a final answer — exactly the two things a real model does in an agent loop.
Two adapters expose it with real-world interfaces:

* StandInAnthropic  — mimics ``anthropic.Anthropic().messages.create(...)`` (tool_use / tool_result blocks)
* StandInChatModel  — a LangChain ``BaseChatModel`` with ``bind_tools`` (works with create_agent and LangGraph)

Swap either for the real model (``anthropic.Anthropic()`` / ``ChatAnthropic(model=...)``) and the
surrounding agent code is unchanged. Real models handle far more phrasing than these rules do.
"""
from __future__ import annotations

import ast
import json
import re
from datetime import date, datetime
from types import SimpleNamespace

from kaveri_tools import TODAY, toks

MONTHS = {m: i for i, m in enumerate("jan feb mar apr may jun jul aug sep oct nov dec".split(), start=1)}
WORDNUM = {"one": 1, "a": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10}
METROS = ["mumbai", "delhi", "bengaluru", "bangalore", "chennai", "hyderabad", "kolkata", "pune"]
IT_WORDS = ["vpn", "laptop", "printer", "password", "wifi", "wi-fi", "monitor", "locked out", "not working", "won't start", "outlook"]
POLICY_WORDS = ["policy", "can i", "allowed", "carry", "rule", "process", "eligib", "how do i", "what is", "what's the",
                "entitle", "limit", "notice", "reimburs", "claim", "per diem", "how long"]


def _stem4(words):
    return {w[:4] for w in words if len(w) >= 3}


def parse_days(q: str):
    m = re.search(r"\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:-|\s)?(?:working\s+)?days?\b", q)
    return (int(m.group(1)) if m.group(1).isdigit() else WORDNUM[m.group(1)]) if m else None


def parse_leave_type(q: str):
    for word, code in [("casual", "CL"), ("sick", "SL"), ("earned", "EL"), ("privilege", "EL"), (" cl", "CL"), (" el", "EL")]:
        if word in q:
            return code
    return None


def parse_start(q: str):
    m = re.search(r"\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*", q)
    if not m:
        return None
    day, month = int(m.group(1)), MONTHS[m.group(2)]
    year = TODAY.year if (month, day) >= (TODAY.month, TODAY.day) else TODAY.year + 1
    return date(year, month, day).isoformat()


class RuleBasedPlanner:
    """Decides the next step from (question, tool results so far). Stateless and deterministic."""

    def __init__(self, emp_id: str = "KA-1042"):
        self.emp_id = emp_id

    @staticmethod
    def intents(question: str) -> dict:
        q = " " + question.lower()
        apply = bool(re.search(r"\b(apply|book|take|submit)\b", q)) and ("leave" in q or " cl" in q)
        it = any(w in q for w in IT_WORDS)
        per_diem = "per diem" in q or ("claim" in q and ("trip" in q or "travel" in q))
        return {"apply": apply, "balance": apply or any(w in q for w in ["balance", " left", "remaining"]),
                "it": it, "per_diem": per_diem,
                "policy": it or per_diem or any(w in q for w in POLICY_WORDS)}

    def next_action(self, question: str, done: list, available: set):
        """done = [(tool_name, args, result_or_{'error': msg}), ...]. Returns ('tools', [(name, args)]) or ('answer', text)."""
        q, intent = question.lower(), self.intents(question)
        done = [(n, a, [r] if n == "search_handbook" and isinstance(r, dict) and "error" not in r else r) for n, a, r in done]
        called = {name for name, _, _ in done}
        results = {name: res for name, _, res in done}

        plan = []  # stage 1: independent look-ups, requested together (a parallel tool call)
        if intent["balance"] and "get_leave_balance" not in called:
            plan.append(("get_leave_balance", {"emp_id": self.emp_id}))
        if intent["policy"] and "search_handbook" not in called:
            plan.append(("search_handbook", {"query": question}))
        plan = [p for p in plan if p[0] in available]
        if plan:
            return "tools", plan

        # stage 2: actions that depend on what the look-ups returned
        balance = results.get("get_leave_balance")
        if intent["apply"] and "apply_leave" not in called and "apply_leave" in available and isinstance(balance, dict) and "error" not in balance:
            lt, days, start = parse_leave_type(q) or "CL", parse_days(q) or 1, parse_start(q)
            if start and balance[lt] >= days:
                reason = re.search(r"\bfor (?!\d)(.+?)(?:[.!?]|$)", question)
                return "tools", [("apply_leave", {"emp_id": self.emp_id, "leave_type": lt, "start_date": start, "days": days,
                                                  "reason": reason.group(1).strip() if reason else ""})]
        if intent["it"] and "create_it_ticket" not in called and "create_it_ticket" in available:
            category = ("network" if any(w in q for w in ["vpn", "wifi", "wi-fi"]) else
                        "access" if any(w in q for w in ["password", "locked"]) else
                        "hardware" if any(w in q for w in ["laptop", "printer", "monitor"]) else "software")
            critical = ("locked out" in q) or ("laptop" in q and any(w in q for w in ["won't start", "dead", "not start"]))
            priority = "P1" if critical else "P2" if category in ("network", "access") or "crash" in q else "P3"
            return "tools", [("create_it_ticket", {"emp_id": self.emp_id, "category": category,
                                                   "summary": question.strip()[:90], "priority": priority})]
        if intent["per_diem"] and "calculate" not in called and "calculate" in available:
            text = " ".join(r["text"] for r in results.get("search_handbook", []) if isinstance(r, dict))
            m = re.search(r"Per diem[^₹]*₹([\d,]+) per day in metro cities and ₹([\d,]+) per day elsewhere", text)
            days = parse_days(q)
            if m and days:
                rate = int((m.group(1) if any(c in q for c in METROS) else m.group(2)).replace(",", ""))
                return "tools", [("calculate", {"expression": f"{rate} * {days}"})]
        return "answer", self.compose(question, done, intent)

    def compose(self, question: str, done: list, intent: dict) -> str:
        results = {name: res for name, _, res in done}
        parts = []
        for name, _, res in done:
            if isinstance(res, dict) and "error" in res:
                parts.append(f"I couldn't complete {name}: {res['error']}.")
        balance, leave = results.get("get_leave_balance"), results.get("apply_leave")
        if isinstance(leave, dict) and "request_id" in leave:
            end = datetime.strptime(leave["end_date"], "%Y-%m-%d").strftime("%d %b %Y")
            start = datetime.strptime(leave["start_date"], "%Y-%m-%d").strftime("%d %b %Y")
            parts.append(f"Done — I've submitted {leave['request_id']}: {leave['days']} day(s) of {leave['leave_type']} "
                         f"from {start} to {end}, now pending approval from {leave['approver']}.")
        elif isinstance(balance, dict) and "CL" in balance:
            q = question.lower()
            lt, days = parse_leave_type(q) or "CL", parse_days(q) or 1
            if intent["apply"] and balance[lt] < days:
                parts.append(f"You have only {balance[lt]} {lt} day(s) left, so I haven't applied for {days}.")
            elif intent["apply"] and not parse_start(q):
                parts.append("Which date should the leave start? I need a start date before I can apply.")
            else:
                parts.append(f"You have {balance['CL']} casual, {balance['SL']} sick and {balance['EL']} earned leave days left.")
        ticket = results.get("create_it_ticket")
        if isinstance(ticket, dict) and "ticket_id" in ticket:
            parts.append(f"I've raised ticket {ticket['ticket_id']} ({ticket['priority']}, {ticket['category']}): expect a first "
                         f"response within {ticket['first_response']} and resolution within {ticket['target_resolution']}.")
        total = results.get("calculate")
        if isinstance(total, (int, float)):
            expr = next(args["expression"] for name, args, _ in done if name == "calculate")
            rate, days = expr.split(" * ")
            parts.append(f"Your per diem is ₹{int(rate):,} × {days} days = ₹{total:,.0f}, paid without bills.")
        hits = results.get("search_handbook")
        if intent["policy"] and not intent["it"] and not intent["per_diem"] and isinstance(hits, list) and hits:
            qstem = _stem4(toks(question)) - {"leav", "have", "left", "days"}
            best, best_score, source = "", 0.0, ""
            for hit in hits:
                for line in hit["text"].split("\n"):
                    line = line.strip(" -*|")
                    score = len(qstem & _stem4(toks(line))) / (1 + 0.01 * len(line.split()))
                    if score > best_score:
                        best, best_score, source = line, score, hit["source"]
            if best:
                parts.append(f"{best} [{source}]")
        if not parts:
            parts.append("I'm not sure how to help with that — try asking HR at hr@kaveri-analytics.example.")
        return " ".join(parts)


# ── adapter 1: the Claude Messages API shape ──────────────────────────────────────────────────
def _parse_result(content):
    if isinstance(content, list):  # list of content blocks (e.g. from an MCP tool): parse each one
        parsed = [_parse_result(b.get("text", "") if isinstance(b, dict) else str(b)) for b in content]
        return parsed[0] if len(parsed) == 1 else parsed
    try:
        return json.loads(content)
    except (TypeError, ValueError):
        pass
    if isinstance(content, str) and "Tool response:" in content:   # e.g. a call edited by a human reviewer (10.4)
        return _parse_result(content.split("Tool response:", 1)[1].strip())
    if isinstance(content, str) and content[:1] in "[{":           # a Python repr, as AutoGen returns tool results
        try:
            return ast.literal_eval(content)
        except (ValueError, SyntaxError):
            pass
    return content


class StandInAnthropic:
    """Duck-types ``anthropic.Anthropic()``: ``client.messages.create(model=..., messages=..., tools=...)``."""

    def __init__(self, emp_id: str = "KA-1042"):
        self.planner = RuleBasedPlanner(emp_id)
        self.messages = self
        self.calls = 0

    def create(self, *, model: str, max_tokens: int, messages: list, tools=(), system=None, **kwargs):
        self.calls += 1
        q_index = max(i for i, m in enumerate(messages) if m["role"] == "user" and isinstance(m["content"], str))
        question = messages[q_index]["content"]
        uses, done = {}, []
        for m in messages[q_index + 1:]:
            for block in m["content"] if isinstance(m["content"], list) else []:
                block = block if isinstance(block, dict) else vars(block)
                if block.get("type") == "tool_use":
                    uses[block["id"]] = (block["name"], block["input"])
                elif block.get("type") == "tool_result":
                    name, args = uses[block["tool_use_id"]]
                    res = _parse_result(block["content"])
                    done.append((name, args, {"error": res} if block.get("is_error") else res))
        kind, payload = self.planner.next_action(question, done, {t["name"] for t in tools})
        n = sum(1 for m in messages if m["role"] == "assistant" for b in (m["content"] if isinstance(m["content"], list) else [])
                if (b if isinstance(b, dict) else vars(b)).get("type") == "tool_use")
        if kind == "tools":
            content = [SimpleNamespace(type="tool_use", id=f"toolu_{n + i + 1:02d}", name=name, input=args)
                       for i, (name, args) in enumerate(payload)]
            stop = "tool_use"
        else:
            content, stop = [SimpleNamespace(type="text", text=payload)], "end_turn"
        prompt_chars = len(json.dumps(messages, default=str)) + len(json.dumps(list(tools))) + len(system or "")
        out_chars = len(json.dumps([vars(b) for b in content], default=str))
        return SimpleNamespace(id=f"msg_standin_{self.calls:03d}", model=model, role="assistant", content=content,
                               stop_reason=stop, usage=SimpleNamespace(input_tokens=prompt_chars // 4, output_tokens=out_chars // 4))


# ── adapter 2: a LangChain chat model ────────────────────────────────────────────────────────
try:
    from langchain_core.language_models.chat_models import BaseChatModel
    from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
    from langchain_core.outputs import ChatGeneration, ChatResult

    class StandInChatModel(BaseChatModel):
        """LangChain chat model driven by RuleBasedPlanner. Supports bind_tools and parallel tool calls."""

        emp_id: str = "KA-1042"
        tool_names: tuple = ()
        tool_args: dict = {}      # tool name -> argument names the schema allows (a real model follows the schema too)
        planner_cls: type = RuleBasedPlanner   # swap in a variant to simulate a different model or prompt (10.12)

        @property
        def _llm_type(self) -> str:
            return "rule-based-stand-in"

        def bind_tools(self, tools, **kwargs):
            names, args = [], {}
            for t in tools:
                if isinstance(t, dict):
                    name = t.get("name") or t.get("function", {}).get("name")
                    schema = t.get("input_schema") or t.get("parameters") or t.get("function", {}).get("parameters") or {}
                elif hasattr(t, "tool_call_schema"):
                    name = t.name
                    schema = t.tool_call_schema.model_json_schema() if hasattr(t.tool_call_schema, "model_json_schema") else t.tool_call_schema
                else:
                    name, schema = getattr(t, "__name__", None), {}
                if name:
                    names.append(name)
                    args[name] = set(schema.get("properties", {}))
            return self.model_copy(update={"tool_names": tuple(names), "tool_args": args})

        def _generate(self, messages, stop=None, run_manager=None, **kwargs):
            q_index = max(i for i, m in enumerate(messages) if isinstance(m, HumanMessage))
            text = messages[q_index].text
            question = text if isinstance(text, str) else text()   # .text is a property in langchain-core 1.x
            calls, done, n_calls = {}, [], 0
            for m in messages:
                if isinstance(m, AIMessage):
                    n_calls += len(m.tool_calls)
            for m in messages[q_index + 1:]:
                if isinstance(m, AIMessage):
                    for tc in m.tool_calls:
                        calls[tc["id"]] = (tc["name"], tc["args"])
                elif isinstance(m, ToolMessage) and m.tool_call_id in calls:
                    name, args = calls[m.tool_call_id]
                    res = _parse_result(m.content)
                    done.append((name, args, {"error": str(res)} if getattr(m, "status", "success") == "error" else res))
            available = set(self.tool_names)
            kind, payload = self.planner_cls(self.emp_id).next_action(question, done, available)
            if kind == "tools":
                msg = AIMessage(content="", tool_calls=[
                    {"name": name, "args": {k: v for k, v in args.items() if k in self.tool_args.get(name, args)},
                     "id": f"call_{n_calls + i + 1:03d}", "type": "tool_call"} for i, (name, args) in enumerate(payload)])
            else:
                msg = AIMessage(content=payload)
            prompt_tokens = sum(len(str(m.content)) for m in messages) // 4 + 60 * len(available)
            out_tokens = max(1, len(str(msg.content) + json.dumps(msg.tool_calls)) // 4)
            msg.usage_metadata = {"input_tokens": prompt_tokens, "output_tokens": out_tokens,
                                  "total_tokens": prompt_tokens + out_tokens}
            return ChatResult(generations=[ChatGeneration(message=msg)])
except ImportError:  # LangChain not installed — the Anthropic-shaped adapter still works
    pass


# ── adapter 3: a CrewAI LLM ─────────────────────────────────────────────────────────────────
try:
    from crewai import BaseLLM as _CrewBaseLLM

    class StandInCrewLLM(_CrewBaseLLM):
        """CrewAI LLM driven by simple rules. Speaks CrewAI's text protocol:
        'Thought / Action / Action Input' to use a tool, 'Final Answer' to finish."""

        def supports_function_calling(self) -> bool:
            return False                       # use CrewAI's ReAct-style text format

        def get_input_tokens_count(self, messages, tools=None, response_model=None) -> int:
            text = messages if isinstance(messages, str) else " ".join(str(m.get("content", "")) for m in messages)
            return len(text) // 4                 # same estimate as CrewAI's fallback, without the warning

        def call(self, messages, tools=None, callbacks=None, available_functions=None,
                 from_task=None, from_agent=None, response_model=None):
            if isinstance(messages, str):
                messages = [{"role": "user", "content": messages}]
            system = next((m["content"] for m in messages if m["role"] == "system"), "")
            starts = [i for i, msg in enumerate(messages) if msg["role"] == "user" and "Current Task:" in msg["content"]]
            first = starts[-1] if starts else 0            # only look at the current task's messages
            task = messages[first]["content"] if starts else ""
            m = re.search(r"Current Task: (.*)", task)
            question = m.group(1).split(": ")[-1].strip() if m else task[:200]
            observations = [msg["content"].split("Observation:", 1)[1].strip() for msg in messages[first:]
                            if msg["role"] == "assistant" and "Observation:" in msg["content"]]
            observations = [o for o in observations if not o.startswith("I tried reusing")]
            tool_names = re.findall(r"Tool Name: (\w+)", system)
            if tool_names and not observations:   # first turn of a tool-using agent: look something up
                return (f"Thought: I should look this up in the handbook.\nAction: {tool_names[0]}\n"
                        f"Action Input: {json.dumps({'query': question})}")
            if observations:                      # summarise what the tool returned
                try:   # the observation is the tool's JSON, sometimes followed by reminders CrewAI appends
                    hits = json.JSONDecoder().raw_decode(observations[-1])[0]
                except ValueError:
                    hits = observations[-1]
                qstem = _stem4(toks(question)) - {"leav", "have", "days"}
                scored = []
                for hit in hits if isinstance(hits, list) else []:
                    for line in hit.get("text", "").split("\n"):
                        line = line.strip(" -*|")
                        overlap = len(qstem & _stem4(toks(line)))
                        if overlap:
                            scored.append((overlap, f"- {line} [{hit['source']}]"))
                bullets = [b for _, b in sorted(scored, key=lambda s: -s[0])[:2]] or ["- No matching policy found."]
                return "Thought: I now know the final answer\nFinal Answer: " + "\n".join(bullets)
            ctx = task.split("This is the context you're working with:", 1)[-1].split("Provide your complete response", 1)[0]
            lines = [ln.strip("- ").strip() for ln in ctx.strip().split("\n") if ln.strip().startswith("-")]
            if lines:
                fact, _, source = lines[0].rpartition(" [")
                body = (f"Hi,\n\nThanks for your question. {fact}\n\nSource: {source.rstrip(']')}\n\n"
                        "Best regards,\nKaveri HR Assistant")
            else:
                body = "Hi,\n\nI couldn't find this in the handbook — please contact hr@kaveri-analytics.example.\n\nBest regards,\nKaveri HR Assistant"
            return "Thought: I now know the final answer\nFinal Answer: " + body
except ImportError:  # CrewAI not installed
    pass


# ── adapter 4: an AutoGen (autogen-core) chat completion client ───────────────────────────────
try:
    from autogen_core import FunctionCall
    from autogen_core.models import (AssistantMessage, ChatCompletionClient, CreateResult, FunctionExecutionResultMessage,
                                     ModelInfo, RequestUsage, UserMessage)

    class StandInAutoGenClient(ChatCompletionClient):
        """AutoGen model client driven by RuleBasedPlanner (tool calls as FunctionCall objects)."""

        def __init__(self, emp_id: str = "KA-1042"):
            self.planner = RuleBasedPlanner(emp_id)
            self._usage = RequestUsage(prompt_tokens=0, completion_tokens=0)

        async def create(self, messages, *, tools=(), tool_choice="auto", json_output=None, extra_create_args={},
                         cancellation_token=None) -> CreateResult:
            users = [i for i, m in enumerate(messages) if isinstance(m, UserMessage) and isinstance(m.content, str)]
            from_user = [i for i in users if getattr(messages[i], "source", "") == "user"]
            q_index = (from_user or users)[-1]
            question = messages[q_index].content
            calls, done, n_calls = {}, [], 0
            for m in messages:
                if isinstance(m, AssistantMessage) and isinstance(m.content, list):
                    n_calls += len(m.content)
            for m in messages[q_index + 1:]:
                if isinstance(m, AssistantMessage) and isinstance(m.content, list):
                    for fc in m.content:
                        calls[fc.id] = (fc.name, json.loads(fc.arguments or "{}"))
                elif isinstance(m, FunctionExecutionResultMessage):
                    for r in m.content:
                        if r.call_id in calls:
                            name, args = calls[r.call_id]
                            res = _parse_result(r.content)
                            done.append((name, args, {"error": str(res)} if r.is_error else res))
            schemas = {}
            for t in tools:
                schema = t.schema if hasattr(t, "schema") else t
                schemas[schema["name"]] = set(schema.get("parameters", {}).get("properties", {}))
            kind, payload = self.planner.next_action(question, done, set(schemas))
            prompt_tokens = sum(len(str(m.content)) for m in messages) // 4
            if kind == "tools":
                content = [FunctionCall(id=f"call_{n_calls + i + 1:03d}", name=name,
                                        arguments=json.dumps({k: v for k, v in args.items() if k in schemas.get(name, args)}))
                           for i, (name, args) in enumerate(payload)]
                finish = "function_calls"
            else:
                content, finish = payload, "stop"
            usage = RequestUsage(prompt_tokens=prompt_tokens, completion_tokens=max(1, len(str(content)) // 4))
            self._usage = RequestUsage(prompt_tokens=self._usage.prompt_tokens + usage.prompt_tokens,
                                       completion_tokens=self._usage.completion_tokens + usage.completion_tokens)
            return CreateResult(finish_reason=finish, content=content, usage=usage, cached=False)

        async def create_stream(self, messages, *, tools=(), tool_choice="auto", json_output=None, extra_create_args={},
                                cancellation_token=None):
            yield await self.create(messages, tools=tools)

        def actual_usage(self) -> RequestUsage:
            return self._usage

        def total_usage(self) -> RequestUsage:
            return self._usage

        def count_tokens(self, messages, *, tools=()) -> int:
            return sum(len(str(m.content)) for m in messages) // 4

        def remaining_tokens(self, messages, *, tools=()) -> int:
            return 200_000 - self.count_tokens(messages)

        @property
        def capabilities(self):
            return self.model_info

        @property
        def model_info(self) -> ModelInfo:
            return ModelInfo(vision=False, function_calling=True, json_output=False, family="unknown",
                             structured_output=False, multiple_system_messages=True)

        async def close(self) -> None:
            pass
except ImportError:  # AutoGen not installed
    pass
