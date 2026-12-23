"""Run the ten retail activities, verify the report export, notes and responsive views."""

import json
import os
import zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

base = os.environ.get("STUDIO_URL", "http://127.0.0.1:3000").rstrip("/")
captures = os.getenv("CAPTURE_PATH")
live = base.startswith("https://")
proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path=os.getenv("CHROMIUM_PATH") or None,
        proxy={"server": proxy} if live and proxy else None,
    )
    page = b.new_page(
        viewport={"width": 1366, "height": 925},
        ignore_https_errors=os.getenv("ALLOW_TEST_PROXY") == "1",
    )
    page.set_default_timeout(55000 if live else 22000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "response",
        lambda r: (
            errors.append(r.url) if r.url.startswith(base) and r.status >= 400 else None
        ),
    )

    def shot(name):
        if captures:
            page.screenshot(path=str(Path(captures) / (name + ".png")))

    def width():
        assert page.evaluate("document.body.scrollWidth<=innerWidth"), page.url

    def button(label):
        return page.get_by_role("button", name=label, exact=True).first

    def goto(route):
        page.goto(base + route, wait_until="domcontentloaded")
        page.locator(".av-top").wait_for()
        page.wait_for_timeout(450)
        width()

    def lesson(id):
        goto("/lessons/retail-" + id)
        page.locator(".rt-work").wait_for()
        width()

    def passes():
        page.locator(".rt-work .rt-ok").wait_for()
        assert "×" not in page.locator('[aria-label="Check results"]').inner_text()

    def select(i, v):
        page.locator(".rt-work select").nth(i).select_option(v)

    goto("/courses/excel")
    assert page.locator('a[href^="/lessons/retail-"]').count() >= 10
    shot("retail-course")
    page.locator(".rt-feature a").first.click()
    page.locator(".rt-work").wait_for()
    shot("retail-class")
    button("Play lesson").click()
    page.wait_for_function("document.querySelector('.av-player video').currentTime>.1")
    button("Pause").click()
    page.locator(".av-switch").get_by_text("English", exact=True).click()
    page.locator('video[src*="retail-bill-en"]').wait_for()
    button("Play lesson").click()
    page.wait_for_function("document.querySelector('.av-player video').currentTime>.1")
    button("Pause").click()
    button("Next →").click()
    page.locator(".rt-focus").first.wait_for()
    button("Run & check").click()
    page.locator(".rt-work .rt-error").first.wait_for()
    page.get_by_label("Formula", exact=True).fill("=E2*F2*(1-G2)")
    button("Run & check").click()
    passes()
    page.locator(".rt-quiz .av-option").nth(1).click()
    button("Mark complete ✓").click()
    button("Save lesson").click()
    button("Handwritten notes").click()
    page.locator(".av-paper").wait_for()
    page.locator(".rt-notes textarea").fill("கணக்கு")
    button("Interview").click()
    page.locator(".rt-notes summary").first.click()
    assert page.locator(".rt-notes details p").first.is_visible()
    page.reload()
    page.locator(".rt-work .rt-ok").wait_for()
    assert button("Completed · Undo ✓").is_visible()
    page.get_by_label("Formula", exact=True).fill("=K2")
    assert button("Mark complete ✓").is_disabled()
    button("Run & check").click()
    assert "circular" in page.locator(".rt-work [role=alert]").inner_text()
    page.get_by_label("Formula", exact=True).fill("=E2*F2*(1-G2)")
    button("Run & check").click()
    passes()
    goto("/my-learning")
    assert "கணக்கு" in page.locator("main").inner_text()
    print("Playback, progress, notes, interview, editing and recalculation passed")
    for lab in [
        "audit",
        "lookup",
        "sumifs",
        "pivot",
        "clean",
        "model",
        "margin",
        "share",
        "review",
    ]:
        lesson(lab)
        if lab in ["audit", "lookup", "sumifs", "margin", "share"]:
            page.locator(".rt-tip summary").click()
            button("Load formula →").click()
            button("Run & check").click()
            passes()
        elif lab == "pivot":
            select(0, "product")
            select(1, "profit")
            page.locator(".rt-work input").nth(0).fill("P01")
            page.locator(".rt-work input").nth(1).fill("12008638")
        elif lab == "clean":
            for i, v in enumerate(["Date", "Whole", "Decimal"]):
                select(i, v)
            page.locator(".rt-trim input").check()
        elif lab == "model":
            select(0, "ProductID")
            select(1, "CustomerID")
            assert "36 orders" in page.locator(".rt-work h3").first.inner_text()
        elif lab == "review":
            select(0, "West")
            assert "78,93,351" in page.locator(".rt-figures").inner_text()
            button("Margin").click()
            assert "Accessories" in page.locator(".rt-bar").first.inner_text()
            shot("retail-report")
            select(2, "Electronics")
            select(3, "Accessories")
            page.locator(".rt-work input").fill("7893351")
        if lab in ["pivot", "clean", "model", "review"]:
            button("Check my work").click()
            passes()
        print(lab, "passed")
    assert button("Download portfolio ↓").is_disabled()
    page.locator(".rt-portfolio textarea").nth(0).fill("Review region totals")
    page.locator(".rt-portfolio textarea").nth(1).fill("மீண்டும் சரிபார்க்கவும்")
    with page.expect_download() as file:
        button("Download portfolio ↓").click()
    with zipfile.ZipFile(file.value.path()) as z:
        assert "மீண்டும் சரிபார்க்கவும்" in z.read("README.md").decode()
        assert "Electronics,87,4748550,521550" in z.read("west.csv").decode()
        assert "REMOVEFILTERS" in z.read("measures.dax").decode()
        assert len(json.loads(z.read("checks.json"))) == 10
    page.locator(".rt-quiz .av-option").nth(1).click()
    button("Mark complete ✓").click()
    page.reload()
    page.locator(".rt-work .rt-ok").wait_for()
    assert button("Completed · Undo ✓").is_visible()
    assert button("Download portfolio ↓").is_enabled()
    page.locator(".rt-portfolio textarea").nth(1).fill(" ")
    assert button("Mark complete ✓").is_disabled()
    assert button("Download portfolio ↓").is_disabled()
    page.locator(".rt-portfolio textarea").nth(1).fill("Repeat by month")
    select(0, "North")
    assert button("Download portfolio ↓").is_disabled()
    button("தமிழ்").click()
    page.wait_for_selector(".av[lang=ta]")
    assert "இந்த அறிக்கையிலிருந்து" in page.locator(".rt-quiz h3").inner_text()
    for w in (768, 360):
        page.set_viewport_size({"width": w, "height": 820})
        for chapter in ("bill", "lookup", "model", "share", "review"):
            lesson(chapter)
            if w == 360 and chapter == "review":
                shot("retail-mobile")
    assert not errors, errors
    print(
        "All ten retail activities, downloads, invalidation and mobile layouts passed"
    )
    b.close()
