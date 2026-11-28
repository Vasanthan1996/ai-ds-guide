#!/usr/bin/env python3
"""
Merge page PDFs into a part PDF (cover + pages), add bookmarks and stamp a footer
with continuous page numbers.  Prints the final page count.

    merge_pdfs.py OUT.pdf "Part 1 - Python" cover.pdf '[{"title": "...", "file": "..."}]'
    merge_pdfs.py OUT.pdf --concat '[{"title": "Part 0 ...", "file": "part-00.pdf"}, ...]'
"""
import io
import json
import sys

from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

AUTHOR = "V. Vasanthan"
SITE = "AI & Data Science Mastery"


def footer_overlay(n_pages: int, label: str, skip_first: bool) -> PdfReader:
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    w, _ = A4
    for i in range(n_pages):
        if not (skip_first and i == 0):
            c.setFont("Helvetica", 7.5)
            c.setFillColorRGB(0.42, 0.45, 0.5)
            c.drawString(34, 18, f"{SITE}  ·  {label}")
            c.drawRightString(w - 34, 18, f"page {i + 1} / {n_pages}")
            c.setStrokeColorRGB(0.85, 0.87, 0.9)
            c.setLineWidth(0.5)
            c.line(34, 28, w - 34, 28)
        c.showPage()
    c.save()
    buf.seek(0)
    return PdfReader(buf)


def build_part(out: str, label: str, cover: str, pages: list[dict]) -> int:
    writer = PdfWriter()
    writer.append(PdfReader(cover))
    writer.add_outline_item("Cover", 0)
    for item in pages:
        start = len(writer.pages)
        writer.append(PdfReader(item["file"]))
        writer.add_outline_item(item["title"], start)
    overlay = footer_overlay(len(writer.pages), label, skip_first=True)
    for i, page in enumerate(writer.pages):
        if i > 0:
            page.merge_page(overlay.pages[i])
    writer.add_metadata({"/Title": f"{SITE} — {label}", "/Author": AUTHOR})
    with open(out, "wb") as f:
        writer.write(f)
    return len(writer.pages)


def concat(out: str, items: list[dict]) -> int:
    writer = PdfWriter()
    for item in items:
        start = len(writer.pages)
        reader = PdfReader(item["file"])
        writer.append(reader, import_outline=False)
        parent = writer.add_outline_item(item["title"], start)
        # re-create the part's own bookmarks under the part entry
        for entry in reader.outline:
            if isinstance(entry, list):
                continue
            try:
                writer.add_outline_item(entry.title, start + reader.get_destination_page_number(entry), parent=parent)
            except Exception:  # noqa: BLE001
                pass
    writer.add_metadata({"/Title": f"{SITE} — Complete Study Guide", "/Author": AUTHOR})
    with open(out, "wb") as f:
        writer.write(f)
    return len(writer.pages)


if __name__ == "__main__":
    out = sys.argv[1]
    if sys.argv[2] == "--concat":
        print(concat(out, json.loads(sys.argv[3])))
    else:
        print(build_part(out, sys.argv[2], sys.argv[3], json.loads(sys.argv[4])))
