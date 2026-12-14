from pathlib import Path
import hashlib
from time import monotonic
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
root = out.parent / 'xingxian' / 'public'
hdr = {}
for line in (root / '_headers').read_text().splitlines():
    if line.startswith('  '):
        key, value = line.strip().split(': ', 1)
        hdr[key] = value
index = (root / 'index.html').read_bytes()
print('index', hashlib.sha256(index).hexdigest(), flush=True)

def fulfill(route):
    if route.request.url == 'https://offline.invalid/':
        route.fulfill(status=200, headers=hdr, content_type='text/html; charset=UTF-8', body=index)
    elif route.request.url == 'https://offline.invalid/star.svg':
        route.fulfill(status=200, headers=hdr, content_type='image/svg+xml', path=root / 'star.svg')
    else:
        route.abort()
        raise AssertionError(route.request.url)

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True, args=['--disable-background-networking'])
    for w,h,touch in [(390,844,True), (1366,768,False), (844,390,True)]:
        ctx = browser.new_context(viewport={'width':w,'height':h}, offline=True, service_workers='block', is_mobile=touch, has_touch=touch)
        ctx.route('**/*', fulfill)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
        resp = page.goto('https://offline.invalid/')
        assert resp.ok and resp.headers['content-security-policy'] == hdr['Content-Security-Policy']
        assert page.locator('.key').count()==7, errors
        play = page.locator('#play')
        assert play.is_visible()
        activate = play.tap if touch else play.click
        activate()
        deadline=monotonic()+3
        while not page.evaluate("() => !!track && track.lit>0 && context.state==='running'"):
            assert monotonic()<deadline, errors
            page.wait_for_timeout(30)
        assert play.get_attribute('aria-pressed')=='true' and play.text_content().strip()=='停止演奏'
        page.screenshot(path=out / f'csp-{w}.jpg', quality=90)
        activate()
        assert play.get_attribute('aria-pressed')=='false' and page.evaluate("track===null")
        start = page.evaluate("performance.now()/1000")
        if touch:
            session = ctx.new_cdp_session(page)
            def dispatch(op,u):
                pts=[] if op=='touchEnd' else [{'x':u*w,'y':.46*h}]
                session.send('Input.dispatchTouchEvent', {'type':op,'touchPoints':pts})
            dispatch('touchStart', .08)
            for j in range(1,11): dispatch('touchMove',.08+j*.084)
            dispatch('touchEnd',.92)
        else:
            page.mouse.move(w*.08,h*.46)
            page.mouse.down()
            page.mouse.move(w*.92,h*.46,steps=10)
            page.mouse.up()
        marks=page.evaluate('stars.map(s=>s.last)')
        assert all(x>=start for x in marks), (marks,start,errors)
        assert not errors, errors
        print(w,h,'OK',flush=True)
        ctx.close()
    browser.close()
