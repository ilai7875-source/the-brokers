"""
בדיקות קצה לקצה על האתר הסטטי (תיקיית out/).
הרצה: python3 -m http.server 4321 -d out &  ואז  python3 tests/e2e.py
בודק: נגישות (axe, WCAG 2.1 AA), גלילה אופקית, שגיאות קונסול, טפסים וקישורי WhatsApp.
"""
import json, sys, pathlib
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

BASE = "http://localhost:4321"
SHOTS = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/shots")
SHOTS.mkdir(parents=True, exist_ok=True)
AXE = (pathlib.Path(__file__).parent.parent / "node_modules/axe-core/axe.min.js").read_text()
PAGES = ["/", "/sell/", "/find/", "/how-it-works/", "/fees/", "/ad-generator/", "/guides/",
         "/guides/sell-car-without-hassle/", "/guides/used-car-checklist/", "/guides/car-ownership-transfer/",
         "/guides/broker-vs-dealer-vs-private/", "/guides/power-of-attorney-car-transfer/", "/guides/used-electric-hybrid-car-checklist/", "/guides/used-car-hidden-costs/", "/guides/how-much-is-my-car-worth/", "/guides/annual-car-test-license-renewal/", "/guides/buying-ex-leasing-car/", "/guides/selling-car-before-moving-abroad/", "/faq/", "/about/", "/privacy/", "/terms/", "/accessibility/",
         "/en/", "/en/sell/", "/en/find/", "/en/guides/", "/en/guides/buying-used-car-in-israel/",
         "/en/guides/selling-your-car-in-israel/", "/en/about/", "/does-not-exist/"]
WA = "https://wa.me/972584700602"
results = {"pass": [], "fail": []}

