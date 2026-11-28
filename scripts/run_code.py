#!/usr/bin/env python3
"""
Execute code blocks in the MDX notes and insert their REAL output.

Mark a block to execute by adding `run` to its fence meta:

    ```python title="hello.py" run
    print("hi")
    ```

Supported fence options (python):
    run              execute in a notebook-like namespace shared by the whole page
    error            the block is EXPECTED to raise; the traceback is shown as an ERROR panel
    file=NAME        don't execute — save the code as NAME in the page's scratch folder
    caption="..."    caption for charts produced by the block
    rows=N           max DataFrame rows to display (default 10)
    nodisplay        don't auto-display the value of the last expression

Supported fence options (bash):
    run              execute with bash in the page's scratch folder (after earlier blocks)

Output is written right after the block between
    {/* output:start */} ... {/* output:end */}
markers, so re-running the script is idempotent.

Usage:
    python3 scripts/run_code.py                 # all docs
    python3 scripts/run_code.py docs/01-python  # one folder / file
"""
from __future__ import annotations

import ast
import io
import json
import math
import os
import random
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import traceback
import types
import warnings
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")       # hide TensorFlow C++ info logs
os.environ.setdefault("KERAS_BACKEND", "tensorflow")
DOCS = ROOT / "docs"
IMG_DIR = ROOT / "static" / "img" / "generated"
START = "{/* output:start */}"
END = "{/* output:end */}"
MAX_LINES = 80

os.environ.setdefault("MPLBACKEND", "Agg")
os.environ.setdefault("PYTHONHASHSEED", "0")
os.environ.setdefault("COLUMNS", "120")

FENCE_RE = re.compile(r"^(\s*)```(\w+)(.*)$")


def parse_meta(meta: str) -> dict:
    """Parse fence meta like: title="a b" run caption='x' rows=5"""
    opts = {}
    try:
        tokens = shlex.split(meta)
    except ValueError:
        tokens = meta.split()
    for tok in tokens:
        if "=" in tok:
            k, v = tok.split("=", 1)
            opts[k.strip()] = v.strip()
        else:
            opts[tok.strip()] = True
    return opts


class Proxy(io.TextIOBase):
    """stdout/stderr proxy that always writes into the *current* capture buffer."""

    def __init__(self):
        self.buf = io.StringIO()

    def write(self, s):
        return self.buf.write(s)

    def flush(self):
        pass

    def isatty(self):
        return False

    def fileno(self):
        # subprocesses (e.g. MCP stdio servers) need a real descriptor for their stderr: send it to the
        # runner's own stderr, uncaptured, so server logs never leak into a page's output
        return sys.__stderr__.fileno()


def fmt_cell(v, decimals=None):
    import numpy as np
    import pandas as pd

    if v is None:
        return "None"
    if v is pd.NaT:
        return "NaT"
    if isinstance(v, float) or isinstance(v, np.floating):
        if math.isnan(v):
            return "NaN"
        if decimals is not None:
            return f"{v:,.{decimals}f}" if abs(v) >= 1e6 else f"{v:.{decimals}f}"
        return f"{v:g}"
    if isinstance(v, pd.Timestamp):
        if v.hour == v.minute == v.second == 0 and v.microsecond == 0:
            return v.strftime("%Y-%m-%d")
        return str(v)
    try:
        if v is pd.NA:
            return "<NA>"
    except Exception:
        pass
    return str(v)


def float_decimals(series):
    import numpy as np

    vals = [x for x in series if isinstance(x, (float, np.floating)) and not math.isnan(x)]
    if not vals:
        return None
    best = 0
    for x in vals:
        s = f"{x:.4f}".rstrip("0")
        d = len(s.split(".")[1]) if "." in s else 0
        best = max(best, d)
    return best


def label(x):
    if isinstance(x, tuple):
        return " / ".join(str(i) for i in x if str(i) != "")
    return str(x)


