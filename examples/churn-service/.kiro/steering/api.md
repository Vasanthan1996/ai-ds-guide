---
inclusion: fileMatch
fileMatchPattern: "churn_service/app.py"
---
<!-- Generated from agent-rules.yaml by tools/sync_agent_rules.py. Do not edit by hand. -->
# API code

- Endpoints take and return Pydantic models; invalid input must produce HTTP 422, never 500.
- New request fields need validation constraints (ranges, allowed values) in the schema.
- Never log names, phone numbers or raw customer IDs; use the pseudonymised reference from the monitoring guide (12.7).
