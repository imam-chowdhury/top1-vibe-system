"""Optional local smoke test. Requires Python Playwright and Chrome."""
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def check(page, width, mode):
    page.goto(Path(__file__).with_name("archive.html").resolve().as_uri())
    page.locator("#" + mode).click()
    expect(page.locator(".story")).to_have_count(3)
    expect(page.locator("#count")).to_contain_text("৩টি খবর")
    if mode == "index":
        layout = page.locator(".lead").evaluate("(e) => getComputedStyle(e).display")
        assert layout == ("grid" if width > 720 else "block")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    target = page.locator((".jump button" if mode == "page" else ".story") + '[data-id="1"]')
    target.focus()
    y = page.evaluate("scrollY")
    page.keyboard.press("Enter")
    expect(page.locator("#headline")).to_be_focused()
    expect(page.locator("#headline")).to_contain_text("পাঠাগার")
    expect(page.locator("#source")).to_contain_text("পৃষ্ঠা ১ · কলাম ২")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.keyboard.press("Escape")
    expect(target).to_be_focused()
    assert abs(page.evaluate("scrollY") - y) <= 1
    field = page.get_by_role("searchbox", name="খবরের শব্দ")
    expect(field).to_have_value("পদ্মা")
    field.fill("বীজতলা")
    field.press("Enter")
    expect(page.locator(".story")).to_have_count(1)
    page.locator(".story").tap()
    expect(page.locator("#source")).to_contain_text("কলাম ৩")
    page.locator("article button").tap()
    expect(field).to_have_value("বীজতলা")
    page.locator(".story").tap()
    page.reload()
    expect(page.locator("#source")).to_contain_text("কলাম ৩")
    page.go_back()
    expect(page.locator(".story")).to_have_count(1)
    expect(field).to_have_value("বীজতলা")
    field.fill("Bangla" * 35)
    field.press("Enter")
    expect(page.locator("#empty")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#empty button").click()
    expect(field).to_be_focused()
    expect(page.locator(".story")).to_have_count(3)
    # Stress the text independently of the layout. Real browser zoom needs its own check.
    page.evaluate("""() => {
        const sizes = [...document.querySelectorAll('body, body *')]
          .filter(el => el instanceof HTMLElement)
          .map(el => [el, parseFloat(getComputedStyle(el).fontSize)])
        for (const [el, size] of sizes) el.style.fontSize = size * 2 + 'px'
    }""")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (mode, width)


if __name__ == "__main__":
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(has_touch=True, reduced_motion="reduce")
        page.set_default_timeout(3000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        for width in (320, 390, 720, 721, 768, 1280):
            page.set_viewport_size({"width": width, "height": 800})
            for mode in ("index", "page"):
                check(page, width, mode)
                print("PASS", mode, width)
        assert not errors, errors
        browser.close()
