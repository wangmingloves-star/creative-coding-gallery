"""Run with Python, Playwright and Chrome. The players themselves need only a browser."""
from pathlib import Path
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SPEED = "parseInt(document.getElementById('telemetry').getAttribute('aria-label'))"
READY = "document.getElementById('telemetry').hasAttribute('aria-label')"
IMAGE = "document.getElementById('scene').toDataURL()"
SETUP = """
const nativeConnect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function(dst,...args) {
  if(dst instanceof AudioDestinationNode) {
    let meter=this.context.createAnalyser();
    nativeConnect.call(this,meter);
    window.peak=()=>{
      const a=new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(a);
      return Math.max(...a.map(Math.abs));
    };
  }
  return nativeConnect.call(this,dst,...args);
};
"""
def check_vehicle(page):
    # Check the body, below the windows and above the tyres, for rendering gaps.
    problems = page.evaluate("""()=>{
        const a = document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
        a.width=181;a.height=71;
        const c=a.getContext('2d',{willReadFrequently:true}),bad=[];
        for(const theme of ['day','sunset','night']){
          for(const brake of [false,true]) for(let t=-10;t<=10;t++){
            c.clearRect(0,0,181,71);
            drawCoupe(c,90.5,68,133,t/10,brake,1,theme);
            const pixels = c.getImageData(0,0,181,71).data;
            for(let y=0;y<71;y++){
              const opaque=x=>pixels[(y*181+x)*4+3];
              if(opaque(0)||opaque(180))bad.push(['sides',t,y]);
              let start=0,end=180;
              while(start<181&&!opaque(start)) start++;
              while(end>0&&!opaque(end)) end--;
              if((y===0||y===70)&&start<181)bad.push(['clipped',t,y]);
              if(y>=25&&y<=54){
                if(end-start<92)bad.push(['width',t,y]);
                for(let x=start;x<end;x++)if(!opaque(x))bad.push(['gap',t,x,y]);
              }
            }
          }
        }
        return bad;
    }""")
    assert not problems,problems[:10]

def monitor(page,errors):
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("request",lambda r: errors.append(r.url) if r.url.startswith(("http:","https:")) else None)
    page.set_default_timeout(5000)

def desktop(browser,file):
    errors=[]
    page=browser.new_page(offline=True,viewport={"width":1440,"height":810})
    monitor(page,errors)
    page.add_init_script(SETUP)
    page.goto(file.as_uri())
    page.wait_for_function(READY)
    assert not page.locator("#poster").count()
    check_vehicle(page)
    page.keyboard.down("w")
    page.wait_for_function(SPEED+">108")
    page.keyboard.up("w")
    page.keyboard.down("ArrowLeft")
    page.wait_for_selector("#left.active")
    page.wait_for_timeout(230)
    page.keyboard.up("ArrowLeft")
    page.wait_for_selector("#left.active",state="detached")
    page.keyboard.down("ArrowDown")
    page.wait_for_function(SPEED+"===0")
    page.keyboard.up("ArrowDown")
    page.keyboard.press("c")
    page.wait_for_function(SPEED+">45")
    page.locator("#light").click()
    assert page.locator("#app").get_attribute("data-theme")=="sunset"
    page.keyboard.press("t")
    assert page.locator("#app").get_attribute("data-theme")=="night"
    page.locator("#music").click()
    page.wait_for_function("window.peak && peak()>.01")
    page.keyboard.press("Space")
    page.wait_for_selector("#freeze")
    page.wait_for_timeout(270)
    still=page.evaluate(IMAGE)
    page.wait_for_timeout(130)
    assert still==page.evaluate(IMAGE) and page.evaluate("peak()")<.0001
    page.locator("#resume").click()
    page.wait_for_function("peak()>.01")
    assert page.evaluate(IMAGE)!=still
    page.keyboard.press("m")
    page.wait_for_function("peak()<.0001")
    page.keyboard.press("h")
    assert not page.locator("#menu").is_visible()
    page.locator("#scene").click()
    page.wait_for_selector("#menu")
    page.keyboard.press("f")
    page.wait_for_function("!!document.fullscreenElement")
    page.locator("#screen").click()
    page.wait_for_function("!document.fullscreenElement")
    page.locator("#pause").click()
    page.locator("#restart").click()
    page.wait_for_selector("#freeze",state="hidden")
    assert 86<=page.evaluate(SPEED)<=92
    for w,h in [(1920,1080),(1280,720),(970,420),(844,390),(768,1024),(390,844),(320,568)]:
        page.set_viewport_size({"width":w,"height":h})
        page.wait_for_timeout(95)
        assert page.evaluate("""()=>{
            const r = id=>document.getElementById(id).getBoundingClientRect();
            const boxes=['logo','menu','telemetry','left','right','up','down'].map(r);
            const fits = b=>b.left>=0&&b.right<=innerWidth+.1&&b.top>=0&&b.bottom<=innerHeight+.1;
            return boxes.every(fits)&&r('logo').right<r('menu').left &&
              (r('telemetry').right<r('left').left||r('telemetry').bottom<r('left').top);
        }"""),(file,w,h)
    assert not errors,errors
    page.close()
    print(file.name,"126 car poses, offline keyboard, pause, sound, fullscreen and 7 layouts OK",flush=True)

def touch(browser,file):
    errors=[]
    page=browser.new_page(offline=True,has_touch=True,is_mobile=True,viewport={"width":390,"height":844})
    monitor(page,errors)
    page.goto(file.as_uri())
    page.wait_for_function(READY)
    cdp=page.context.new_cdp_session(page)
    def finger(key,n):
        box=page.locator("#"+key).bounding_box()
        return dict(x=box["x"]+box["width"]/2,y=box["y"]+box["height"]/2,id=n)
    cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[finger("up",1),finger("left",2)]})
    page.wait_for_function("document.querySelectorAll('#controls .active').length===2")
    page.wait_for_function(SPEED+">93")
    cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    page.wait_for_function("document.querySelectorAll('#controls .active').length===0")
    page.locator("#pause").tap()
    page.locator("#cruise").tap()
    page.wait_for_selector("#freeze",state="hidden")
    assert not errors,errors
    page.close()
    print(file.name,"mobile multi-touch OK",flush=True)

def main():
    svg=ROOT/"CoastDrive.svg"
    tree=ElementTree.parse(svg)
    assert tree.find(".//*[@id='poster']") is not None
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True)
        for file in (ROOT/"index.html",svg):
            desktop(browser,file)
            touch(browser,file)
        page=browser.new_page(java_script_enabled=False,offline=True)
        page.goto(svg.as_uri())
        assert page.locator("#poster path").count()>1000
        assert len(page.screenshot())>30000
        print("No-script SVG vector preview OK")
        browser.close()

if __name__=="__main__":
    main()
