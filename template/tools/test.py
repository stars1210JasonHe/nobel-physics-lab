"""Browser test of one built year folder (Playwright Chromium; the phone run is Chromium's mobile emulation, not iOS Safari).
    pip install playwright && playwright install chromium
    python template/tools/test.py 1904 [device] [--shots DIR]          (run from the repository root, after build.py)
Serves the repository on a local port, then checks, and saves screenshots to DIR (default shots/<year>):
  1. before the tap: no <canvas>, no WebGL context; the readouts already follow the controls
  2. desktop 1366x800, lang=zh: tap -> canvas; the toggle; a drag turns the camera, and without a drag it stays put (control)
  3. phone 390x844 (touch, DPR 3), lang=en: lower start tier; tap -> canvas; a one-finger swipe turns the camera
  4. two labs in two iframes on one page: start A, then B -> A stops and gives back its WebGL canvas
  5. every request went to the local server; no console errors
Exit 1 on any failed check.  The browser is closed in every case."""
import http.server
import json
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
args = [a for a in sys.argv[1:]]
SHOTS = None
if "--shots" in args:
    i = args.index("--shots"); SHOTS = args[i + 1]; del args[i:i + 2]
YEAR = args[0] if args else "1904"
DEV = args[1] if len(args) > 1 else ""
SHOTS = SHOTS or os.path.join("shots", YEAR); os.makedirs(SHOTS, exist_ok=True)
fails = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""))
    if not ok:
        fails.append(name)


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=REPO, **k)

    def log_message(self, *a):
        pass


H.extensions_map[".js"] = "text/javascript"
srv = socketserver.TCPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
HOST = f"http://127.0.0.1:{port}/"
BASE = f"{HOST}{YEAR}/index.html"
q = f"&d={DEV}" if DEV else ""
TWO = os.path.join(REPO, f"_two_{YEAR}.html")
open(TWO, "w", encoding="utf-8").write(
    f'<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000">'
    f'<iframe id="A" src="{YEAR}/index.html?lang=zh{q}" style="width:100%;height:700px;border:0"></iframe>'
    f'<iframe id="B" src="{YEAR}/index.html?lang=en{q}" style="width:100%;height:700px;border:0"></iframe></body>')
shot = lambda pg, name, **k: pg.screenshot(path=os.path.join(SHOTS, name), **k)

