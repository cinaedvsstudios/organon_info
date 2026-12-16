"""Local smoke checks; optional isolated headless browser acceptance."""
from pathlib import Path
from html.parser import HTMLParser
import json
import re
import sys
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = Path(__file__).resolve().parents[1]
def read(name): return (ROOT / name).read_text(encoding="utf-8-sig")

class IndexParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.references = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, "Duplicate ID"
            self.ids.add(attrs["id"])
        value = attrs.get("src") if tag == "script" else attrs.get("href") if tag == "link" else None
        if value and not value.startswith("https://"):
            self.references.append(value.split("?", 1)[0].split("#", 1)[0])

parser = IndexParser()
parser.feed(read("index.html"))
assert all((ROOT / p).is_file() for p in parser.references), "Missing local script/style"
js = read("app.js")
assert set(re.findall(r'\$\("([^"]+)"\)', js)) <= parser.ids, "Unresolved ID"
palettes = json.loads(read("data/gallery-palettes.json"))["palettes"]
generated = json.loads(read("data/gallery-palettes.js").split("window.ORGANON_PALETTES = ", 1)[1].strip().rstrip(";"))
assert len(palettes) == 21 and len({p["id"] for p in palettes}) == 21 and generated == palettes
print("PASS: HTML IDs, script/style paths, exact 21 palette records", flush=True)

try:
    from playwright.sync_api import sync_playwright, expect
except ImportError:
    print("SKIP browser acceptance: Playwright not installed in isolated interpreter", flush=True)
    sys.exit(0)

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(headless=True)
        except Exception as exc:
            print("SKIP browser acceptance: isolated browser unavailable: " + str(exc).splitlines()[0], flush=True)
            sys.exit(0)
        page = browser.new_page(viewport={"width":1280,"height":800})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        # A controlled fixture is not a live API test.
        page.route("https://api.open-meteo.com/**", lambda route: route.fulfill(json={
            "current":{"temperature_2m":5,"apparent_temperature":2,"weather_code":2,"wind_speed_10m":12},
            "daily":{"time":["2026-12-15"],"temperature_2m_min":[2],"temperature_2m_max":[7]}}))
        page.goto("http://127.0.0.1:"+str(server.server_port)+"/index.html",wait_until="domcontentloaded",timeout=30000)
        page.locator("#dashboard .card").first.wait_for()
        assert page.locator("#dashboard .card").count() == 3
        assert page.locator("#dashboard .metric").first.inner_text() != "--:--:--"
        page.locator("#settings").click()
        assert page.locator("#palette option").count() == 22
        for theme in ["lcars","pixel","neon","organon"]:
            page.locator("#theme").select_option(theme)
            assert page.locator("html").get_attribute("data-theme")==theme
        page.locator("#theme").select_option("lcars")
        page.locator("#reset-colours").click()
        assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--signal').strip()".replace(".strip()", ".trim()")) == "#D55138"
        assert page.locator(".lcars-sidebar").is_visible()
        assert page.locator(".lcars-readout").is_visible()
        assert page.locator("#dashboard .card-body").first.evaluate("(el) => getComputedStyle(el).scrollbarColor") == "rgb(213, 81, 56) rgb(0, 0, 0)"
        page.locator("#palette").select_option("cherry")
        page.locator("#settings-dialog form button").click()
        page.reload(wait_until="domcontentloaded")
        assert page.locator("html").get_attribute("data-theme") == "lcars"
        page.locator("#settings").click()
        assert page.locator("#palette").input_value() == "cherry"
        page.locator("#reset-colours").click()
        assert page.locator("#palette").input_value() == "default"
        page.locator("#settings-dialog form button").click()
        page.locator("#add-card").click()
        page.locator("#card-library button").first.click()
        assert page.locator("#dashboard .card").count() == 4
        page.locator("#edit-layout").click()
        page.locator("#dashboard .remove").last.click()
        assert page.locator("#dashboard .card").count() == 3
        page.locator('nav [data-page="clock"]').click()
        expect(page.locator("#dashboard")).to_be_hidden(timeout=10000)
        expect(page.locator("#service-page .card")).to_have_count(1, timeout=10000)
        page.locator('nav [data-page="dashboard"]').click()
        expect(page.locator("#service-page")).to_be_hidden(timeout=10000)
        page.locator("#settings").click()
        page.locator("#lcars-motion").uncheck()
        page.locator("#new-overview").click()
        expect(page.locator("#overview-editor .overview-editor-group")).to_have_count(2)
        page.locator("#overview-editor .featured-setting select").first.select_option("clock")
        page.locator("#settings-dialog form button").click()
        expect(page.locator("#featured-card .card")).to_be_visible()
        page.locator("#overview-picker").select_option(index=1)
        expect(page.locator("#featured-card")).to_be_hidden()
        expect(page.locator("#dashboard .card")).to_have_count(0)
        page.locator("#add-card").click()
        page.locator("#card-search").fill("notes")
        page.locator("#card-library .library-tile:visible select").first.select_option("minimal")
        page.locator("#card-library .library-tile:visible button").first.click()
        expect(page.locator("#dashboard .card")).to_have_count(1)
        expect(page.locator("#dashboard .card")).to_have_attribute("data-design","minimal")
        page.reload(wait_until="domcontentloaded")
        expect(page.locator("#dashboard .card")).to_have_count(1)
        expect(page.locator("#dashboard .card")).to_have_attribute("data-design","minimal")
        page.locator("#overview-picker").select_option(index=0)
        expect(page.locator("#featured-card .card")).to_be_visible()
        expect(page.locator("#dashboard .card")).to_have_count(3)
        page.set_viewport_size({"width":390,"height":844})
        assert page.locator("#dashboard").is_visible()
        assert not errors, errors
        print("PASS: browser fixture, card add/remove, theme changes, preset persistence and reset, navigation, mobile visibility; GridStack loaded="+str(page.evaluate("Boolean(window.GridStack)")), flush=True)
        browser.close()
finally:
    server.shutdown()
