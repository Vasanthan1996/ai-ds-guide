# 🚀 AI & Data Science Mastery — Zero → Agentic AI

Colorful, interactive study notes that take a learner from **first line of Python** to **deploying multi-agent AI systems**.
Built with [Docusaurus](https://docusaurus.io) (React) — animated diagrams, interactive playgrounds, quizzes,
progress tracking, full-text search, dark mode, and a downloadable PDF for every part.

> Every code block marked with **▶ OUTPUT** was actually executed when the notes were built — the outputs,
> tables and charts are real, not typed by hand.

---

## 📚 Curriculum (15 parts · 125 modules)

| # | Part | Status |
|---|---|---|
| 0 | 🧭 Orientation & Setup | ✅ |
| 1 | 🐍 Python for AI Engineers | ✅ |
| 2 | 🗄️ SQL with Microsoft SQL Server (SSMS) | ✅ |
| 3 | 📐 Math & Statistics for ML | ✅ |
| 4 | 🧹 Data Preprocessing & Feature Engineering | ✅ |
| 5 | 🤖 Machine Learning | ✅ |
| 6 | 🧠 Deep Learning | ✅ |
| 7 | 💬 NLP for the LLM Era | ✅ |
| 8 | ✨ Generative AI, Prompting & Context Engineering | ✅ |
| 9 | 🔎 Building & Shipping LLM Applications (RAG) | ✅ |
| 10 | 🕹️ Agentic AI & Multi-Agent Systems | ✅ |
| 11 | ⚙️ No-Code AI Workflow Automation | ✅ |
| 12 | 🚀 MLOps & LLMOps | ✅ |
| 13 | 🧑‍💻 AI-Assisted Development | ✅ |
| 14 | 🏆 Projects & Capstone | ✅ |
| — | 📎 Appendices (formulas, algorithm chooser, interview bank, glossary, notes errata) | ✅ |

The live list is generated from `src/data/curriculum.js`; a module appears as "ready" automatically when its
`.mdx` file exists in `docs/`.

---

## ☁️ Deploy free on Vercel (5 minutes)

1. **Create a GitHub repository** (e.g. `ai-ds-mastery`) and push this folder:
   ```bash
   cd ai-ds-mastery
   git init -b main
   git add .
   git commit -m "AI & Data Science Mastery — Parts 0-1"
   git remote add origin https://github.com/<your-user>/ai-ds-mastery.git
   git push -u origin main
   ```
2. Go to **vercel.com → Add New… → Project → Import** your repository.
3. Vercel detects **Docusaurus** automatically (Build command `npm run build`, Output directory `build`). Click **Deploy**.
4. Open `docusaurus.config.js` and set `SITE_URL` (your Vercel URL) and `GITHUB_URL` (your repo) — commit and push;
   Vercel redeploys automatically on every push.

Node.js **20 or newer** is required (Vercel's default is fine).

---

## 💻 Run locally

```bash
npm install
npm start            # dev server with hot reload → http://localhost:3000
npm run build        # production build into ./build
npm run serve        # serve the production build
```

---

## ✍️ Adding or editing notes

```
docs/
  01-python/                 ← one folder per part (number prefix = order, removed from URLs)
    _category_.json          ← sidebar label
    index.mdx                ← part overview (<PartOverview part={1} />)
    06-numpy.mdx             ← a module
```

Every module starts with front matter that drives the animated header:

```yaml
---
title: "NumPy for Numerical Computing"
sidebar_label: "1.6 · NumPy"
hide_title: true
part: 1
module: "1.6"
level: Intermediate          # Beginner | Intermediate | Advanced
time: "120 min"
sources: [notes, pg, extra]  # notes | pg | agentic | extra
description: "One-line summary"
goals:
  - 'Explain **why NumPy is fast**'
---
```

### Components you can use in any `.mdx` file (no import needed)

| Component | Purpose |
|---|---|
| `<Flow steps={[...]} />` | animated step-by-step process diagram (play / pause / click steps) |
| `<CardGrid cards={[...]} />` | colorful concept cards |
| `<Timeline items={[...]} />` | animated vertical timeline |
| `<Terminal lines={[...]} />` | terminal that "types" commands |
| `<Quiz questions={[...]} />` | interactive self-check quiz (answers printed in PDFs) |
| `<Figure src="..." caption="..." />` | image with caption + click-to-zoom |
| `<SlicingPlayground />`, `<AliasingDemo />`, `<AxisDemo />`, `<BroadcastingDemo />`, `<JoinVisualizer />`, `<ConcurrencyTimeline />`, `<AIVenn />` | interactive teaching widgets |
| `<Tabs>` / `<TabItem>` | tabbed content (all tabs are printed in PDFs) |
| ` ```mermaid ` | flowcharts, sequence/class diagrams, git graphs, mind maps |
| `$...$`, `$$...$$` | KaTeX math |

Callouts: `:::tip`, `:::info`, `:::note`, `:::warning`, `:::danger`, and the custom
`:::usecase`, `:::analogy`, `:::interview`, `:::recap`, `:::fromnotes`, `:::mistake`, `:::syntax`, `:::lab`
(add a title with `:::tip[My title]`).

---

## ▶️ Real code outputs

Add `run` to a code fence and the runner executes it and writes the real output below it:

````md
```python title="demo.py" run
print("hello")
```
````

| Fence option | Meaning |
|---|---|
| `run` | execute (Python blocks share one namespace per page, like a notebook; `bash` blocks run in the same scratch folder) |
| `error` | the block is expected to raise — the traceback is shown in a red ERROR panel |
| `file=name.py` | don't run; save the code as a file that later blocks can import or execute |
| `caption="..."` | caption for charts produced by the block |
| `rows=N` | how many DataFrame rows to show |

```bash
pip install numpy pandas matplotlib seaborn scikit-learn fastapi httpx uvicorn python-dotenv pydantic-settings pytest openpyxl pyarrow
npm run notes:run                       # all pages
python3 scripts/run_code.py docs/01-python/06-numpy.mdx   # one page
```

Charts are saved to `static/img/generated/` and inserted automatically. Re-running is safe (idempotent).

---

## 📥 Regenerating the PDFs

```bash
npm run build
npx docusaurus serve --port 3210 --no-open &     # serve the build
npm run pdf                                       # every part with content
node scripts/make-pdfs.mjs 2                      # only Part 2
```

Requires Google Chrome/Chromium (`CHROME_PATH` env var if it is not `/usr/bin/google-chrome`), Python with
`pypdf` + `reportlab`, and optionally `qpdf` (shrinks the files). Part PDFs go to `static/pdf/` and the download
buttons on the site update from `src/data/pdfs.json`.

### The all-in-one PDF

The complete guide (every part in one file, with bookmarks) is written to `pdf-dist/ai-ds-mastery-complete.pdf`.
It is **not** committed (`pdf-dist/` is git-ignored) because it grows past GitHub's 100 MB file limit and bloats
Vercel deployments. To offer it on the site:

1. On GitHub: **Releases → Draft a new release** → attach `ai-ds-mastery-complete.pdf` → Publish.
2. Copy the asset URL (e.g. `https://github.com/<you>/<repo>/releases/download/v1.0/ai-ds-mastery-complete.pdf`).
3. Paste it into `completePdfUrl` in `docusaurus.config.js` (`customFields`) and push — the Downloads page shows
   a **Download complete guide** button.

---

© V. Vasanthan · Content built from class notes, two course syllabi and extended material.