with sync_playwright() as pw:
    br = pw.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    try:
        ext, errs = [], []

        def watch(page, tag):
            page.on("request", lambda r: ext.append(r.url) if not r.url.startswith(HOST) and not r.url.startswith("data:") else None)
            page.on("console", lambda m: errs.append(f"{tag}: {m.text}") if m.type == "error" else None)
            page.on("pageerror", lambda e: errs.append(f"{tag}: pageerror {e}"))

        def settle(pg, ms=1200):
            pg.wait_for_timeout(ms)
            return pg.evaluate("window.__lab.cam()")

        # ---- desktop ----
        ctx = br.new_context(viewport={"width": 1366, "height": 800}, device_scale_factor=1)
        pg = ctx.new_page(); watch(pg, "desktop")
        pg.add_init_script("""(() => { const g = HTMLCanvasElement.prototype.getContext; window.__glCount = 0;
          HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t)) window.__glCount++; return g.call(this, t, ...a); }; })();""")
        pg.goto(BASE + "?lang=zh" + q); pg.wait_for_function("window.__lab !== undefined", timeout=15000)
        check("desktop: no canvas before the tap", pg.locator("canvas").count() == 0)
        check("desktop: no WebGL context before the tap", pg.evaluate("window.__glCount") == 0)
        r0 = pg.evaluate("window.__lab.read()")
        sl = pg.evaluate("Object.keys(window.__lab.state)")
        num = [k for k in sl if isinstance(pg.evaluate(f"window.__lab.state['{k}']"), (int, float)) and not isinstance(pg.evaluate(f"window.__lab.state['{k}']"), bool)]
        if num:
            k = num[0]; v0 = pg.evaluate(f"window.__lab.state['{k}']")
            pg.evaluate(f"window.__lab.set('{k}', {v0} + 40)"); r1 = pg.evaluate("window.__lab.read()"); pg.evaluate(f"window.__lab.set('{k}', {v0})")
            check(f"readouts follow the control '{k}' before the tap", r0 != r1, f"{json.dumps(r0, ensure_ascii=False)[:110]} -> {json.dumps(r1, ensure_ascii=False)[:110]}")
        shot(pg, "desktop_1_poster_zh.png")
        pg.click(".poster")
        c0 = settle(pg, 2500)
        check("desktop: canvas after the tap", pg.locator("canvas").count() == 1)
        shot(pg, "desktop_2_running_zh.png")
        if pg.locator(".btn").count():
            pg.locator(".btn").first.click(); pg.wait_for_timeout(2500); shot(pg, "desktop_3_toggle_zh.png")
            pg.locator(".btn").first.click(); pg.wait_for_timeout(1500)
        c1 = settle(pg)
        check("control: without a drag the camera stays put", c0 == c1, f"{c0} vs {c1}")
        box = pg.locator("canvas").bounding_box()
        pg.mouse.move(box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5); pg.mouse.down()
        pg.mouse.move(box["x"] + box["width"] * 0.62, box["y"] + box["height"] * 0.47, steps=12); pg.mouse.up()
        c2 = settle(pg)
        check("desktop: a drag turns the camera", c2 != c1, f"{c1} -> {c2}")
        shot(pg, "desktop_4_turned_zh.png")
        print("desktop tier", pg.evaluate("window.__lab.tier"), "fps", pg.evaluate("window.__lab.fps"), "(software GL in a headless browser: not a speed measure)")
        pg.click(".max"); pg.wait_for_timeout(800)
        check("desktop: the full-screen button uses the Fullscreen API", pg.evaluate("!!document.fullscreenElement"))
        shot(pg, "desktop_5_fullscreen_zh.png")
        pg.click(".max"); pg.wait_for_timeout(500)
        check("desktop: the button leaves full screen again", not pg.evaluate("!!document.fullscreenElement"))
        # readouts: for every choice of every button row and menu, no label is squeezed (a long value wraps under its label instead)
        KW = "Math.min(...[...document.querySelectorAll('.reads .k')].map(e => e.getBoundingClientRect().width))"
        PW = "document.querySelector('.reads').getBoundingClientRect().width"
        def sweep_labels():
            worst = (1e9, "")
            segb = pg.locator(".seg").first.locator("button"); sel = pg.locator("select").first
            for si in range(max(1, segb.count() if pg.locator(".seg").count() else 0)):
                if pg.locator(".seg").count(): segb.nth(si).click()
                for oi in range(max(1, sel.locator("option").count() if pg.locator("select").count() else 0)):
                    if pg.locator("select").count(): sel.select_option(index=oi)
                    w = pg.evaluate(KW)
                    if w < worst[0]: worst = (w, pg.evaluate("JSON.stringify(window.__lab.read())")[:120])
            return worst
        pw_ = pg.evaluate(PW); worst = sweep_labels()
        check("desktop: every readout label keeps at least half the panel width", worst[0] >= 0.5 * pw_, f"narrowest {worst[0]:.0f} of {pw_:.0f} px at {worst[1]}")
        if pg.locator(".seg").count() and pg.locator(".seg").first.locator("button").count() > 1: pg.locator(".seg").first.locator("button").nth(1).click()
        if pg.locator("select").count(): pg.locator("select").first.select_option(index=0)
        pg.wait_for_timeout(300)
        shot(pg, "desktop_6_long_value_zh.png")
        st = pg.add_style_tag(content=".reads{display:grid!important;grid-template-columns:1fr auto!important}.reads .row{display:contents!important}"
                               ".reads .v::after{content:' long value long value long value long value'}")   # a long value, whatever the device shows
        check("control: the old two-column readouts fail that reading", sweep_labels()[0] < 0.5 * pw_)
        pg.evaluate("s => s.remove()", st)
        # notes: folded until tapped
        if pg.locator(".notes").count():
            check("desktop: notes folded by default", pg.locator(".notes .foot").is_hidden())
            pg.click(".notes > summary"); pg.wait_for_timeout(200)
            check("desktop: a tap on Notes opens them", pg.locator(".notes .foot").is_visible())
            shot(pg, "desktop_7_notes_open_zh.png")
        ctx.close()

        # ---- phone (Chromium mobile emulation at iPhone 13 size) ----
        ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
        ctx = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True, user_agent=ua)
        pg = ctx.new_page(); watch(pg, "phone")
        pg.goto(BASE + "?lang=en" + q); pg.wait_for_function("window.__lab !== undefined", timeout=15000)
        check("phone: no canvas before the tap", pg.locator("canvas").count() == 0)
        check("phone: starts at a lower quality tier than desktop", pg.evaluate("window.__lab.tier") <= 1, str(pg.evaluate("window.__lab.tier")))
        shot(pg, "phone_1_poster_en.png")
        pg.tap(".poster"); p0 = settle(pg, 2500)
        check("phone: canvas after the tap", pg.locator("canvas").count() == 1)
        shot(pg, "phone_2_running_en.png")
        if pg.locator(".btn").count():
            pg.tap(".btn"); pg.wait_for_timeout(2500); shot(pg, "phone_3_toggle_en.png", full_page=True); pg.tap(".btn"); pg.wait_for_timeout(1200)
        p1 = settle(pg)
        cdp = ctx.new_cdp_session(pg); bb = pg.locator("canvas").bounding_box(); x0, y0 = bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y0}]})
        for i in range(1, 11):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + 5 * i, "y": y0}]})
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        p2 = settle(pg)
        check("phone: control: no swipe, camera unchanged", p0 == p1, f"{p0} vs {p1}")
        check("phone: a one-finger swipe turns the camera", p2 != p1, f"{p1} -> {p2}")
        shot(pg, "phone_4_swiped_en.png")
        print("phone tier", pg.evaluate("window.__lab.tier"), "fps", pg.evaluate("window.__lab.fps"))
        # layout: while a finger drags the last slider, the apparatus and the readouts are on screen and the page itself did not scroll
        VIS = """(sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return r.height > 0 && r.top >= -1 && r.bottom <= innerHeight + 1; }"""
        both = lambda fr: fr.evaluate(f"({VIS})('.stage') && ({VIS})('.reads') && window.scrollY === 0")
        HAS_SL = pg.locator('input[type="range"]').count() > 0
        sl = pg.locator('input[type="range"]').last if HAS_SL else pg.locator(".ctl").last
        sl.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        b = sl.bounding_box(); v0 = sl.input_value() if HAS_SL else None
        if HAS_SL:
            fr0 = pg.evaluate("""() => { const i = [...document.querySelectorAll('input[type="range"]')].pop(); return (i.value - i.min) / (i.max - i.min); }""")
            tx, ty = b["x"] + 8 + (b["width"] - 16) * fr0, b["y"] + b["height"] / 2
            dx = -9 if fr0 > 0.5 else 9
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": tx, "y": ty}]})
            for i in range(1, 9):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": tx + dx * i, "y": ty}]})
            pg.wait_for_timeout(700)
            shot(pg, "phone_5_dragging_slider_en.png")
            mid = (sl.input_value(), both(pg), None, pg.evaluate("document.querySelector('.panel').scrollTop"))
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            check("phone: the finger moved the slider", mid[0] != v0, f"{v0} -> {mid[0]}")
            check("phone: while dragging, apparatus + readouts on screen, page not scrolled", mid[1], f"panel scrolled {mid[3]} px inside its frame")
        else:
            pg.evaluate("document.querySelector('.panel').scrollTop = 1e6"); pg.wait_for_timeout(300)
            shot(pg, "phone_5_controls_end_en.png")
            check("phone (no slider): controls scrolled to the end, apparatus + readouts on screen", both(pg))
        # control: the previous layout (everything in one tall page) must fail the same reading
        pg.add_style_tag(content="html,body{height:auto!important;overflow:visible!important}.lab{height:auto!important}.stage{flex:none!important;height:62vh!important}"
                                 ".panel{overflow:visible!important}.panel>.reads{order:5!important;position:static!important}")
        pg.wait_for_timeout(300); sl.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        check("control: the old one-page layout fails that reading", not both(pg))
        ctx.close()

        # ---- phone, embedded at the recommended height, Safari's small viewport (390 x 664) ----
        ctx = br.new_context(viewport={"width": 390, "height": 664}, device_scale_factor=3, is_mobile=True, has_touch=True, user_agent=ua)
        pg = ctx.new_page(); watch(pg, "embed")
        EMB = os.path.join(REPO, f"_embed_{YEAR}.html")
        open(EMB, "w", encoding="utf-8").write(f'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#222">'
            f'<p style="color:#aaa;margin:8px">blog text</p><iframe id="L" src="{YEAR}/index.html?lang=zh{q}" allow="fullscreen" '
            f'style="width:100%;height:90svh;max-height:860px;min-height:520px;border:0;display:block"></iframe><p style="color:#aaa;height:400px">more text</p></body>')
        try:
            pg.goto(f"{HOST}_embed_{YEAR}.html"); pg.wait_for_timeout(1500)
            fr = pg.frames[1]; fr.locator(".poster").tap(); pg.wait_for_timeout(1500)
            fr.locator('.ctl').last.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
            h = pg.evaluate("document.getElementById('L').getBoundingClientRect().height")
            check("embedded at 90svh: scrolled to the last slider, apparatus + readouts still in the frame", both(fr), f"iframe {h:.0f} px")
            pg.locator("#L").screenshot(path=os.path.join(SHOTS, "phone_7_embedded_90svh_zh.png"))
            # scrolling past the end of the controls must not scroll the blog; a swipe on the 3D view still must (control)
            ib = pg.locator("#L").bounding_box()
            pr = fr.evaluate("(() => { const p = document.querySelector('.panel'); p.scrollTop = 1e6; const r = p.getBoundingClientRect(); return [r.top, r.height]; })()")
            cdp = ctx.new_cdp_session(pg)
            def swipe(x, y):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
                for i in range(1, 11):
                    cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y - 20 * i}]})
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(500)
            y0 = pg.evaluate("scrollY"); swipe(ib["x"] + 200, ib["y"] + pr[0] + pr[1] / 2); swipe(ib["x"] + 200, ib["y"] + pr[0] + pr[1] / 2)
            y1 = pg.evaluate("scrollY")
            check("embedded: swiping past the end of the controls leaves the blog where it was", y1 == y0, f"blog moved {y1 - y0:.0f} px")
            pg.evaluate("window.scrollTo(0, 0)"); pg.wait_for_timeout(300); ib = pg.locator("#L").bounding_box()
            fr.evaluate("__lab.stop()"); y2 = pg.evaluate("scrollY"); swipe(ib["x"] + 200, ib["y"] + 120)
            check("control: a swipe on the poster still scrolls the blog", pg.evaluate("scrollY") > y2, f"blog moved {pg.evaluate('scrollY') - y2:.0f} px")
        finally:
            os.remove(EMB)
        ctx.close()

        # ---- phone without the Fullscreen API (iPhone Safari): the button opens the full-screen page with the settings ----
        ctx = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True, user_agent=ua)
        ctx.add_init_script("Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false });")
        pg = ctx.new_page(); watch(pg, "phone-full")
        pg.goto(BASE + "?lang=en" + q); pg.wait_for_function("window.__lab !== undefined", timeout=15000)
        pg.tap(".poster"); pg.wait_for_timeout(1500)
        num = [k for k, v in pg.evaluate("window.__lab.state").items() if isinstance(v, (int, float)) and not isinstance(v, bool)]
        if num:
            pg.evaluate(f"window.__lab.set('{num[0]}', window.__lab.state['{num[0]}'] + 20)")
        want = pg.evaluate("JSON.stringify(window.__lab.state)")
        with ctx.expect_page() as pi:
            pg.tap(".max")
        fp = pi.value; watch(fp, "full-page"); fp.wait_for_function("window.__lab !== undefined", timeout=15000); fp.wait_for_timeout(2500)
        check("phone: the button opened ?full=1 in a new page", "full=1" in fp.url, fp.url.split("?")[1][:90])
        check("full page: running without another tap, settings carried over", fp.evaluate("window.__lab.running") and fp.evaluate("JSON.stringify(window.__lab.state)") == want)
        check("full page: apparatus + readouts on screen, no full-screen button", both(fp) and fp.locator(".max").count() == 0)
        check("one lab at a time: the page behind stopped", not pg.evaluate("window.__lab.running"))
        shot(fp, "phone_6_fullpage_en.png")
        ctx.close()

        # ---- two labs on one page ----
        ctx = br.new_context(viewport={"width": 1000, "height": 1450}); pg = ctx.new_page(); watch(pg, "two")
        pg.goto(f"{HOST}_two_{YEAR}.html"); pg.wait_for_timeout(1500)
        fa, fb = pg.frame_locator("#A"), pg.frame_locator("#B")
        fa.locator(".poster").click(); pg.wait_for_timeout(1500)
        A, B = pg.frames[1], pg.frames[2]
        check("two labs: A runs after its tap", A.evaluate("window.__lab.running") and fa.locator("canvas").count() == 1)
        fb.locator(".poster").click(); pg.wait_for_timeout(1500)
        check("two labs: starting B stops A and frees its canvas", B.evaluate("window.__lab.running") and not A.evaluate("window.__lab.running") and fa.locator("canvas").count() == 0)
        shot(pg, "two_labs_B_running_A_paused.png")
        ctx.close()
        check("no request left the local server", not ext, str(ext[:5]))
        check("no console errors", not errs, "; ".join(errs[:6]))
    finally:
        br.close(); srv.shutdown()
        if os.path.exists(TWO):
            os.remove(TWO)
print("RESULT", "FAIL " + str(fails) if fails else "ALL PASS")
sys.exit(1 if fails else 0)
