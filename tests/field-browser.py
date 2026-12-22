"""Exercise the workshop, assignments, downloads and mobile layouts in Chromium."""

import os
import json
import zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

base = os.getenv("STUDIO_URL", "http://127.0.0.1:3000").rstrip("/")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
    page = b.new_page(viewport={"width": 1370, "height": 925})
    page.set_default_timeout(65000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "response",
        lambda r: (
            errors.append(r.url) if r.url.startswith(base) and r.status >= 400 else None
        ),
    )

    def shot(name):
        if os.getenv("CAPTURE_PATH"):
            page.screenshot(
                path=str(Path(os.environ["CAPTURE_PATH"]) / (name + ".png"))
            )

    def width():
        assert page.evaluate("document.body.scrollWidth<=innerWidth"), page.url

    def visit(path):
        page.goto(base + path)
        page.wait_for_selector(".av-top")
        page.wait_for_timeout(700)
        width()

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def run():
        click("Run checks")
        page.wait_for_function(
            "!document.querySelector('.av-check-editor .av-btn').textContent.includes('Stop')",
            timeout=270000,
        )

    visit("/workshops/sql")
    page.locator(".cm-content").wait_for()
    assert page.locator(".av-playlist button").count() == 12
    shot("sql-class")
    click("Play lesson")
    page.wait_for_function("document.querySelector('.av-player video').currentTime>.1")
    page.locator(".av-player video").evaluate("v=>v.currentTime=v.duration-.5")
    page.wait_for_function(
        "document.querySelector('.av-player video').src.includes('sql-total') && !document.querySelector('.av-player video').paused"
    )
    click("Pause")
    page.locator(".av-player .av-switch").get_by_text("English", exact=True).click()
    page.locator(".av-playlist button").nth(2).click()
    page.locator('.av-player video[src*="sql-grain-en"]').wait_for()
    page.locator(".av-bike summary").click()
    page.get_by_label("Day type").select_option("1")
    assert "27,009" in page.locator(".av-bike").inner_text()
    page.get_by_label("Month").select_option("2011-02")
    assert "33,601" in page.locator(".av-bike").inner_text()
    page.locator(".cm-content").click()
    page.keyboard.press("Control+a")
    page.keyboard.insert_text("SELECT SUM(rides) AS trips FROM rentals WHERE id <= 7")
    click("Run code")
    page.wait_for_function(
        "document.querySelector('.av-output small').textContent==='Output'",
        timeout=250000,
    )
    assert "9413" in page.locator(".av-output").inner_text()
    page.reload()
    page.locator('.av-player video[src*="sql-grain-en"]').wait_for()
    page.locator(".cm-content").wait_for()
    assert "SUM(rides) AS trips" in page.locator(".cm-content").inner_text()
    print(
        "Chapter transition, language, query, real data filters and resume passed",
        flush=True,
    )
    visit("/projects")
    assert page.locator(".av-pick").count() == 4
    shot("assignments")
    for role in ["analyst", "scientist", "ml", "ai"]:
        visit("/projects/" + role)
        page.locator(".cm-content").wait_for()
        if role == "analyst":
            shot("analyst-work")
            run()
            assert "Return records" in page.locator(".av-checks").inner_text()
        for i in range(3):
            page.locator(".cm-content").wait_for()
            click("View reference and mark as assisted")
            click("Replace my code with the reference")
            run()
            assert page.locator(".av-check-pass").count(), (
                role,
                i,
                page.locator(".av-checks").inner_text(),
            )
            print(role, i + 1, "passed", flush=True)
            click("Continue →")
        button = page.get_by_role("button", name="Download portfolio ↓", exact=True)
        assert button.is_disabled()
        for i, text in enumerate(
            ["Evidence from the test run", "Inputs and limitations", "மீண்டும் சோதனை"]
        ):
            page.locator(".av-handoff textarea").nth(i).fill(text)
        with page.expect_download() as d:
            button.click()
        path = d.value.path()
        assert d.value.suggested_filename == "arivu-" + role + ".zip"
        with zipfile.ZipFile(path) as z:
            assert "மீண்டும் சோதனை" in z.read("README.md").decode()
            assert "reference viewed" in z.read("README.md").decode()
            assert len(json.loads(z.read("checks.json"))) == 3
            assert ("bike-days.csv" in z.namelist()) == (role == "analyst")
            if os.getenv("CAPTURE_PATH"):
                d.value.save_as(
                    str(Path(os.environ["CAPTURE_PATH"]) / d.value.suggested_filename)
                )
        page.reload()
        page.locator(".cm-content").wait_for()
        assert "3 / 3" in page.locator(".av-badge-count").inner_text()
        page.locator(".cm-content").click()
        page.keyboard.press("End")
        page.keyboard.insert_text(" ")
        page.wait_for_function(
            "document.querySelector('.av-badge-count').innerText.includes('2 / 3')"
        )
    for w in [768, 360]:
        page.set_viewport_size({"width": w, "height": 820})
        for url in [
            "/projects",
            "/projects/ai",
            "/projects/analyst",
            "/workshops/sql",
            "/courses/sql",
            "/lessons/sql-lag?watch=1",
        ]:
            visit(url)
            if w == 360 and url == "/projects/analyst":
                shot("analyst-mobile")
    click("தமிழ்")
    page.wait_for_selector('.av[lang="ta"]')
    for url in ["/projects/analyst", "/workshops/sql"]:
        visit(url)
        width()
    assert not errors, errors
    b.close()
    print("All assignments, archive files, pass invalidation and layouts passed")
