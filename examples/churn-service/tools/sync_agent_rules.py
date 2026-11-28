"""Generate tool-specific AI-assistant instruction files from agent-rules.yaml.

    python tools/sync_agent_rules.py           # write the files
    python tools/sync_agent_rules.py --check   # exit 1 if any generated file is missing or out of date

Outputs (all tools also read AGENTS.md):
  AGENTS.md                                         Copilot, Cursor, Antigravity, Kiro, Claude Code, Codex…
  .github/copilot-instructions.md                   GitHub Copilot (repository-wide)
  .github/instructions/<id>.instructions.md         GitHub Copilot (path-specific, applyTo)
  .cursor/rules/<id>.mdc                            Cursor project rules
  .kiro/steering/<id>.md                            Kiro steering files
"""
from __future__ import annotations

import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
NOTE = "<!-- Generated from agent-rules.yaml by tools/sync_agent_rules.py. Do not edit by hand. -->"


def commands_md(cfg: dict) -> str:
    return "\n".join(f"- {name}: `{cmd}`" for name, cmd in cfg["commands"].items())


def render(cfg: dict) -> dict[str, str]:
    files: dict[str, str] = {}
    general = [r for r in cfg["rules"] if r["applies_to"] == "**"]
    scoped = [r for r in cfg["rules"] if r["applies_to"] != "**"]

    sections = "\n\n".join(
        f"## {r['title']}" + ("" if r["applies_to"] == "**" else f" (`{r['applies_to']}`)") + f"\n\n{r['text'].strip()}"
        for r in cfg["rules"])
    files["AGENTS.md"] = (f"{NOTE}\n# {cfg['project']}\n\n{cfg['summary']}\n\n## Commands\n\n{commands_md(cfg)}\n\n"
                          f"{sections}\n")

    body = "\n\n".join(r["text"].strip() for r in general)
    files[".github/copilot-instructions.md"] = (f"{NOTE}\n# {cfg['project']}\n\n{cfg['summary']}\n\n## Commands\n\n"
                                                f"{commands_md(cfg)}\n\n## Conventions\n\n{body}\n")
    for r in scoped:
        files[f".github/instructions/{r['id']}.instructions.md"] = (
            f'---\napplyTo: "{r["applies_to"]}"\n---\n{NOTE}\n# {r["title"]}\n\n{r["text"].strip()}\n')

    for r in cfg["rules"]:
        if r["applies_to"] == "**":
            front = f"---\ndescription: {r['title']}\nalwaysApply: true\n---"
            kiro = "---\ninclusion: always\n---"
        else:
            front = f"---\ndescription: {r['title']}\nglobs: {r['applies_to']}\nalwaysApply: false\n---"
            kiro = f'---\ninclusion: fileMatch\nfileMatchPattern: "{r["applies_to"]}"\n---'
        files[f".cursor/rules/{r['id']}.mdc"] = f"{front}\n{NOTE}\n# {r['title']}\n\n{r['text'].strip()}\n"
        files[f".kiro/steering/{r['id']}.md"] = f"{kiro}\n{NOTE}\n# {r['title']}\n\n{r['text'].strip()}\n"
    return files


def main(check: bool) -> int:
    cfg = yaml.safe_load((ROOT / "agent-rules.yaml").read_text(encoding="utf-8"))
    stale = []
    for rel, content in render(cfg).items():
        path = ROOT / rel
        current = path.read_text(encoding="utf-8") if path.exists() else None
        if current == content:
            continue
        stale.append(rel)
        if not check:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
    if check:
        if stale:
            print("Out of date — run `python tools/sync_agent_rules.py`:", *stale, sep="\n  ")
            return 1
        print("All generated files are up to date.")
    else:
        print(f"Wrote {len(stale)} file(s)." if stale else "Nothing to do: all files already up to date.")
    return 0


if __name__ == "__main__":
    sys.exit(main(check="--check" in sys.argv))
