import csv
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

orders = json.loads(Path("dist/sales.json").read_text())["rows"]
with sync_playwright() as pw:
    browser = pw.chromium.launch(**({"executable_path": os.environ["CHROME"]}
                                    if os.getenv("CHROME") else {"channel": "chrome"}))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto("http://127.0.0.1:5199")
    page.wait_for_selector(".cards")
    page.evaluate("document.fonts.ready")
    for width in [1366, 1024, 768, 390, 360, 320]:
        page.set_viewport_size({"width":width, "height":920})
        if width in [1366,390]:
            page.screenshot(path=f"{width}.png", full_page=True)
        print(width, page.evaluate("document.documentElement.scrollWidth"))
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size({"width":390,"height":830})
    page.get_by_label("Period").select_option("Q4 2026")
    page.get_by_label("District",exact=True).select_option("Dhaka")
    page.get_by_label("Category",exact=True).select_option("Electronics")
    page.get_by_label("Trend metric").select_option("Gross profit")
    page.locator(".point").first.focus()
    assert "Gross profit" in page.locator(".tip").inner_text()
    subset = [o for o in orders if o["district"]=="Dhaka" and
              o["category"]=="Electronics" and o["sold"] >= "2026-10"]
    total = sum(x["revenue"] for x in subset)
    assert page.locator(".cards section").first.get_attribute("title")==f"৳{total:,}"
    page.locator(".districts button").first.click()
    assert page.locator("main h2").inner_text() == f"{len(subset)} orders"
    page.get_by_role("button", name="Next page").click()
    page.get_by_role("button", name="Revenue").click()
    assert page.locator("td").first.inner_text()==min(subset,key=lambda x:x["revenue"])["id"]
    with page.expect_download() as event:
        page.get_by_text("Export CSV").click()
    with event.value.path().open() as f:
        result = list(csv.DictReader(f))
    assert len(result)==len(subset) and sum(int(x["Revenue BDT"]) for x in result)==total
    page.get_by_placeholder("Search order ID").fill("missing")
    assert page.get_by_text("Export CSV").is_disabled()
    page.get_by_text("Reset", exact=True).click()
    page.get_by_text("Overview").click()
    page.locator(".slice").first.click()
    assert page.locator(".slice").count()==1
    page.get_by_role("button", name="Metric definitions").click()
    page.get_by_text("Close",exact=True).click()
    assert not errors, errors
    print("Browser checks passed", len(result), total)
    browser.close()