def frame_payload(obj, max_rows=10):
    import pandas as pd

    kind = "DataFrame"
    if isinstance(obj, pd.Series):
        kind = "Series"
        name = obj.name if obj.name is not None else ""
        obj = obj.to_frame(name=name if name != "" else 0)
        if name == "":
            obj.columns = [""]
    shape = list(obj.shape)
    truncated = len(obj) > max_rows
    view = obj.head(max_rows)
    cols = [label(c) for c in view.columns]
    decs = [float_decimals(view.iloc[:, j]) for j in range(view.shape[1])]
    rows = []
    for i in range(len(view)):
        rows.append([fmt_cell(view.iat[i, j], decs[j]) for j in range(view.shape[1])])
    index = [label(x) if not isinstance(x, pd.Timestamp) else fmt_cell(x) for x in view.index]
    names = [n for n in (view.index.names or []) if n is not None]
    return {
        "kind": kind,
        "columns": cols,
        "index": index,
        "indexName": " / ".join(map(str, names)),
        "rows": rows,
        "shape": shape if kind == "DataFrame" else [shape[0], 1],
        "truncated": truncated,
    }


def clean_text(text: str) -> str:
    text = text.replace("\r\n", "\n").rstrip()
    text = text.replace("```", "ʼʼʼ")
    lines = text.split("\n")
    # strip leading blank lines
    while lines and not lines[0].strip():
        lines.pop(0)
    if len(lines) > MAX_LINES:
        lines = lines[:MAX_LINES] + [f"... ({len(lines) - MAX_LINES} more lines truncated)"]
    return "\n".join(lines)


