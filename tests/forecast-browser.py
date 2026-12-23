"""Run against the local build or deployed site. Inspect the downloaded source as data."""

import csv
import io
import json
import os
import zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.getenv("STUDIO_URL", "http://127.0.0.1:3000").rstrip("/")
proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")
live = base.startswith("https://")

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.getenv("CHROMIUM_PATH") or None,
        proxy={"server": proxy} if live and proxy else None,
    )
    page = browser.new_page(
        viewport={"width": 1366, "height": 940},
        ignore_https_errors=os.getenv("ALLOW_TEST_PROXY") == "1",
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "response",
        lambda r: (
            errors.append(r.url) if r.url.startswith(base) and r.status >= 400 else None
        ),
    )
    page.set_default_timeout(90000 if live else 40000)

    def width():
        assert page.evaluate("document.body.scrollWidth<=innerWidth"), page.url

    def shot(name):
        if os.getenv("CAPTURE_PATH"):
            page.screenshot(path=str(Path(os.getenv("CAPTURE_PATH")) / (name + ".png")))

    def button(name):
        return page.get_by_role("button", name=name, exact=True).first

    page.goto(base + "/projects")
    page.locator('a[href="/projects/forecast"]').first.click()
    page.locator(".fc-top").wait_for()
    width()
    assert page.locator(".fc-chapter").count() == 5
    shot("forecast")
    page.locator(".fc-models button").nth(1).click()
    expect(page.get_by_test_id("policy")).to_have_text("926.41")
    button("Largest miss ↗").click()
    expect(page.locator(".fc-replay")).to_contain_text("2012-10-29")
    expect(page.locator(".fc-scores").last).to_contain_text("6,024")
    page.locator(".fc-replay select").select_option("2")
    expect(page.get_by_test_id("policy")).to_have_text("1466.92")
    page.locator(".fc-chart input").press("Home")
    button("Next day").click()
    expect(page.locator(".fc-replay strong").first).to_have_text("2012-10-04 · Ridge")
    button("Next day").click()
    expect(page.locator(".fc-replay strong").first).to_have_text("2012-10-05 · Weekly")
    page.locator(".fc-replay textarea").fill("சோதனை முடிவு")
    page.reload()
    expect(page.locator(".fc-replay textarea")).to_have_value("சோதனை முடிவு")
    page.locator(".fc-replay").scroll_into_view_if_needed()
    shot("replay")
    with page.expect_download() as z:
        button("Download project & replay").click()
    with zipfile.ZipFile(z.value.path()) as files:
        for path in Path("static/studio/forecast").glob("*"):
            if path.is_file():
                assert files.read(path.name) == path.read_bytes(), path
        assert (
            files.read("bike-days.csv")
            == Path("static/studio/bike-days.csv").read_bytes()
        )
        review = json.loads(files.read("my-review.json"))
        assert review["recommendation"] == "சோதனை முடிவு"
        rows = list(csv.DictReader(io.StringIO(files.read("replay.csv").decode())))
        assert len(rows) == 90 and rows[2]["route"] == "weekly"
        assert round(sum(int(r["error"]) for r in rows) / 90, 2) == review["servedMAE"]
    print(
        "Matched package files, day of switch, saved notes and independently recomputed policy MAE"
    )
    page.locator(".fc-models button").last.click()
    expect(page.get_by_test_id("policy")).to_have_text("931.04")
    button("தமிழ்").click()
    page.wait_for_selector(".av[lang=ta]")
    for w in (768, 360):
        page.set_viewport_size({"width": w, "height": 800})
        width()
        page.locator(".fc-chart").scroll_into_view_if_needed()
    shot("forecast-mobile")
    page.set_viewport_size({"width": 1366, "height": 925})
    button("English").click()
    page.locator(".fc-chapter").nth(3).click()
    page.locator(".av-player video").wait_for()
    button("Play lesson").click()
    page.wait_for_function("document.querySelector('.av-player video').currentTime>.1")
    button("Pause").click()
    if not live:
        button("Run code").click()
        page.wait_for_function(
            "document.querySelector('.av-output small').innerText==='Output'",
            timeout=180000,
        )
        assert "matched" in page.locator(".av-output").inner_text()
    page.locator('a[href="/projects/forecast"]').first.click()
    page.locator(".fc-top").wait_for()
    assert not errors, errors
    print(
        "Forecast video, exercise navigation and Tamil tablet and mobile layouts passed"
    )
    browser.close()
