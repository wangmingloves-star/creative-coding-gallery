"""Local smoke test and still capture, using installed Chrome without network."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader", "--disable-background-networking"])
    print("chrome", browser.version, flush=True)
    for file in (sys.argv[1:] or ["index.html"]):
        page = browser.new_page(viewport={"width":1600, "height":900}, reduced_motion="reduce", offline=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: print(m.type, m.text[:500], flush=True) if m.type in ('error','warning') else None)
        page.goto((base/file).as_uri())
        page.wait_for_timeout(450)
        print('ready',file,page.title(),page.evaluate("typeof ridePose"),errors,flush=True)
        for time in [0, .48, .90, 1.28, 4.16] if file.endswith('html') else [.48]:
            page.evaluate("t=>globalThis.drawRide?.(t)",time)
            page.wait_for_timeout(60)
            page.screenshot(path=str(base/'test'/f'{file}-{time}.jpg'), quality=93)
        assert page.evaluate("typeof drawRide==='function'")
        assert page.locator('canvas').evaluate("el=>el.getContext('webgl')?.getError()") == 0
        if file.endswith('html'):
            page.locator('#full').click()
            page.wait_for_function("!!document.fullscreenElement")
            page.keyboard.press('f')
            page.wait_for_function("!document.fullscreenElement")
            page.set_viewport_size({"width":390,"height":844})
            bounds=page.locator('#ride').bounding_box()
            assert bounds["width"]==390 and abs(bounds["height"]-219.375)<.1
            page.set_viewport_size({"width":1600,"height":900})
        def crank():
            return page.locator('#chainRing').get_attribute('transform')
        before = crank()
        page.keyboard.press('Space')
        page.wait_for_timeout(600)
        page.keyboard.press('Space')
        after = crank()
        page.wait_for_timeout(150)
        print('motion',before,after,crank(),flush=True)
        assert before != after and after == crank()
        page.close()
        assert not errors,errors
    page=browser.new_page(viewport={"width":1280,"height":720}, offline=True)
    page.add_init_script("""const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...params) {
        return type==='webgl' ? null : context.call(this,type,...params);
      }""")
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((base/'index.html').as_uri())
    page.wait_for_timeout(650)
    assert page.locator('canvas').evaluate("el=>el.getContext('2d').getImageData(700,345,1,1).data[3]===255")
    assert page.locator('#toggle').get_attribute('aria-label')=='暂停'
    page.locator('#ride').click()
    assert page.locator('#toggle').get_attribute('aria-label')=='播放'
    page.screenshot(path=str(base/'test'/'canvas-fallback.jpg'),quality=90)
    assert not errors,errors
    print("Canvas fallback, autoplay and click passed.")
    browser.close()
