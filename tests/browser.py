"""Run against the production build served by npm run serve on port 3000."""
import os
from playwright.sync_api import sync_playwright

base = os.getenv("STUDIO_URL", "http://127.0.0.1:3000")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
    page = browser.new_page(viewport={"width": 1366, "height": 820})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.url.startswith(base) and r.status >= 400 else None)
    page.set_default_timeout(45000)

    def visit(path):
        page.goto(base + path)
        page.wait_for_selector(".av-top")
        page.wait_for_timeout(550)
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), path
        print(path, flush=True)

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def run():
        print("Starting lab", page.url, flush=True)
        click("Run code")
        page.wait_for_function("document.querySelector('.av-output small').innerText === 'Output'", timeout=280000)
        result = page.locator(".av-output").inner_text()
        assert "matched" in result, result
        print("Output matched",flush=True)

    visit("/")
    click("Tue")
    assert "Yes!" in page.locator(".av-tea").inner_text()
    click("Dark mode")
    click("Light mode")
    visit("/lessons/variables")
    page.locator(".cm-content").first.wait_for()
    run()
    click("Watch")
    click("Next →")
    click("Play walkthrough")
    click("Pause")
    page.locator(".av-film video").evaluate("(video)=>video.play()")
    page.wait_for_function("document.querySelector('.av-film video').currentTime>0")
    click("Learn")
    page.locator(".av-tutor summary").click()
    page.get_by_label("Study question").fill("Explain line 2")
    click("Ask")
    page.locator(".av-tutor pre").wait_for()
    assert "price = 12" in page.locator(".av-tutor pre").inner_text()
    click("Save lesson")
    click("My notes")
    page.locator(".av-notes textarea").fill("tea pricing note")
    click("Learn")
    page.get_by_text("See solution", exact=True).click()
    click("Load solution")
    run()
    click("Check your understanding →")
    page.locator(".av-option").last.click()
    click("Mark complete ✓")
    visit("/my-learning")
    assert "tea pricing note" in page.locator("main").inner_text()
    assert "1/1 activities" in page.locator("main").inner_text()
    visit("/videos")
    click("Arivu explainers")
    click("Statistics")
    page.locator(".av-scroll a").nth(1).click()
    page.wait_for_url("**/videos?v=st02")
    assert "Population" in page.locator(".av-film h3").first.inner_text()
    for slug in ["sql-filter","missing","validation"]:
        visit("/lessons/"+slug)
        run()
    visit("/projects")
    page.locator("input[type=checkbox]").first.check()
    page.reload()
    page.wait_for_selector("input:checked")
    visit("/paths/analyst")
    click("Follow this path")
    visit("/my-learning")
    assert "Data Analyst" in page.locator("main").inner_text()
    visit("/visuals")
    for i in range(15):
        page.locator(".av-visuals select").select_option(str(i))
        page.locator("input[type=range]").press("End")
        assert "NaN" not in page.locator(".av-simulation").inner_text()
        click("Reset")
    click("Animate")
    click("Pause")
    page.set_viewport_size({"width": 820, "height": 1024})
    visit("/courses")
    page.set_viewport_size({"width": 360, "height": 800})
    visit("/")
    click("தமிழ்")
    page.wait_for_selector(".av[lang=ta]")
    for path in ["/courses/python","/practice","/my-learning","/videos","/lessons/variables",
                 "/lessons/validation","/projects","/interviews","/visuals","/explore"]:
        visit(path)
    assert not errors, errors
    browser.close()
    print("Browser journey passed")
