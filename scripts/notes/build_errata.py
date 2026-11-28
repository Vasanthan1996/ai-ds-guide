"""Build the 'Notes errata' appendix table from notes_map.md (run once; output is committed)."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
lines = (ROOT / "scripts/notes/notes_map.md").read_text(encoding="utf-8").splitlines()

# page -> modules, from the "Part N: x.y ← pA, pB–pC" map lines
page_modules: dict[int, set[str]] = {}
for line in lines:
    if not line.startswith("# Part"):
        continue
    for chunk in line.split(":", 1)[1].split("·"):
        if "←" not in chunk:
            continue
        module, pages = (s.strip() for s in chunk.split("←"))
        for a, b in re.findall(r"p(\d+)(?:[–-]p(\d+))?", pages):
            for p in range(int(a), int(b or a) + 1):
                page_modules.setdefault(p, set()).add(module)

def esc(text: str) -> str:
    text = text.replace("*", "\\*").replace("|", "∣").replace("{", "(").replace("}", ")").replace("<", "&lt;").replace(">", "&gt;")
    return text.strip().rstrip(".")

TOPIC_OVERRIDES = {73: "GRU equations"}
rows = []
for line in lines:
    m = re.match(r"^p(\d+)\s+— (.+)$", line)
    if not m:
        continue
    page, rest = int(m.group(1)), m.group(2)
    parts = [s.strip() for s in rest.split(" — ")]
    topic_and_notes, correction, kind = parts, None, None
    if "⚠️" in rest:
        correction = rest.split("⚠️", 1)[1].strip()
        body = rest.split("— ⚠️", 1)[0]
        kind = "fix"
    else:
        tail = re.search(r"— \((.+)\)\s*$", rest)
        if not tail:
            continue
        correction, body, kind = tail.group(1), rest[: tail.start()], "note"
    body = body.strip().rstrip("—").strip()
    if page in TOPIC_OVERRIDES:                       # pages that start with a formula, not a topic
        rows.append((page, kind, TOPIC_OVERRIDES[page], esc(body), esc(correction),
                     ", ".join(sorted(page_modules.get(page, []))) or "—"))
        continue
    topic = re.split(r"[:;,]", body, maxsplit=1)[0].strip()
    if len(topic) > 38:
        topic = " ".join(topic.split()[:4])
    notes = body[len(topic):].lstrip(" :;,").strip() if body.startswith(topic) else body
    notes = notes or body
    modules = ", ".join(sorted(page_modules.get(page, []), key=lambda s: [int(x) for x in s.split(".")])) or "—"
    rows.append((page, kind, esc(topic), esc(notes), esc(correction), modules))

fixes = [r for r in rows if r[1] == "fix"]
notes = [r for r in rows if r[1] == "note"]

def table(rs):
    out = ["| Page | Topic | What the notes say | Correction | Covered in |", "|---|---|---|---|---|"]
    out += [f"| p{p} | {t} | {n} | {c} | {m} |" for p, _, t, n, c, m in rs]
    return "\n".join(out)

(ROOT / "scripts/notes/errata_tables.md").write_text(
    f"<!-- fixes: {len(fixes)} -->\n{table(fixes)}\n\n<!-- notes: {len(notes)} -->\n{table(notes)}\n", encoding="utf-8")
print(len(fixes), "corrections,", len(notes), "clarifications")
