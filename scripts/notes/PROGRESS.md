# Authoring progress & conventions (internal — not published)

## Status
- Parts 0–5 written, executed, built, PDFs generated, delivered (zip + part PDFs).
- Parts 6–11 written, executed, built, PDFs delivered (zip + part PDFs). Next: Part 12 → 15.
- Part 9 facts: TRL 1.19 (SFTConfig: max_length, packing, assistant_only_loss, completion_only_loss, model_init_kwargs;
  SFTTrainer(model=str|model, args, train_dataset, eval_dataset, peft_config, quantization_config)); DPOConfig(beta), GRPOTrainer;
  PEFT 0.22 (LoraConfig r, lora_alpha, target_modules incl. "all-linear", use_dora, use_rslora; works on custom nn.Modules);
  transformers 5.24 BitsAndBytesConfig(load_in_4bit, bnb_4bit_quant_type="nf4", bnb_4bit_use_double_quant, bnb_4bit_compute_dtype).
  OWASP Top 10 for LLM Apps 2026 list used in 9.8. examples/hr-assistant = runnable FastAPI + Streamlit RAG app.
- 9.10 runs ~8 min (pretrains a mini-GPT); rerun only when needed.
- Part 10 facts (checked Nov 2026): LangChain 1.5.2 create_agent(model, tools, system_prompt=, middleware=[...], response_format=,
  checkpointer=, store=) + middleware (HumanInTheLoopMiddleware, SummarizationMiddleware, ToolCallLimitMiddleware, ModelCallLimitMiddleware,
  PIIMiddleware, TodoListMiddleware, ModelFallbackMiddleware, ToolRetryMiddleware, LLMToolSelectorMiddleware, ...); langgraph 1.2.24
  (StateGraph, Command, interrupt, Send, InMemorySaver, InMemoryStore); langsmith 0.16.2; deepagents 0.7.42; langchain-mcp-adapters 0.3.2;
  crewai 1.15.45 (pins mcp<2, pydantic<2.13 → venv venvs/crewai with --system-site-packages; run runner with that python);
  AutoGen: maintenance mode, last feature release python-v0.7.5 (30 Sep 2025); successor Microsoft Agent Framework (1.0 GA Apr 2026;
  agent-framework 1.26.0); AgentChat runs offline with autogen_ext.models.replay.ReplayChatCompletionClient.
  MCP spec 2026-07-28 (5th release; stateless core — no initialize handshake / protocol sessions; _meta carries protocolVersion +
  clientCapabilities; Mcp-Method / Mcp-Name headers; Multi Round-Trip Requests (resultType input_required); cacheable list results (ttlMs);
  auth hardening (iss); extensions track incl. MCP Apps); previous 2025-11-25; MCP + A2A under Agentic AI Foundation (AAIF, Linux Foundation).
  mcp SDK 2.3.0, fastmcp 4.2.6. A2A v1.0 (Mar 2026; Signed Agent Cards; JSON-RPC, gRPC, HTTP+JSON); IBM ACP merged into A2A Aug 2025;
  A2A joined AAIF Aug 2026; a2a-sdk 1.3.1. openai-agents 0.26.0; nemoguardrails 0.25.0; guardrails-ai 0.11.0.
- protobuf: keep 7.x (TF needs >=6.31); autogen-core declares ~=5.29 but works.
- Part 10 kit: examples/agent-kit (kaveri_tools.py tools + LEDGER + TOOL_SPECS, standin.py RuleBasedPlanner + StandInAnthropic +
  StandInChatModel); static/data/hrms_employees.csv (scripts/data/make_hrms.py); TODAY=2026-12-01; user KA-1042 Priya Raman
  (manager Karthik Raja, CL 7 / SL 10 / EL 11). Pages import via sys.path like 9.7.
