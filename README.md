# Arivu · AI and Data Science in Tamil and English

[Start with a first bill](https://ai-ds-guide.vercel.app/lessons/first-steps) · [Course library](https://ai-ds-guide.vercel.app/courses) · [Tamil classes](https://ai-ds-guide.vercel.app/videos) · [Teaching and release plan](TEACHING.md)

Arivu connects a 125-chapter textbook with four career paths, 90 coding labs and 10 reporting practicals in two languages, 15 visual demonstrations, four UCI portfolio projects, and a personal study dashboard. Choose a path or open a lesson without signing in. Course times include estimated practice and reading. The existing textbook is mainly English.

[Watch and code in Tamil or English](https://ai-ds-guide.vercel.app/lessons/print?watch=1) · [Interview practice](https://ai-ds-guide.vercel.app/interviews) · [Media production and privacy](STUDIO.md)

## Python and data analysis

[Follow the Python course](https://ai-ds-guide.vercel.app/courses/python) through 39 practical lessons. The first 20 build up from printing a greeting to collections, loops, functions, exceptions, classes and tests. The remaining 19 use NumPy, pandas, Matplotlib and Seaborn to investigate a tea shop’s sales. The final project asks learners to identify which product earned more and check how a new order changes the answer.

Use the unit links or the lesson selector to jump between tools. Download the combined notebook or open it in Colab. The dashboard tracks Python foundations and data tools separately. Each data lesson shares its completion state across both views.

## Excel and Power BI workshop

[Start with one receipt](https://ai-ds-guide.vercel.app/lessons/retail-bill) or [browse the ten chapters](https://ai-ds-guide.vercel.app/courses/excel). Rebuild a receipt, investigate differences, look up product categories, calculate conditional sales and summarise profit in a PivotTable. Then clean product keys, connect tables, calculate weighted margin and use DAX to keep the region when calculating category shares. Switch the class audio and the website language independently.

[Review the dashboard](https://ai-ds-guide.vercel.app/lessons/retail-review) and submit a recommendation and a limitation. The portfolio ZIP includes a regional CSV, calculations from passed tasks, practice results, assistance flags and your written handover. Have a reviewer check the reasoning. The workbook contains simulated sales for practice.

The classroom implements a limited set of formulas, transformations, relationships and filter contexts. Use the [original workbook](https://ai-ds-guide.vercel.app/downloads/data/retail_sales.xlsx) and each lesson’s desktop steps to build and refresh your own Excel and Power BI files. The site cannot open or export a PBIX file. Two Python exercises provide additional cross-checks.

## Forecasting and deployment lab

[Run the bike rental study](https://ai-ds-guide.vercel.app/projects/forecast). Five original classes link time-ordered features, Ridge regression, ReLU, backpropagation and rollback. Use the [standalone notebook](static/studio/notebooks/rides-release.ipynb) to reproduce a one-day forecast with 544 training targets, 90 validation dates and 90 later test dates. The first seven days provide initial history. The notebook embeds the attributed CSV. The service and the notebook use the same training code.

Choose a model on validation, then inspect individual dates, replay a change in routing and export the project. The ZIP includes the training and inference source, data, model parameters, evaluation and tests. Export after selecting a model to include your replay CSV and private decision notes. Review them before sharing. Follow the [local service guide](static/studio/forecast/README.md) for setup and rollback. This is a historical experiment served on loopback. No model is published online.

## SQL and independent practice

[Watch the SQL class](https://ai-ds-guide.vercel.app/workshops/sql) in Tamil or English. Twelve connected chapters move from four rows of tea sales to daily rental records, joins, quality checks, SQL windows and a forecast backtest. Use the month and day-type selectors to inspect the data. They leave the SQL query unchanged. Playback, drafts and assignment results stay in the current browser.

[Choose a team assignment](https://ai-ds-guide.vercel.app/projects) from four roles. Each role has three tasks, practice cases and three written decisions. A passing task is cleared when its code changes. The export records reference use. The checks are visible to the learner and are intended for practice. Written explanations require human review.

After exporting, unzip the folder, inspect the source and follow its README. Run `python check.py` before serving the report with `python serve_report.py`. The report only listens on localhost. The release drill tests a failing change and a rollback. The browser does not deploy a model or publish any files.

The rental extract uses [Bike Sharing by Hadi Fanaee-T](https://doi.org/10.24432/C5W894), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Six selected and renamed fields from day.csv cover 2011 and 2012. Targets, supervisor reviews, corrupted test rows and support policies are teaching fixtures. Rebuild the CSV using `python scripts/studio/bike-data.py /path/to/bikes.zip` with the original archive and regenerate the SQL notebook with `node scripts/studio/sql-book.mjs`.

## Setup and deployment

Use Node 24 with npm and run from the repository root.

```bash
npm ci
npm start
```

Start and build prepare the separate locked runtime under `scripts/studio`. This downloads npm dependencies and caches Pyodide packages from jsDelivr with checksums from the Pyodide lockfile and a checksum-pinned Seaborn wheel from PyPI. On a cache miss after retries, the browser can request the pinned CDN version. Keep build-time network access available. The editor, Python runtime and DuckDB are lazy-loaded. Advanced ML examples can use tens of megabytes. The SQL labs use DuckDB with sales, rentals, reviews and targets tables. The textbook also covers SQL Server. Use the matching engine for dialect-specific syntax.

```bash
npm run build
node tests/studio.mjs
npm run serve -- --host 127.0.0.1 --port 3000 --no-open
```

Deploy the root project as a Docusaurus static site. On Vercel use the main branch, Node 24, install command `npm ci`, build command `npm run build`, and output directory `build`. Serve at the domain root with extensionless HTML routes, WebAssembly MIME support and byte-range video responses. For forks, update the canonical site and repository in `docusaurus.config.js`, `Shell.jsx`, and the Colab prefix in `study.mjs`. No server key is required.

## Testing and content updates

In another terminal with the local production server running, use a Python environment with the following packages.

```bash
python -m pip install numpy pandas scikit-learn matplotlib seaborn openpyxl duckdb playwright reportlab python-docx
python -m playwright install chromium
python tests/lessons.py
python tests/sql.py
node tests/field.mjs
node tests/retail.mjs
python tests/retail-browser.py
python tests/forecast-browser.py
python -B static/studio/forecast/verify.py
# When the forecasting code changes, rebuild outputs in this order
python -B static/studio/forecast/train.py
python scripts/studio/forecast-book.py
python -B static/studio/forecast/verify.py
python tests/field-browser.py
python tests/browser.py
python tests/py-path.py
python tests/interview.py
# Requires FFmpeg and ffprobe
python tests/films.py
```

The browser test accepts `STUDIO_URL` and `CHROMIUM_PATH`. It uses a new temporary browser profile. The curriculum test checks route output, lesson coverage, required prerequisites, all chapter completion controls, media assets, timestamp order and notebook inputs.

- Edit `src/studio/courses.mjs`, `lessons.mjs` and `ta.mjs` together. Run `node scripts/studio/notebooks.mjs` to refresh the 25 Python course notebooks. The SQL exercises export .sql files directly and have their own DuckDB notebook.
- Edit `scripts/studio/projects.py` and run `python scripts/studio/projects.py` for the three project notebooks. Each downloads its credited public archive from UCI. Run all cells in a clean session to reproduce the reported checks.
- The Docusaurus route plugin lives in `scripts/routes.cjs`. Rebuild after adding slugs. The studio UI lives in `src/studio`. Build-generated media manifests, captions, fonts and runtime assets are ignored by Git.
- The Tamil video directory uses attributed YouTube chapter links in `talks.mjs`. It is separate from 100 local English-narrated explainers. The local recording picker uses a browser object URL and does not upload a file. Watch opens an original animated class with Tamil and English narration, captions, a chapter transcript and a practice area. Each of the 100 labs includes a handwriting-style revision sheet and freehand drawing pad.
- Progress and notes stay in this browser. Clearing site data removes them. Save text notes, notebooks or PDFs for offline reading. Challenges compare printed results. Certificates are personal records. Study questions use lesson lookup, with optional English AI hints only when the browser reports an on-device model already available. Verify generated hints against the lesson.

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