def ok(name): results["pass"].append(name)
def bad(name, detail): results["fail"].append(f"{name}: {detail}")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for vp_name, vp in [("mobile", {"width": 375, "height": 812}), ("desktop", {"width": 1280, "height": 900})]:
        ctx = browser.new_context(viewport=vp, locale="he-IL")
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        for path in PAGES:
            errors.clear()
            resp = page.goto(BASE + path, wait_until="networkidle")
            name = f"{vp_name} {path}"
            if path == "/does-not-exist/":
                continue
            if not resp or resp.status != 200:
                bad(name, f"status {resp.status if resp else None}"); continue
            overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            if overflow > 1: bad(name, f"horizontal overflow {overflow}px")
            page.add_script_tag(content=AXE)
            axe = page.evaluate("""async () => (await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations
                .map(v => ({id: v.id, impact: v.impact, n: v.nodes.length, t: v.nodes[0].target.join(' ')}))""")
            if axe: bad(name, "axe " + json.dumps(axe, ensure_ascii=False))
            h1 = page.locator("h1").count()
            if h1 != 1: bad(name, f"{h1} h1 elements")
            title = page.title()
            desc = page.locator('meta[name="description"]').get_attribute("content") or ""
            canon = page.locator('link[rel="canonical"]').count()
            if not title or len(desc) < 50 or canon != 1: bad(name, f"meta title={title!r} desc={len(desc)} canonical={canon}")
            lds = page.locator('script[type="application/ld+json"]').all_inner_texts()
            for ld in lds:
                try: json.loads(ld)
                except Exception as e: bad(name, f"invalid JSON-LD {e}")
            if errors: bad(name, "console " + "; ".join(errors[:3]))
            if vp_name == "mobile" or path in ("/", "/sell/", "/en/"):
                page.screenshot(path=str(SHOTS / f"{vp_name}{path.strip('/').replace('/', '_') or 'home'}.png"), full_page=True)
            if not any(name in f for f in results["fail"]): ok(name)
        ctx.close()

    # --- טופס מוכר ---
    ctx = browser.new_context(viewport={"width": 375, "height": 812})
    page = ctx.new_page()
    page.goto(BASE + "/sell/", wait_until="networkidle")
    form = page.locator('form[aria-label="טופס מכירת רכב"]')
    form.get_by_role("button", name="המשך").click()
    page.wait_for_timeout(200)
    errs = form.locator(".field-error").count()
    focused_invalid = page.evaluate("document.activeElement && document.activeElement.getAttribute('aria-invalid')")
    if errs >= 3 and focused_invalid == "true": ok("seller: required fields block step 1 and focus first error")
    else: bad("seller required", f"errors={errs} focus={focused_invalid}")
    form.get_by_label("יצרן").fill("טויוטה")
    form.get_by_label("דגם").fill("קורולה")
    form.get_by_label("שנתון").select_option("2019")
    form.get_by_role("button", name="המשך").click()
    form.get_by_role("button", name="דלג על השלב").click()
    form.get_by_label("מחיר מבוקש (₪)").fill("79000")
    form.get_by_text("גמיש", exact=True).click()
    form.get_by_role("button", name="המשך").click()
    form.get_by_role("button", name="המשך").click()
    msg = form.locator("textarea").input_value()
    if "רכב: טויוטה קורולה 2019" in msg and "79,000 ₪ (גמיש)" in msg and "קילומטראז': לא צוין" in msg: ok("seller: message built with skipped fields marked")
    else: bad("seller message", msg)
    if form.locator(f'a[href^="{WA}"]').count() == 0 and form.get_by_role("button", name="פתיחת WhatsApp עם ההודעה").is_disabled(): ok("seller: send blocked until consent")
    else: bad("seller consent", "send available without consent")
    form.get_by_label("אני מסכים/ה", exact=False).check()
    href = form.locator(f'a[href^="{WA}"]').get_attribute("href")
    if href and "טויוטה" in unquote(href): ok("seller: WhatsApp link has the message and correct number")
    else: bad("seller link", str(href))
    form.locator("textarea").fill("טקסט ערוך")
    href = form.locator(f'a[href^="{WA}"]').get_attribute("href")
    if href and unquote(href).endswith("טקסט ערוך"): ok("seller: edited text goes into the link")
    else: bad("seller edit", str(href))
    page.screenshot(path=str(SHOTS / "flow_seller_preview.png"), full_page=True)

    # --- טופס קונה ---
    page.goto(BASE + "/find/", wait_until="networkidle")
    form = page.locator('form[aria-label="טופס איתור רכב"]')
    form.get_by_role("button", name="המשך").click()
    if form.locator(".field-error").count() == 2: ok("buyer: model/budget required")
    else: bad("buyer required", str(form.locator(".field-error").count()))
    form.get_by_label("פתוח/ה גם להצעות").check()
    form.get_by_label("תקציב מקסימלי (₪)").fill("80000")
    form.get_by_role("button", name="המשך").click()
    form.get_by_role("button", name="דלג על השלב").click()
    form.get_by_role("button", name="המשך").click()
    msg = form.locator("textarea").input_value()
    href = form.locator(f'a[href^="{WA}"]').get_attribute("href")
    if "תקציב: עד 80,000 ₪" in msg and "פתוח גם להצעות אחרות" in msg and href: ok("buyer: message and link")
    else: bad("buyer message", msg)

    # --- מחולל מודעה ---
    page.goto(BASE + "/ad-generator/", wait_until="networkidle")
    page.get_by_label("יצרן").fill("מאזדה")
    page.get_by_label("דגם").fill("3")
    page.get_by_label("קילומטראז'").fill("120000")
    pre = page.locator("pre").inner_text()
    if "למכירה: מאזדה 3" in pre and '120,000 ק"מ' in pre and "גימור: לא צוין" in pre: ok("ad generator: live text, missing marked")
    else: bad("ad generator", pre)
    page.get_by_label('להציג פרטים שלא מולאו כ"לא צוין"').uncheck()
    if "לא צוין" not in page.locator("pre").inner_text(): ok("ad generator: hide missing works")
    else: bad("ad generator hide", "still shows")

    # --- מקלדת ותפריט ---
    page.goto(BASE + "/", wait_until="networkidle")
    page.keyboard.press("Tab")
    if page.evaluate("document.activeElement.textContent") == "דילוג לתוכן": ok("keyboard: skip link first")
    else: bad("skip link", page.evaluate("document.activeElement.outerHTML.slice(0,80)"))
    page.get_by_role("button", name="תפריט").click()
    vis = page.locator("#mobile-menu").is_visible()
    page.keyboard.press("Escape")
    if vis and not page.locator("#mobile-menu").is_visible(): ok("mobile menu opens and closes with Escape")
    else: bad("mobile menu", f"vis={vis}")

    # --- הפחתת תנועה + 200% zoom ---
    c2 = browser.new_context(viewport={"width": 640, "height": 900}, device_scale_factor=1)
    pg = c2.new_page(); pg.goto(BASE + "/sell/", wait_until="networkidle")
    pg.evaluate("document.documentElement.style.fontSize='200%'")
    ov = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    if ov <= 1: ok("text at 200% without horizontal scroll")
    else: bad("zoom 200%", f"overflow {ov}")
    browser.close()

print(json.dumps(results, ensure_ascii=False, indent=1))
print(f"\nPASS {len(results['pass'])}  FAIL {len(results['fail'])}")
