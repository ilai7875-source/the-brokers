"""מדידת מהירות על טלפון איטי ורשת חלשה (מעבד איטי פי 4, רשת 4G איטית)."""
import json, sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8788"
PAGES = ["/", "/sell/", "/find/", "/cars/", "/guides/used-car-checklist/"]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for path in PAGES:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        cdp = ctx.new_cdp_session(page)
        cdp.send("Network.enable")
        cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 150, "downloadThroughput": 1.6e6 / 8, "uploadThroughput": 750e3 / 8})
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        page.add_init_script("""window.__lcp=0; new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
          window.__cls=0; new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});""")
        page.goto(BASE + path, wait_until="load")
        page.wait_for_timeout(2500)
        m = page.evaluate("""() => { const n=performance.getEntriesByType('navigation')[0]; const fcp=performance.getEntriesByName('first-contentful-paint')[0];
            const res=performance.getEntriesByType('resource'); return {fcp: Math.round(fcp?fcp.startTime:0), lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3),
            load: Math.round(n.loadEventEnd), kb: Math.round((n.transferSize + res.reduce((a,r)=>a+(r.transferSize||0),0))/1024), requests: res.length+1} }""")
        print(path.ljust(32), json.dumps(m))
        ctx.close()
    b.close()
