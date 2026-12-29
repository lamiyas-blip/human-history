"""Opens the app at phone and desktop sizes and uses every tab. Needs: pip install playwright && playwright install chromium
Run from the repo folder: python tools/browser_test.py   (screenshots go to the system temp folder)"""
import functools, http.server, os, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://localhost:{srv.server_port}/"
OUT = tempfile.mkdtemp(prefix="human-history-"); errors = []
def need(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok: errors.append(what)
VISIBLE = "[...document.querySelectorAll('.view')].filter(v=>!v.hidden).map(v=>v.id).join()"
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h, theme in ((390, 780, "light"), (360, 640, "dark"), (1200, 850, "light")):
        phone = w < 500
        c = b.new_context(viewport={"width": w, "height": h}, has_touch=phone, is_mobile=phone, color_scheme=theme)
        g = c.new_page(); g.on("pageerror", lambda e: errors.append(str(e)) or print("SCRIPT ERROR", e))
        g.goto(URL); g.wait_for_timeout(600)
        for t in ("timeline", "map", "stories", "game", "years"):
            g.click(f"[data-v={t}]"); g.wait_for_timeout(150)
            need(g.evaluate(VISIBLE) == "v-" + t, f"{w}px {t}: only this tab shows")
            need(g.evaluate("document.querySelector('#pane').scrollWidth<=innerWidth"), f"{w}px {t}: no sideways scroll")
            g.screenshot(path=f"{OUT}/{w}-{t}.png")
        need(g.evaluate("Math.abs(document.querySelector('#pane').getBoundingClientRect().bottom-(innerWidth<900?document.querySelector('#tabs').getBoundingClientRect().top:innerHeight))<1"), f"{w}px: menu bar in place")
        g.click("[data-v=timeline]"); g.click("#h-7"); g.locator("#b-7 .ev").first.click()
        g.locator("#b-7 [data-map]").first.click(); g.wait_for_timeout(700)
        need(g.evaluate(VISIBLE) == "v-map" and g.locator("#pick .ev").count() == 1, f"{w}px: timeline to map")
        g.locator("#pick .ev").first.click(); need(g.evaluate(VISIBLE) == "v-timeline", f"{w}px: map to timeline")
        g.click("[data-v=map]"); g.click("#play"); g.wait_for_timeout(2600); need(int(g.input_value("#time")) >= 1, f"{w}px: map plays"); g.click("#play")
        g.click("[data-v=stories]"); g.locator("#covers button").first.click()
        for _ in range(7): g.click("#snext"); g.wait_for_timeout(500)
        need(g.inner_text("#snext") == "Next story", f"{w}px: story reaches its end"); g.click("#sclose")
        g.click("[data-v=game]"); g.locator("#duel button").first.click(); need(g.inner_text("#verdict") != "", f"{w}px: game answers")
        g.click("[data-v=years]"); g.fill("#birth", "1985"); need("1985" in g.inner_text("#fact"), f"{w}px: lifetime view")
        if w == 390:
            c.set_offline(True); g.reload(); g.wait_for_timeout(600); need(g.locator(".reg").count() == 5, "opens offline")
    b.close()
print("Screenshots:", OUT); print("ALL GOOD" if not errors else f"{len(errors)} PROBLEMS"); raise SystemExit(bool(errors))
