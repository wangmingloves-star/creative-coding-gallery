"""Visual samples and playback checks for both offline pixel files."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
out = root / "test"
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--disable-background-networking"])
    for file in ["pixel.html","pixel.svg"]:
        page = b.new_page(viewport={"width":1600,"height":900}, offline=True)
        errors = []
        page.on("pageerror",lambda err:errors.append(str(err)))
        page.add_init_script("""
          const nativeConnect=AudioNode.prototype.connect;
          AudioNode.prototype.connect=function(destination,...args){
            if(destination instanceof AudioDestinationNode){
              const a=this.context.createAnalyser();a.fftSize=4096;
              nativeConnect.call(this,a);
              window.peak=()=>{
                const samples=new Float32Array(a.fftSize);
                a.getFloatTimeDomainData(samples);
                return Math.max(...samples.map(Math.abs));
              };
            }
            return nativeConnect.call(this,destination,...args);
          };
        """)
        page.goto((root/file).as_uri())
        page.wait_for_timeout(220)
        page.evaluate("document.getElementById('ride').pauseAnimations()")
        for time in ([0,.34,.86,1.21,3.96,12] if file.endswith("html") else [0]):
            page.evaluate("t=>document.getElementById('ride').setCurrentTime(t)",time)
            page.wait_for_timeout(45)
            page.screenshot(path=out/f"{file}-{time}.png")
        assert not errors,errors
        print(file, "paths",page.locator("path").count(), flush=True)
        if file.endswith("html"):
            assert (out/f"{file}-0.png").read_bytes()==(out/f"{file}-12.png").read_bytes()
        page.evaluate("document.getElementById('ride').unpauseAnimations()")
        page.mouse.click(735,320)
        page.wait_for_function("window.peak && peak()>.02",timeout=4000)
        assert page.locator('#note').get_attribute("aria-pressed")=='true'
        print("Audio peak",page.evaluate("peak()"),flush=True)
        page.keyboard.press('m')
        page.wait_for_timeout(250)
        assert page.evaluate('peak()')<.0001
        page.locator('#note').click()
        page.wait_for_function("peak()>.02",timeout=3000)
        page.keyboard.press("Space")
        page.wait_for_timeout(220)
        assert page.evaluate('peak()')<.0001
        if file.endswith("html"):
            page.keyboard.press("Space")
            page.wait_for_timeout(350)
            page.keyboard.press("Space")
            gettime="document.getElementById('ride').getCurrentTime()"
            t=page.evaluate(gettime)
            page.wait_for_timeout(90)
            assert t>12 and page.evaluate(gettime)==t
            page.keyboard.press("f")
            page.wait_for_function('!!document.fullscreenElement')
            page.keyboard.press("f")
            page.wait_for_function('!document.fullscreenElement')
            page.set_viewport_size({"width":390,"height":844})
            bounds=page.locator('#ride').bounding_box()
            assert bounds["width"]==390 and abs(bounds["height"]-219.375)<.1
        assert not errors,errors
        page.close()
    b.close()