- Part 10 status: 10.1–10.6 written + run. standin.py adapters: StandInAnthropic, StandInChatModel (LangChain; filters args
  by tool schema), StandInCrewLLM (CrewAI text protocol), StandInAutoGenClient (autogen-core). RUN 10.5 WITH
  /home/claude/venvs/crewai/bin/python scripts/run_code.py docs/10-agentic-ai/05-crewai.mdx (CREWAI_DISABLE_TELEMETRY=true).
  search_handbook text trimmed to 1200 chars (changed after 10.1–10.4 ran → rerun those before building).
  Agent Framework: WorkflowBuilder(start_executor=…).add_switch_case_edge_group / add_fan_out_edges / add_fan_in_edges;
  agent_framework.anthropic.AnthropicClient needs `pip install --pre agent-framework-anthropic`; orchestrations in
  agent_framework.orchestrations (SequentialBuilder, ConcurrentBuilder, GroupChatBuilder, HandoffBuilder, MagenticBuilder).
  langgraph-checkpoint-sqlite 3.1.3 installed (SqliteSaver.from_conn_string).
- 10.7–10.10 written + run. RUN 10.9 WITH /home/claude/venvs/mcp2/bin/python (mcp 2.3.0: from mcp.server import MCPServer;
  from mcp import Client; Resolve/Elicit resolvers; ToolError; streamable_http_app needs Host localhost). RUN 10.10 WITH system python
  and MCP_SERVER_PYTHON=/home/claude/venvs/mcp2/bin/python (langchain-mcp-adapters 0.3.2 pins mcp<2; system mcp is 1.30).
  examples/mcp-hr-server/server.py = the 10.9 server. run_code.py Proxy now has fileno() → real stderr (for stdio subprocesses).
  Claude API MCP connector: beta mcp-client-2025-11-20 (newer mcp-client-2026-09-15 adds tool-list pinning); mcp_servers[{type:url,
  url, name, authorization_token}] + tools[{type: mcp_toolset, mcp_server_name, default_config, configs}]; tools only; remote only.
- DataFrame print CSS now wraps wide tables (Nov 28) → regenerate ALL part PDFs before the final delivery.
- Part 12 facts: EU AI Act in force 1 Aug 2024; prohibitions Feb 2025; GPAI obligations Aug 2025 (Commission enforcement from 2 Aug 2026);
  Digital Omnibus on AI (adopted mid-2026): Annex III high-risk → 2 Dec 2027, Annex I embedded → 2 Aug 2028; transparency rules on track.
  India DPDP Rules notified 13–14 Nov 2025: phased — immediate (definitions, DPB), consent managers 13 Nov 2026, most obligations 13 May 2027.
  Venv /home/claude/venvs/mlops (mlflow 3.18, dvc 3.67.1, evidently 0.7.23, fairlearn 0.15, prometheus_client, skl2onnx); set
  MLFLOW_DISABLE_AGENT_HINT=1. Docker client exists but NO daemon → Dockerfiles shown, not built.
