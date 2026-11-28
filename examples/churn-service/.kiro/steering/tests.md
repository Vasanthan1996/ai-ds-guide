---
inclusion: fileMatch
fileMatchPattern: "tests/**/*.py"
---
<!-- Generated from agent-rules.yaml by tools/sync_agent_rules.py. Do not edit by hand. -->
# Writing tests

- Use pytest. No network calls. Train models into `tmp_path`, never into `artifacts/`.
- Every bug fix gets a regression test that fails before the fix.
- Behavioural expectations (directional and invariance tests) belong in `tests/test_behaviour.py`.
