"""Kaveri Analytics HR & IT MCP server (MCP Python SDK 2.x, spec 2026-07-28).

Run it:
    pip install "mcp[cli]>=2.3"          # plus pandas and rank-bm25 for the agent kit
    mcp dev server.py                    # open in the MCP Inspector
    python server.py                     # stdio — for Claude Desktop, Claude Code, IDEs
    mcp run server.py --transport streamable-http   # remote, at http://localhost:8000/mcp
"""
import sys
from pathlib import Path
from typing import Annotated, Literal

from pydantic import BaseModel, Field

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "agent-kit"))
import kaveri_tools as kt  # noqa: E402

from mcp.server import MCPServer  # noqa: E402
from mcp.server.mcpserver import AcceptedElicitation, Elicit, ElicitationResult, Resolve
from mcp.server.mcpserver.exceptions import ToolError  # noqa: E402
from mcp.types import ToolAnnotations  # noqa: E402

server = MCPServer("kaveri-hr", instructions="HR & IT tools for Kaveri Analytics employees. "
                   "Look things up before acting; apply_leave asks the user to confirm.")


@server.tool(annotations=ToolAnnotations(readOnlyHint=True, openWorldHint=False))
def search_handbook(query: str, k: int = 3) -> list[dict]:
    """Search the Kaveri Analytics employee handbook. Returns the best sections with their source."""
    return kt.search_handbook(query, k)


@server.tool(annotations=ToolAnnotations(readOnlyHint=True))
def get_leave_balance(emp_id: str) -> dict:
    """Return an employee's remaining casual (CL), sick (SL) and earned (EL) leave days."""
    try:
        return kt.get_leave_balance(emp_id)
    except ValueError as exc:                     # an expected error: report it to the client, don't crash
        raise ToolError(str(exc)) from exc


class Confirm(BaseModel):
    confirm: bool = Field(description="Submit this leave request?")


def ask_confirmation(leave_type: str, start_date: str, days: int) -> Elicit[Confirm]:
    """Resolver: asks the user (through the client) before the tool body runs."""
    return Elicit(f"Submit {days} day(s) of {leave_type} from {start_date}?", Confirm)


@server.tool(annotations=ToolAnnotations(destructiveHint=False, idempotentHint=False))
def apply_leave(emp_id: str, leave_type: Literal["CL", "SL", "EL"], start_date: str, days: int,
                decision: Annotated[ElicitationResult[Confirm], Resolve(ask_confirmation)]) -> dict:
    """Submit a leave request (start_date YYYY-MM-DD). The user is asked to confirm first."""
    if not isinstance(decision, AcceptedElicitation) or not decision.data.confirm:
        return {"status": "not submitted", "reason": f"user chose '{decision.action}'"}
    try:
        return kt.apply_leave(emp_id, leave_type, start_date, days)
    except ValueError as exc:
        raise ToolError(str(exc)) from exc


@server.resource("hrms://employees/{emp_id}")
def employee_profile(emp_id: str) -> dict:
    """An employee's profile from the HR system: department, grade, location and manager."""
    return kt.get_employee(emp_id)


@server.resource("handbook://policies")
def policy_index() -> list[str]:
    """The list of handbook policies and their sections."""
    return sorted(f"{r.title} › {r.section}" for r in kt.CHUNKS.itertuples())


@server.prompt()
def leave_email(days: int, start_date: str, reason: str) -> str:
    """Draft an email to the manager about planned leave."""
    return (f"Write a short, polite email to my manager about {days} day(s) of leave from {start_date} "
            f"for {reason}. Mention who will cover urgent work.")


if __name__ == "__main__":
    server.run()   # stdio by default