- Part 11 DONE: n8n 2.49.8 installed at /home/claude/n8n-env (Node 24 from npm package node@24; N8N_USER_FOLDER=n8n-env/data;
  owner trainer@kaveri-analytics.example / Guide-Demo-2026!; start with N8N_LISTEN_ADDRESS=127.0.0.1); Flowise 3.1.4 at
  /home/claude/flowise-env (same login; PORT=3300). Screenshots in static/img/screenshots/n8n-*.png, flowise-*.png; workflow files
  static/data/n8n/*.json, static/data/flowise/*.json. Facts: Flowise sunset (announced 29 Jul 2026, archived 10 Aug, EOL 31 Aug;
  3.1.4 final; Workday acquired Aug 2025); n8n 2026 CVEs (CVE-2026-21858 'Ni8mare' CVSS 10 unauth via forms/webhooks; CVE-2026-25049);
  Zapier MCP (2 tasks per tool call), Zapier Agents; Make MCP server (stateless Streamable HTTP, mcp.make.com) + MCP client, Make AI Agents.
- Part 10 DONE (14 modules). 10.11 a2a-sdk 1.3.1 (protobuf types; AgentCard(supported_interfaces=[AgentInterface(protocol_binding,
  protocol_version='1.0', url)]); AgentExecutor must enqueue Task first; create_agent_card_routes + create_jsonrpc_routes; create_client(url,
  ClientConfig(httpx_client=httpx.AsyncClient(transport=ASGITransport(app))))). 10.12 agentevals 0.0.9 create_trajectory_match_evaluator;
  StandInChatModel(planner_cls=...). ToolErrorMiddleware(on_error=lambda exc, req: ...) — create_agent re-raises tool exceptions by default.
- Part 10 plan: 10.1 loop from scratch (Claude API shape) + workflow patterns + reliability math; 10.2 LangChain tools/create_agent/
  middleware; 10.3 LangGraph state/reducers/routing/Send; 10.4 cycles, checkpointer, interrupt HITL, time travel, streaming;
  10.5 CrewAI (scripted BaseLLM in venv); 10.6 AutoGen AgentChat (Replay client) + Agent Framework workflows; 10.7 agentic RAG +
  GraphRAG (networkx); 10.8 deep agents (planning, subagents, memory store, reflection); 10.9 MCP server+client (FastMCP);
  10.10 MCP integrations (langchain-mcp-adapters, client configs, security); 10.11 A2A/ACP/ANP; 10.12 LangSmith + local trajectory
  evals; 10.13 agent guardrails (policy layer, HITL, budgets, injection via tool results); 10.14 optimization (parallel tools,
  caching, routing, cost/latency).
- Part 8 facts (checked Nov 2026 via docs): Claude fable-5-2 $8/$40, opus-5-5 $4/$20 (default choice, effort default medium),
  sonnet-5-5 $2/$10, haiku-5-5 from $0.10/$0.50; 1M ctx, 128K out; adaptive thinking default; effort via
  output_config={"effort": ...} (low/medium/high/xhigh/max); thinking={"type":"adaptive","display":"summarized"};
  structured outputs output_config.format json_schema / messages.parse(output_format=Model).parsed_output;
  caching cache_control ephemeral (5m; ttl 1h), write 1.25×, read 0.1× (0.05× opus/sonnet 5.5, 0.025× fable), min 512 tok;
  batch 50% off; web_search_20260209 server tool. OpenAI: responses.create(model="gpt-6.2-sol"); responses.parse(text_format=).
  Gemini: google-genai client.interactions.create(model="gemini-3.8-flash", input=...).output_text. DSPy 3.5 (DummyLM offline).
- No LLM/API access in sandbox: hosted-model code shown un-run; runnable parts use real local computation or clearly
  labelled stand-ins (ScriptedModel test double, DummyLM).
- Part 9 plan: fictional "Kaveri Analytics" employee handbook corpus (scripts/data/make_handbook.py → static/data/handbook/*.md
  + handbook_eval.csv with answerable + unanswerable questions). Offline embeddings: LSA (TF-IDF+SVD) and SIF-weighted GloVe
  (gensim-data); vector stores: FAISS, Chroma (own embeddings), Qdrant local; generation via extractive stand-in + LLM code un-run.
- NLP data: NLTK (movie_reviews, twitter_samples, reuters, gutenberg, brown, vader…), spaCy en_core_web_md (GitHub wheel), GloVe via gensim-data (GitHub releases). HF Hub blocked → HF code shown un-run.
- Runner: pages using torchvision AND keras → runner pre-imports torch/torchvision (LLVM clash if TF loads first).
- Perf note: only 2 CPU cores — give LightGBM/XGBoost n_jobs=1 when CV/search runs with n_jobs=-1 (oversubscription hangs).
- Extra datasets now: mall_customers.csv (600, 5 segments), grocery_baskets.csv (long format, 3,000 baskets), daily_sales.csv (2022–2024, promo, holiday).

## Workflow per part
1. `docs/NN-slug/_category_.json` (label "<emoji> Part N · Short", position N, collapsed true) + `index.mdx`
   (`<PartOverview part={N} />` + why/flow/datasets).
2. Module files `docs/NN-slug/MM-module-slug.mdx` — front matter: title, sidebar_label "N.M · Short", hide_title: true,
   part, module "N.M", level, time, sources [notes|pg|agentic|extra], description, goals (single-quoted, '' for ').
3. Run code: `python3 scripts/run_code.py docs/NN-slug/MM-*.mdx` (```python run``` blocks share one namespace per page;
   options: caption="..." for figures, rows=N, nodisplay, error, file=NAME). Code reads datasets as `data/<name>.csv`
   (symlink to static/data — never WRITE into data/). Check outputs, make prose match numbers, view figures.
4. README status ✅, `npm run build`, serve on port 3210 (`npx docusaurus serve --port 3210 --no-open`),
   `node scripts/make-pdfs.mjs N`, copy PDF to /home/claude, rezip (exclude node_modules, build, .docusaurus,
   pdf-dist, __pycache__), SendUserFile.
5. Complete all-in-one PDF goes to `pdf-dist/` (git-ignored; README explains GitHub Release + completePdfUrl).

## Components
Flow(title, compact, steps[{icon,title,text,detail}]) · Quiz(questions[{q, code?, options, answer, explain}]) ·
CardGrid(min, cards[{icon,title,text,color}]) · Timeline(items[{year,icon,title,text}]) · Terminal · Figure · DataFrame ·
Tabs/TabItem · mermaid fences · KaTeX $..$ / $$..$$.
Admonitions: tip, warning, danger, info, note, usecase, analogy, interview, recap, fromnotes[Title (notes p. X)],
mistake[Title], syntax, lab.

## Datasets (scripts/data/make_datasets.py → static/data/)
customers_churn.csv (messy, 2,025) · customers_churn_clean.csv (2,000; churned 0/1; age & satisfaction NaN) ·
house_prices.csv (1,200; Chennai; 55 sq ft typos ×2; 6 luxury 4,800–7,400 sq ft) ·
card_transactions.csv (20,000; fraud 1.41%; merchant_id 400 levels; LR ROC-AUC ≈ 0.83, PR-AUC ≈ 0.55).

## Class notes
See notes_map.md (page-by-page content + corrections + page→module map). Use :::fromnotes callouts with page refs.

## Part 12 facts verified (2026-11-28)
- HF TGI in maintenance mode since 11 Dec 2025 (HF recommends vLLM / SGLang).
- AWS App Runner closed to new customers from 30 Apr 2026 (existing customers continue; AWS recommends ECS Express Mode).
- Vertex AI renamed Gemini Enterprise Agent Platform at Cloud Next, 22 Apr 2026 (Vertex AI services delivered through Agent Platform).
- Azure AI Foundry renamed Microsoft Foundry; Azure Machine Learning still a product.
- MLflow 3.18: default tracking sqlite:///mlflow.db; sklearn log_model default serialization = skops (needs skops_trusted_types: numpy.dtype; HGB TreePredictor); mlflow.genai.register_prompt/load_prompt/set_prompt_alias; search_traces(locations=..., flush=True).
- Part 12 runs: PATH=/home/claude/venvs/mlops/bin:$PATH MLFLOW_DISABLE_AGENT_HINT=1 /home/claude/venvs/mlops/bin/python scripts/run_code.py <page>
- runner now symlinks examples/ into the work dir (code reads examples/<project>).
- churn-service features.py: categorical imputer removed (ONNX conversion needs it; categoricals are required API fields).
- MLflow screenshots: static/img/screenshots/mlflow-*.png (runs table, runs chart, compare, registered model, trace).

- STATUS 2026-11-28: Part 12 done (9 modules + examples/churn-service with 18 tests). Next: Part 13.

## Part 13 facts verified (2026-11-28)
- AGENTS.md read by: Copilot (any dir; nearest wins; CLAUDE.md/GEMINI.md root alternatives), Cursor (root + subdirs), Antigravity (AGENTS.md/GEMINI.md, .agents/rules/*.md, legacy .agent/rules), Kiro (always included; no inclusion modes).
- Copilot: .github/copilot-instructions.md; .github/instructions/NAME.instructions.md with applyTo (+ optional excludeAgent: "code-review"|"cloud-agent"); path-specific only for cloud agent + code review on github.com. Agent now called "Copilot cloud agent". Env: .github/workflows/copilot-setup-steps.yml, job MUST be copilot-setup-steps; keys steps, permissions, runs-on, services, snapshot, timeout-minutes (max 59); must be on default branch.
- Copilot billing: premium requests retired 1 Jun 2026 → GitHub AI Credits (usage-based); completions/next-edit free on paid plans. Plans (Nov 2026, third-party verified): Free, Pro $10, Pro+ $39, Max $100, Business $19/user, Enterprise $39/user; students free. Don't quote prices in guide beyond plan names.
- VS Code MCP: portable `.mcp.json` (workspace root, key mcpServers) and ~/.copilot/mcp-config.json; legacy .vscode/mcp.json (key servers, inputs) — Local harness deprecated, removal Feb 2027.
- Cursor: .cursor/rules/*.mdc (frontmatter description, globs, alwaysApply); types Always Apply / Apply to Specific Files / Apply Intelligently / Apply Manually; AGENTS.md; user + team rules (Team > Project > User). MCP: .cursor/mcp.json / ~/.cursor/mcp.json, mcpServers, type stdio required, ${env:NAME}, ${workspaceFolder}; approval per call by default. SpaceX acquired Anysphere (Cursor) — closed 14 Aug 2026; Cursor 2.0 Oct 2025 parallel agents; Composer 2 Mar 2026; Bugbot (Jul 2025).
- Antigravity: launched 18 Nov 2025 (Editor view + Agent Manager, artifacts); Antigravity 2.0 announced 19 May 2026 = standalone desktop App + CLI (agy) + SDK; original IDE continues separately; free individual plan with rate limits. .agents/ layout: rules/*.md, skills/<name>/SKILL.md, agents/, hooks.json, mcp_config.json; global ~/.gemini/GEMINI.md, ~/.gemini/config/.
- Amazon Q Developer: EoS for IDE plugins + paid subscriptions 30 Apr 2027 (announced 30 Apr 2026); new signups blocked 15 May 2026; Q in AWS console unaffected; successor Kiro (spec-driven; .kiro/specs/<feature>/requirements.md (EARS), design.md, tasks.md; bugfix.md for bugfix specs; steering .kiro/steering/ product.md tech.md structure.md with inclusion: always|fileMatch(fileMatchPattern)|manual|auto(name, description); file refs #[[file:path]]).
- METR RCT (Jul 2025): experienced OSS devs 19% slower with early-2025 AI (CI +2%..+39%), believed 20% faster; Feb 2026 update: likely faster now but selection effects obscure (-4% est., CI -15%..+9% for new recruits).
- Claude Code reads AGENTS.md when no CLAUDE.md is present since v2.1.277 (18 Sep 2026); otherwise import via @AGENTS.md in CLAUDE.md. Not on Bedrock/Vertex/Foundry initially.
- PyPI: `sklearn` = deprecated placeholder ("use scikit-learn instead"); `huggingface-cli` → 404 (Nov 2026).
- STATUS 2026-11-28: Part 13 done (5 modules; churn-service gained agent-rules.yaml + generated AGENTS.md/Copilot/Cursor/Kiro files, copilot-setup-steps.yml, .kiro spec). Runner: file= now works for any language. Next: Part 14.
- NOTE: Part 12 PDF must be regenerated (handbook-fact fixes in 12.2/12.3/12.5 + new mlflow-trace.png)
- STATUS 2026-11-28: Part 14 done (4 modules; new examples/capstone-copilot: core.py agent loop w/ approvals+authz+guardrails, api.py, 7 acceptance tests, eval/run_eval.py no-regression gate, baseline.json 0.292/0.433/0.25). Next: Part 15 appendices, then regenerate ALL PDFs.
- STATUS 2026-11-28: Part 15 appendices written (A formula sheet, B algorithm chooser w/ benchmark, C 110 interview Qs, D glossary, E errata generated by scripts/notes/build_errata.py → errata_tables.md). Next: full build + regenerate ALL PDFs + final zip.
- DONE 2026-11-28: all 16 PDFs regenerated (complete guide 1546 pages in pdf-dist/); final zip delivered.
