"""Exercise the bilingual Python route, course navigation and live chart editor."""

import os
from playwright.sync_api import sync_playwright

base = os.getenv("STUDIO_URL", "http://127.0.0.1:3000").rstrip("/")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
    page = browser.new_page(viewport={"width": 1366, "height": 850})
    page.set_default_timeout(55000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "response",
        lambda r: (
            errors.append(r.url) if r.url.startswith(base) and r.status >= 400 else None
        ),
    )

    def capture(name):
        if os.getenv("CAPTURE_PATH"):
            page.screenshot(
                path=os.path.join(os.environ["CAPTURE_PATH"], name + ".png")
            )

    def check_width():
        assert page.evaluate("document.body.scrollWidth<=innerWidth"), page.url

    def course(count):
        page.goto(base + "/courses/" + ("python" if count == 39 else "data-tools"))
        page.locator(".av-unit-item").first.wait_for()
        page.wait_for_timeout(700)
        assert page.locator(".av-unit-item").count() == count
        assert page.locator(".av-unit").count() == (8 if count == 39 else 4)
        check_width()

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def jump(slug):
        page.locator(".av-unitnav select").select_option(slug)
        page.wait_for_url("**/lessons/" + slug + "?watch=1")
        page.wait_for_function(
            "(slug)=>document.querySelector('.av-player video')?.src.includes('/'+slug+'-')",
            arg=slug,
        )
        page.locator(".cm-content").first.wait_for()
        check_width()

    def run(expect="Example"):
        click("Run code")
        page.wait_for_function(
            "document.querySelector('.av-output small').innerText === 'Output'",
            timeout=280000,
        )
        result = page.locator(".av-output").inner_text()
        assert expect + " output matched" in result, result
        print(page.url, result.splitlines()[-1], flush=True)

    def figure():
        page.wait_for_function(
            "document.querySelector('.av-figure img')?.naturalWidth>100"
        )
        return page.locator(".av-figure img").first.get_attribute("src")

    course(19)
    course(39)
    capture("pypath")
    page.locator('.av-unit-item a[href="/lessons/numpy-arrays?watch=1"]').click()
    page.locator(".av-player video").wait_for()
    assert page.locator(".av-unitnav option").count() == 39
    click("Play lesson")
    page.wait_for_function(
        "document.querySelector('.av-player video').currentSrc.includes('ta.mp4') && document.querySelector('.av-player video').currentTime>0"
    )
    page.locator(".av-player .av-switch").get_by_text("English", exact=True).click()
    page.wait_for_function(
        "document.querySelector('.av-player video').currentSrc.includes('en.mp4') && document.querySelector('.av-player video').currentTime>0"
    )
    click("Pause")
    run()
    jump("pandas-groupby")
    run()
    for lesson in ["matplotlib-line", "seaborn-heatmap", "python-sales-project"]:
        jump(lesson)
        run()
        original = figure()
        page.locator(".av-figure").first.scroll_into_view_if_needed()
        capture(lesson)
        page.get_by_text("See solution", exact=True).first.click()
        click("Load solution")
        assert page.locator(".av-figure").count() == 0
        run("Challenge")
        assert original != figure()
        with page.expect_download() as download:
            page.locator(".av-figure a").first.click()
        assert download.value.suggested_filename == lesson + "-1.png"
        assert download.value.path().read_bytes().startswith(b"\x89PNG")
    for width in [768, 360]:
        page.set_viewport_size({"width": width, "height": 800})
        course(39)
        capture("path" + str(width))
        page.locator('.av-unit-item a[href="/lessons/seaborn-scatter?watch=1"]').click()
        page.locator(".av-player video").wait_for()
        page.wait_for_timeout(600)
        check_width()
        capture("lab" + str(width))
    assert not errors, errors
    print("Verified units, language switch, charts, downloads, mobile and tablet.")
    browser.close()