class PageRunner:
    def __init__(self, path: Path):
        self.path = path
        rel = path.relative_to(DOCS).with_suffix("")
        self.slug = re.sub(r"[^a-zA-Z0-9]+", "-", str(rel)).strip("-").lower()
        self.img_dir = IMG_DIR / self.slug
        self.work = Path(tempfile.mkdtemp(prefix="notes-"))
        data_dir = ROOT / "static" / "data"            # sample datasets: code reads them as "data/<name>.csv"
        if data_dir.is_dir():
            (self.work / "data").symlink_to(data_dir.resolve(), target_is_directory=True)
        examples_dir = ROOT / "examples"               # example projects: code reads them as "examples/<project>"
        if examples_dir.is_dir():
            (self.work / "examples").symlink_to(examples_dir.resolve(), target_is_directory=True)
        # A real module object acts as __main__ while a page runs, so functions/classes defined in
        # cells can be pickled (joblib.dump, n_jobs=-1) exactly as in a notebook.
        self.main_module = types.ModuleType("__main__")
        self.main_module.__file__ = str(self.work / "main.py")
        self.ns = self.main_module.__dict__
        self.proxy = Proxy()
        self.fig_count = 0
        self.blocks = 0
        self.duck = None          # per-page RetailDB session for ```sql run``` blocks

    # ------------------------------------------------------------------ python
    def run_python(self, code: str, opts: dict):
        import matplotlib

        matplotlib.use("Agg")
        import matplotlib.pyplot as plt

        out_parts = []  # list of ("text"|"error"|"df"|"fig", payload)
        self.proxy.buf = io.StringIO()
        old_out, old_err, old_cwd = sys.stdout, sys.stderr, os.getcwd()
        sys.stdout = sys.stderr = self.proxy
        os.chdir(self.work)
        # the cell also exists on disk as main.py (tracebacks / tools that inspect __file__)
        (self.work / "main.py").write_text(code + "\n", encoding="utf-8")
        display_value = None
        error_text = None
        try:
            tree = ast.parse(code, filename="main.py")
            last_expr = None
            if (
                tree.body
                and isinstance(tree.body[-1], ast.Expr)
                and not opts.get("nodisplay")
                and not code.rstrip().endswith(";")
            ):
                last_expr = ast.Expression(tree.body.pop().value)
            if ("keras" in code or "tensorflow" in code) and not getattr(self, "_keras_shim", False):
                try:  # sandbox has no internet: trust files pre-filled by scripts/data/fetch_dl_cache.py
                    if "torchvision" in self.path.read_text(encoding="utf-8"):
                        # torchvision must load before TensorFlow, or LLVM aborts ("option registered more than once")
                        import torch  # noqa: F401
                        import torchvision  # noqa: F401
                    from keras.src.utils import file_utils as _fu
                    _fu.validate_file = lambda *a, **k: True
                    import absl.logging
                    absl.logging.set_verbosity(absl.logging.ERROR)
                except Exception:  # noqa: BLE001
                    pass
                self._keras_shim = True
            real_main = sys.modules["__main__"]
            sys.modules["__main__"] = self.main_module
            try:
                exec(compile(tree, "main.py", "exec"), self.ns)
                if last_expr is not None:
                    display_value = eval(compile(last_expr, "main.py", "eval"), self.ns)
            finally:
                sys.modules["__main__"] = real_main
        except Exception as exc:  # noqa: BLE001
            if not opts.get("error"):
                sys.stdout, sys.stderr = old_out, old_err
                os.chdir(old_cwd)
                print(f"\n❌ {self.path.relative_to(ROOT)} — block #{self.blocks} raised unexpectedly:\n")
                print(code)
                traceback.print_exc()
                raise SystemExit(1)
            tb = exc.__traceback__
            line = None
            while tb is not None:
                if tb.tb_frame.f_code.co_filename == "main.py":
                    line = tb.tb_lineno
                tb = tb.tb_next
            loc = f'  File "main.py", line {line}, in <module>\n' if line else ""
            error_text = "Traceback (most recent call last):\n" + loc + "".join(
                traceback.format_exception_only(type(exc), exc)
            )
        finally:
            sys.stdout, sys.stderr = old_out, old_err
            os.chdir(old_cwd)
        if opts.get("error") and error_text is None:
            print(f"⚠️  {self.path.name} block #{self.blocks} was marked `error` but did not raise")

        text = self.proxy.buf.getvalue()
        df_payload = None
        if display_value is not None:
            mod = type(display_value).__module__ or ""
            try:
                import pandas as pd

                is_frame = isinstance(display_value, (pd.DataFrame, pd.Series))
            except ImportError:
                is_frame = False
            if is_frame:
                df_payload = frame_payload(display_value, int(opts.get("rows", 10)))
            elif not mod.startswith("matplotlib") and not mod.startswith("seaborn"):
                text = (text + ("\n" if text and not text.endswith("\n") else "") + repr(display_value))
        if text.strip():
            out_parts.append(("text", clean_text(text)))
        if error_text:
            out_parts.append(("error", clean_text(error_text)))
        if df_payload:
            out_parts.append(("df", df_payload))
        for num in plt.get_fignums():
            fig = plt.figure(num)
            self.fig_count += 1
            self.img_dir.mkdir(parents=True, exist_ok=True)
            name = f"fig-{self.fig_count:02d}.png"
            fig.savefig(self.img_dir / name, dpi=130, bbox_inches="tight", facecolor="white")
            out_parts.append(("fig", f"/img/generated/{self.slug}/{name}"))
        plt.close("all")
        return out_parts

    # -------------------------------------------------------------------- bash
    def run_bash(self, code: str, opts: dict):
        env = dict(os.environ)
        env["PYTHONPATH"] = str(self.work)
        env["COLUMNS"] = "96"                       # keep CLI output (pytest, argparse) narrow
        proc = subprocess.run(
            ["bash", "-c", code],
            cwd=self.work,
            capture_output=True,
            text=True,
            env=env,
            timeout=300,
        )
        text = (proc.stdout or "") + (proc.stderr or "")
        if proc.returncode != 0 and not opts.get("error"):
            print(f"\n⚠️  {self.path.name}: bash block exited {proc.returncode}:\n{code}\n{text}")
        parts = []
        if text.strip():
            parts.append(("text", clean_text(text)))
        return parts

    # --------------------------------------------------------------------- sql
    def _sql_value(self, v):
        import datetime as dt
        from decimal import Decimal

        if v is None:
            return "NULL"
        if isinstance(v, bool):
            return "1" if v else "0"
        if isinstance(v, Decimal):
            return str(v)
        if isinstance(v, float):
            return f"{v:.15g}"
        if isinstance(v, dt.datetime):
            if v.hour == v.minute == v.second == v.microsecond == 0:
                return v.date().isoformat()
            return v.strftime("%Y-%m-%d %H:%M:%S.") + f"{v.microsecond // 1000:03d}"
        if isinstance(v, dt.date):
            return v.isoformat()
        return str(v)

    def run_sql(self, code: str, opts: dict):
        """Execute T-SQL against the RetailDB mirror: T-SQL → (sqlglot) → DuckDB."""
        import duckdb
        import sqlglot
        from sqlglot import exp

        if self.duck is None:
            sys.path.insert(0, str(ROOT / "scripts" / "sql"))
            from retaildb import duckdb_setup

            self.duck = duckdb.connect()
            self.duck.execute("SET default_collation = 'nocase'")   # SQL Server default collation is case-insensitive
            self.duck.execute("CREATE SCHEMA dbo; SET schema = 'dbo';")   # so both Customers and dbo.Customers work
            self.duck.execute(duckdb_setup())
        variables, kept = {}, []
        for ln in code.split("\n"):
            s = ln.strip()
            if re.fullmatch(r"GO", s, re.I) or re.fullmatch(r"USE\s+\w+\s*;?", s, re.I):
                continue
            m = re.match(r"DECLARE\s+@(\w+)\s+\w+(?:\([^)]*\))?\s*=\s*(.+?);\s*(--.*)?$", s, re.I)
            m = m or re.match(r"SET\s+@(\w+)\s*=\s*(.+?);\s*(--.*)?$", s, re.I)
            if m:
                variables[m.group(1)] = m.group(2)
                continue
            kept.append(ln)
        sql = "\n".join(kept)
        for name, value in variables.items():
            sql = re.sub(r"@" + name + r"\b", value, sql)
        sets, messages = [], []
        for st in sqlglot.parse(sql, read="tsql"):
            if st is None or isinstance(st, exp.Semicolon):     # comment-only "statements"
                continue
            for d in list(st.find_all(exp.Div)):        # T-SQL: int / int is INTEGER division
                if all(isinstance(x, exp.Literal) and x.is_int for x in (d.this, d.expression)):
                    d.replace(exp.IntDiv(this=d.this.copy(), expression=d.expression.copy()))
            duck_sql = st.sql(dialect="duckdb")
            lead = r"^(\s*(?:/\*.*?\*/\s*)*)"        # leading comments before WITH
            if re.match(lead + r"WITH\s", duck_sql, re.I | re.S) and not re.match(lead + r"WITH\s+RECURSIVE", duck_sql, re.I | re.S):
                duck_sql = re.sub(lead + r"WITH\s", r"\1WITH RECURSIVE ", duck_sql, count=1, flags=re.I | re.S)
            try:
                cur = self.duck.execute(duck_sql)
            except Exception as e:  # noqa: BLE001
                print(f"\n❌ {self.path.relative_to(ROOT)} — SQL failed:\n{st.sql(dialect='tsql')}\n→ {duck_sql}\n{e}")
                raise SystemExit(1)
            is_query = isinstance(st, exp.Query) and not st.args.get("into")
            if is_query and cur.description:
                rows = cur.fetchall()
                names = [d[0] for d in cur.description]
                first = st
                while isinstance(first, exp.SetOperation):
                    first = first.this
                projections = getattr(first, "expressions", [])
                if projections and not any(isinstance(p, exp.Star) or (isinstance(p, exp.Column) and isinstance(p.this, exp.Star)) for p in projections) and len(projections) == len(names):
                    names = [
                        p.alias if isinstance(p, exp.Alias) else p.name if isinstance(p, exp.Column) else "(No column name)"
                        for p in projections
                    ]
                max_rows = int(opts.get("rows", 25))
                sets.append({
                    "columns": names,
                    "rows": [[self._sql_value(v) for v in r] for r in rows[:max_rows]],
                    "total": len(rows),
                })
                messages.append(f"({len(rows)} row{'s' if len(rows) != 1 else ''} affected)")
            else:
                try:
                    res = cur.fetchall()
                except Exception:  # noqa: BLE001
                    res = None
                if isinstance(st, (exp.Insert, exp.Update, exp.Delete, exp.Merge)) or (isinstance(st, exp.Select) and st.args.get("into")):
                    n = res[0][0] if res else 0
                    messages.append(f"({n} row{'s' if n != 1 else ''} affected)")
        if not messages:                       # SSMS prints this only when nothing else was reported
            messages.append("Commands completed successfully.")
        return [("sql", {"sets": sets, "messages": messages})]

    # ------------------------------------------------------------------ render
    def render(self, parts, indent: str, opts: dict) -> list[str]:
        if not parts:
            return []
        out = [indent + START]
        for kind, payload in parts:
            if kind == "text":
                out.append(indent + "```output")
                out.extend(indent + ln if ln else ln for ln in payload.split("\n"))
                out.append(indent + "```")
            elif kind == "error":
                out.append(indent + "```error")
                out.extend(indent + ln if ln else ln for ln in payload.split("\n"))
                out.append(indent + "```")
            elif kind == "df":
                out.append(indent + "<DataFrame data={" + json.dumps(payload, ensure_ascii=False) + "} />")
            elif kind == "sql":
                out.append(indent + "<SqlResult data={" + json.dumps(payload, ensure_ascii=False) + "} />")
            elif kind == "fig":
                cap = opts.get("caption", "")
                cap_attr = f" caption={json.dumps(cap, ensure_ascii=False)}" if cap else ""
                out.append(indent + f'<Figure src="{payload}"{cap_attr} />')
        out.append(indent + END)
        return out

    def process(self) -> bool:
        random.seed(42)
        try:
            import numpy as np
            import pandas as pd

            np.random.seed(42)
            pd.set_option("display.width", 100)
            pd.set_option("display.max_columns", 12)
        except ImportError:
            pass
        if self.img_dir.exists():
            shutil.rmtree(self.img_dir)
        sys.path.insert(0, str(self.work))          # files saved with file=NAME are importable
        lines = self.path.read_text(encoding="utf-8").split("\n")
        result = []
        i = 0
        changed = False
        while i < len(lines):
            line = lines[i]
            m = FENCE_RE.match(line)
            if not m:
                result.append(line)
                i += 1
                continue
            indent, lang, meta = m.group(1), m.group(2), m.group(3)
            # find end of fence
            j = i + 1
            while j < len(lines) and lines[j].strip() != "```":
                j += 1
            block = lines[i : j + 1]
            result.extend(block)
            i = j + 1
            opts = parse_meta(meta)
            # drop an existing output region right after the block
            k = i
            while k < len(lines) and lines[k].strip() == "":
                k += 1
            if k < len(lines) and lines[k].strip() == START:
                e = k
                while e < len(lines) and lines[e].strip() != END:
                    e += 1
                i = e + 1
                changed = True
            code_lines = [ln[len(indent):] if ln.startswith(indent) else ln for ln in block[1:-1]]
            code = "\n".join(code_lines)
            if "file" in opts:                         # any language: write the block into the scratch folder
                (self.work / opts["file"]).parent.mkdir(parents=True, exist_ok=True)
                (self.work / opts["file"]).write_text(code + "\n", encoding="utf-8")
                continue
            if lang not in ("python", "bash", "sql"):
                continue
            if not opts.get("run"):
                continue
            self.blocks += 1
            if lang == "python":
                parts = self.run_python(code, opts)
            elif lang == "sql":
                parts = self.run_sql(code, opts)
            else:
                parts = self.run_bash(code, opts)
            rendered = self.render(parts, indent, opts)
            if rendered:
                result.extend(rendered)
                changed = True
        new_text = "\n".join(result)
        if new_text != "\n".join(lines):
            self.path.write_text(new_text, encoding="utf-8")
        # forget modules imported from this page's scratch folder (avoid leaking into other pages)
        for name, mod in list(sys.modules.items()):
            f = getattr(mod, "__file__", None) or ""
            if f.startswith(str(self.work)):
                del sys.modules[name]
        if str(self.work) in sys.path:
            sys.path.remove(str(self.work))
        shutil.rmtree(self.work, ignore_errors=True)
        return changed


def main(argv):
    warnings.filterwarnings("ignore")
    targets = [Path(a).resolve() for a in argv] or [DOCS]
    files = []
    for t in targets:
        files.extend(sorted(t.rglob("*.mdx")) if t.is_dir() else [t])
    total = 0
    for f in files:
        runner = PageRunner(f)
        runner.process()
        if runner.blocks:
            print(f"✅ {f.relative_to(ROOT)} — {runner.blocks} blocks executed, {runner.fig_count} figures")
        total += runner.blocks
    print(f"\nDone: {total} code blocks executed across {len(files)} files.")


if __name__ == "__main__":
    main(sys.argv[1:])
