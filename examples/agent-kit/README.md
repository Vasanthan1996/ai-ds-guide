# 🧰 Kaveri Analytics agent kit (Part 10)

Shared, offline building blocks for the agent modules.

| File | What it contains |
|---|---|
| `kaveri_tools.py` | The agent's tools: `search_handbook` (BM25 over the Part 9 handbook), `get_employee`, `get_leave_balance`, `apply_leave` and `create_it_ticket` (side effects recorded in `LEDGER`), and a safe `calculate`. Also `TOOL_SPECS` (JSON Schemas in Claude Messages API format), `reset()` and a fixed `TODAY` (1 Dec 2026). |
| `standin.py` | `RuleBasedPlanner`, a deterministic **stand-in for an LLM's decisions**, with two adapters: `StandInAnthropic` (same call shape as `anthropic.Anthropic().messages.create`) and `StandInChatModel` (a LangChain chat model with `bind_tools`). |

Data: `static/data/hrms_employees.csv` (24 fictional employees; regenerate with `python scripts/data/make_hrms.py`) and `static/data/handbook/`.

The stand-in exists so every page runs without an API key and gives the same output each time. It understands only a handful of request patterns (leave balance and applications, policy questions, IT issues, per-diem claims). To use a real model, replace it:

```python
import anthropic
client = anthropic.Anthropic()                      # instead of StandInAnthropic()

from langchain_anthropic import ChatAnthropic
model = ChatAnthropic(model="claude-sonnet-5-5")    # instead of StandInChatModel()
```

The pages add this folder to `sys.path`:

```python
import sys
from pathlib import Path
sys.path.insert(0, str(Path("data").resolve().parents[1] / "examples" / "agent-kit"))
```
