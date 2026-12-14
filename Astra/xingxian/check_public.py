"""Open the published instrument as an anonymous listener."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import sys
import hashlib
from time import monotonic

here=Path(__file__).resolve().parent
url=sys.argv[1]
parts=urlparse(url)
assert parts.scheme=='https' and parts.hostname.endswith('.workers.dev') and parts.path in ('','/')
local=(here/'public'/'index.html').read_bytes()
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True,args=['--disable-background-networking'])
    for w,h,touch in [(1366,768,False),(390,844,True)]:
        ctx=browser.new_context(viewport=dict(width=w,height=h),is_mobile=touch,has_touch=touch)
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
        res=page.goto(url,timeout=24000)
        assert res.status==200 and res.url.rstrip('/')==url.rstrip('/'),(res.status,res.url)
        body=res.body()
        print(w,h,page.title(),res.status,len(body),'sha256',hashlib.sha256(body).hexdigest(),flush=True)
        assert body==local, 'unexpected HTML'
        assert 'script-src' in res.headers.get('content-security-policy','')
        assert page.locator('.key').count()==7,errors
        btn=page.locator('#play')
        toggle=btn.tap if touch else btn.click
        toggle()
        deadline=monotonic()+5
        while not page.evaluate("() => !!track && track.lit>0 && context.state==='running'"):
            assert monotonic()<deadline,errors
            page.wait_for_timeout(60)
        assert btn.get_attribute('aria-pressed')=='true'
        page.screenshot(path=here.parent/'interactive-test'/f'public-{w}.jpg',quality=92)
        toggle()
        assert btn.get_attribute('aria-pressed')=='false'
        if touch: page.touchscreen.tap(int(w*.9),int(h*.38))
        else: page.keyboard.press('7')
        assert page.evaluate('() => stars[6].last>0') and not errors,errors
        print('Play, stop, and individual note OK',flush=True)
        ctx.close()
    browser.close()

