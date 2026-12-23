"""Practice a complete session with generated fixtures and simulated media in Chromium."""

import io
import os
from playwright.sync_api import sync_playwright, expect
from reportlab.pdfgen import canvas
from docx import Document

base = os.getenv("STUDIO_URL", "http://127.0.0.1:3000")
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path=os.getenv("CHROMIUM_PATH") or None,
        args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    )
    page = b.new_page(viewport={"width": 1366, "height": 875})
    page.set_default_timeout(60000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: (
            errors.append(r.url)
            if r.method == "POST" or "salesboard" in r.url
            else None
        ),
    )
    page.on(
        "response",
        lambda r: (
            errors.append(str(r.status) + " " + r.url)
            if r.url.startswith(base) and r.status >= 400
            else None
        ),
    )
    page.add_init_script("""window.SpeechRecognition=class {
        start(){this.onresult({resultIndex:0,results:[{0:{transcript:'We built a salesboard with SQL and Excel'},isFinal:true}]})}
        stop(){this.onend()}
        abort(){}
    }""")

    def visit(path):
        page.goto(base + path)
        page.wait_for_selector(".av-top")
        page.wait_for_timeout(500)
        print(path, flush=True)
        assert page.evaluate("document.body.scrollWidth <= innerWidth")

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def shot(name):
        if os.getenv("TEST_PREVIEWS"):
            page.screenshot(path=os.getenv("TEST_PREVIEWS") + "/" + name + ".png")

    visit("/lessons/print?watch=1")
    video = page.locator(".av-player video")
    video.wait_for()
    click("Play lesson")
    page.wait_for_function("document.querySelector('.av-player video').currentTime>.2")
    click("Pause")
    assert video.evaluate(
        "v=>v.currentSrc.endsWith('print-ta.mp4') && v.textTracks.length===2"
    )
    for i in range(4):
        click("Next →")
    page.locator(".av-line-cue").wait_for()
    shot("film1")
    click("English")
    page.wait_for_function("document.querySelector('.av-player video').currentTime>15")
    expect(page.locator(".av-spoken")).to_contain_text("Read it together")
    video.evaluate("v=>v.textTracks[0].mode='showing'")
    page.wait_for_function(
        "document.querySelector('.av-player video').textTracks[0].cues?.length>0"
    )
    click("Notes")
    pad = page.locator(".av-pad canvas")
    pad.scroll_into_view_if_needed()
    box = pad.bounding_box()
    page.mouse.move(box["x"] + 8, box["y"] + 15)
    page.mouse.down()
    page.mouse.move(box["x"] + 86, box["y"] + 57, steps=7)
    page.mouse.up()
    expect(page.locator(".av-pad small")).to_have_text("Saved in this browser.")
    page.reload()
    page.wait_for_timeout(600)
    click("Notes")
    assert page.evaluate(
        "JSON.parse(localStorage.getItem('arivu-ink-print')).length===1"
    )
    click("Undo")
    assert page.evaluate(
        "JSON.parse(localStorage.getItem('arivu-ink-print')).length===0"
    )
    page.evaluate("scrollTo(0,180)")
    shot("paper1")
    visit("/interviews")
    shot("coach1")
    for ext in ["txt", "docx", "pdf"]:
        sentence = "I built a salesboard with SQL and Excel in " + ext
        out = io.BytesIO()
        if ext == "pdf":
            doc = canvas.Canvas(out)
            doc.drawString(40, 400, sentence)
            doc.save()
        elif ext == "docx":
            doc = Document()
            doc.add_paragraph(sentence)
            doc.save(out)
        else:
            out.write(sentence.encode())
        page.locator("input[type=file]").set_input_files(
            {
                "name": "practice." + ext,
                "mimeType": "application/octet-stream",
                "buffer": out.getvalue(),
            }
        )
        expect(page.locator("input[type=text]")).to_have_value(sentence, timeout=60000)
        print(ext, "imported", flush=True)
    click("Start interview →")
    expect(page.locator(".av-columns h3")).to_contain_text("salesboard")
    click("Read question aloud")
    page.wait_for_function("document.querySelector('.av-interview audio').currentTime>.1")
    click("Stop reading")
    click("Turn camera on")
    page.wait_for_function(
        "document.querySelector('.av-camera [role=status]')?.textContent.length>0"
    )
    page.evaluate(
        "window.track=document.querySelector('.av-camera video').srcObject.getTracks()[0]"
    )
    click("Use microphone")
    click("Stop listening")
    click("Submit answer →")
    expect(page.locator(".av-columns h3")).to_contain_text("your own responsibility")
    for i in range(4):
        if i == 1:
            expect(page.locator(".av-columns h3")).to_contain_text("join")
        page.get_by_label("Your answer").fill(
            "I checked the SQL join count for 300 salesboard entries."
        )
        click("Submit answer →")
    expect(page.locator(".av-report section")).to_have_count(5)
    assert page.evaluate(
        "track.readyState==='ended'&&!JSON.stringify(localStorage).includes('salesboard')"
    )
    click("Clear & restart")
    page.set_viewport_size({"width": 360, "height": 810})
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    click("Questions & answers")
    expect(page.locator(".av-interview details")).to_have_count(126)
    page.get_by_label("Topic").select_option("06")
    expect(page.locator(".av-interview details")).to_have_count(13)
    page.get_by_label("Topic").select_option("21")
    expect(page.locator(".av-interview details")).to_have_count(3)
    click("Interview quiz")
    click("Start quiz · 2")
    for i in range(2):
        page.locator(".av-option").first.click()
        click("Next question →" if not i else "See score →")
    expect(page.locator(".av-interview h2")).to_contain_text("Score")
    if page.get_by_text("Retry missed questions").count():
        click("Retry missed questions")
    visit("/lessons/agent-rollout?watch=1")
    page.locator(".av-player video").wait_for()
    page.evaluate("scrollTo(0,150)")
    shot("mobile1")
    assert page.evaluate("document.body.scrollWidth<=innerWidth")
    assert not errors, errors
    print(
        "New lesson, ink, résumé, camera, simulated recognition, report and quiz passed."
    )
    b.close()
