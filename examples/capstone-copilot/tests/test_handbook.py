"""Policies are read-only, unlike an explicit request to open an IT ticket."""
from copilot.core import ask, confirm, kt

ME = "KA-1042"


def test_read_policy_does_not_initiate_a_ticket():
    r = ask("How long must passwords be?", ME)
    assert r.status == "answered" and r.pending is None
    assert "14 characters" in r.answer and "Accounts and passwords]" in r.answer
    assert [t["tool"] for t in r.trace] == ["search_handbook"]
    assert not kt.LEDGER["tickets"]


def test_unknown_benefit_has_no_citation():
    r = ask("What is the company's bicycle repair reimbursement policy?", ME)
    assert "contact HR" in r.answer and "[" not in r.answer


def test_ticket_question_still_requires_confirmation():
    r = ask("Can you open a ticket for my broken monitor?", ME)
    assert r.status == "needs_approval" and r.pending["tool"] == "create_it_ticket"
    assert not kt.LEDGER["tickets"]
    confirm(r.pending["action_id"], approve=False)


def test_leave_entitlement_uses_the_actual_passage():
    r = ask("How many days of paternity leave do employees get?", ME)
    source = kt.search_handbook("paternity leave")[0]
    passage, citation = r.answer.rsplit(" [", 1)
    assert passage in source["text"] and citation == source["source"] + "]"
    assert "10 working days" in passage


def test_api_records_outcomes_without_query_or_tool_inputs(client, caplog):
    with caplog.at_level("INFO", logger="copilot"):
        r = client.post("/ask", json={"emp_id": ME, "question": "How long is leave for Amala?"})
    assert r.status_code == 200
    assert r.json()["trace_id"] in caplog.text and "search_handbook" in caplog.text
    assert "Amala" not in caplog.text and ME not in caplog.text
