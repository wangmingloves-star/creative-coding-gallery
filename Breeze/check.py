"""Offline Chrome proofs and playback tests for the standalone HTML."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent
proof = base / 'proof'
proof.mkdir(exist_ok=True)
film = (base.parent / '借风去海边.html').as_uri()


def stills(page, times):
    for t in times:
        if t.startswith('phone'):
            page.set_viewport_size({'width': 390, 'height': 844})
        elif t == 'square':
            page.set_viewport_size({'width': 900, 'height': 900})
        else:
            page.set_viewport_size({'width': 1600, 'height': 900})
        at=t.removeprefix('phone').removeprefix('night')
        page.goto(film + ('?night&at=' if 'night' in t else '?at=') + (at if at and at[-1].isdigit() else '0'))
        page.evaluate("document.querySelector('nav').hidden=true")
        page.screenshot(path=str(proof / f'{t}.jpg'),quality=95)
        print('Captured',t,flush=True)


def check_poses(page):
    page.set_viewport_size({'width': 1200, 'height': 1134})
    code = 'const night=false;\n'+'\n'.join((base / f'{file}.js').read_text('utf-8')
                     for file in ['paint', 'bicycle', 'pelican', 'wings'])
    page.set_content('<body style="background:#6bc8ed;margin:0"><canvas width=1200 height=1134></canvas><script>' + code + """
        let c=document.querySelector('canvas').getContext('2d');
        [-1.45,-.5,0,1.2,2.6,4.1].forEach((phase,i)=>pelican(c,{x:280+i%2*600,y:197+Math.floor(i/2)*378,
         angle:-.02,size:.49,t:2,q:0,nod:0,wind:0,power:i===2?.1:.96,look:0,beat:phase,bank:0}));
        </script>""")
    page.screenshot(path=str(proof / 'pose.png'))


def survey(page):
    page.set_viewport_size({'width':1440,'height':1080})
    markup=(base.parent/'借风去海边.html').read_text('utf8')
    page.emulate_media(reduced_motion='reduce')
    page.set_content(markup.replace('resize(); sync();',"""
      window.removeEventListener('resize',resize);
      window.drawTest={scene,position,pelican,setSize(w,h){W=w;H=h},light(on){night=on}};
    """))
    page.evaluate("""() => {
      const stage=document.querySelector('canvas'); stage.width=1440;stage.height=1080;
      document.querySelector('nav').hidden=true;
      const ctx=stage.getContext('2d');
      drawTest.setSize(1600,900);
      for(let i=0;i<16;i++){
        const t=[0,1.76,2.64,2.86,3.3,4.5,7.85,8.5,9.05,9.33,10.5,13.6,16.8,18.22,20.5,23][i];
        const shot=document.createElement('canvas'); shot.width=360;shot.height=202;
        drawTest.scene(shot.getContext('2d'),t,.225);
        ctx.drawImage(shot,i%4*360,Math.floor(i/4)*202);
      }
    }""")
    page.screenshot(path=str(proof/'survey.jpg'),quality=95,clip={'x':0,'y':0,'width':1440,'height':808})
    diffs=page.evaluate("""() => {
      const el=document.createElement('canvas');el.width=960;el.height=540;
      const ctx=el.getContext('2d',{willReadFrequently:true,alpha:false});
      const shot=t=>{
        drawTest.scene(ctx,t,.6);
        return ctx.getImageData(0,0,960,540).data;
      };
      const compare=(a,b)=>{
        let sum=0, count=0, peak=0;
        for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);sum+=d;peak=Math.max(peak,d);if(d)count++}
        return [sum/a.length,count,peak]
      }
      const first=shot(0), end=shot(24);
      const deltas=[compare(first,end),compare(shot(23.9999),shot(0.0001)),
        compare(shot(23.98),first),compare(first,shot(.02))];
      drawTest.light(true);
      deltas.push(compare(shot(0),shot(24)));
      drawTest.light(false);
      return deltas;
    }""")
    print('Seam deltas, mean / count / max',diffs,flush=True)
    bounds=page.evaluate("""() => {
      const results=[];
      for(const [w,h] of [[1600,900],[1180,2554],[1180,900],[1440,900]]) {
        const el=document.createElement('canvas');el.width=w/5;el.height=h/5;
        const ctx=el.getContext('2d',{willReadFrequently:true}); ctx.scale(.2,.2);
        drawTest.setSize(w,h);
        for(let i=0;i<24*10;i++){
          ctx.clearRect(0,0,w,h);
          drawTest.pelican(ctx,drawTest.position(i/10));
          const X=el.width,Y=el.height;
          const hit=[[0,0,X,1],[0,0,1,Y],[X-1,0,1,Y],[0,Y-1,X,1]].findIndex(r=>ctx.getImageData(...r).data.some(v=>v>0));
          if(hit!==-1)results.push({w,h,hit,t:i/10});
        }
      }
      return results;
    }""")
    print('Sampled 960 poses. Edge contacts',len(bounds),bounds[:12],flush=True)
    assert not bounds and diffs[0][1]==0 and diffs[-1][1]==0
    assert diffs[1][0]<min(diffs[2][0],diffs[3][0])


def playback(page):
    page.set_default_timeout(6500)
    page.add_init_script("""{
      const Base=window.AudioContext;
      window.AudioContext=class extends Base{
        constructor(...args){ super(...args); window.qaAudio=this;
          this.createGain=()=>{
            const gain=super.createGain();
            if(!window.level) {
              window.level=this.createAnalyser(); gain.connect(window.level);
            }
            return gain;
          };
        }
      }
    }""")
    page.goto(film)
    assert page.locator('#play').get_attribute('aria-label') == '暂停'
    page.screenshot(path=str(proof / 'ui.jpg'),quality=94)
    fps=page.evaluate("""()=>new Promise(resolve=>{
      let n=0, start=0;
      const count = ms=> {
        if(!start) start=ms;
        if(ms-start>1200)resolve(Math.round(n*1000/(ms-start)));
        else {n++;requestAnimationFrame(count)}
      };
      requestAnimationFrame(count)
    })""")
    print('Headless frame rate at 1600 x 900',fps,flush=True)
    page.keyboard.press('Space')
    def frame():
        return page.locator('canvas').evaluate('e=>e.toDataURL("image/jpeg",.6)')
    a=frame()
    page.wait_for_timeout(200)
    assert frame()==a
    page.locator('#time').click()
    assert page.locator('#time').get_attribute('aria-pressed')=='true'
    assert frame()!=a
    page.keyboard.press('t')
    assert page.locator('#time').get_attribute('aria-pressed')=='false'
    assert page.locator('#play').get_attribute('aria-label')=='播放'
    print('Switched lighting back and forth while paused',flush=True)
    page.keyboard.press('Space')
    page.wait_for_timeout(400)
    assert frame()!=a
    print('Pause and resume OK',flush=True)
    page.locator('#sound').click()
    page.wait_for_function('window.qaAudio && qaAudio.state==="running"')
    page.wait_for_function("""() => {
        let a=new Float32Array(level.fftSize);level.getFloatTimeDomainData(a);
        return Math.max(...a)>.0001;
    }""")
    page.locator('#lift').click()
    page.wait_for_timeout(1080)
    page.screenshot(path=str(proof/'lift.jpg'), quality=92)
    page.keyboard.press('Space')
    page.wait_for_function('qaAudio.state==="suspended"')
    page.mouse.click(810,450)
    page.wait_for_function('qaAudio.state==="running"')
    page.keyboard.press('m')
    page.wait_for_function('qaAudio.state==="suspended"')
    print('Live sound, boost, suspension, resume, mute OK',flush=True)
    page.locator('#screen').click()
    page.wait_for_function('!!document.fullscreenElement')
    page.keyboard.press('f')
    page.wait_for_function('!document.fullscreenElement')
    print('Fullscreen OK',flush=True)
    with page.expect_download(timeout=17000) as info:
        page.locator('#photo').click()
    png=info.value.path().read_bytes()
    assert png[:8]==b'\x89PNG\r\n\x1a\n'
    assert int.from_bytes(png[16:20],'big')==3200
    assert int.from_bytes(png[20:24],'big')==1800
    print('PNG download OK',info.value.suggested_filename,flush=True)
    page.emulate_media(reduced_motion='reduce')
    page.set_viewport_size({'width':390,'height':844})
    page.goto(film)
    assert page.locator('#play').get_attribute('aria-label')=='播放'
    page.screenshot(path=str(proof/'phone-ui.jpg'),quality=94)
    page.locator('#play').tap()
    assert page.locator('#play').get_attribute('aria-label')=='暂停'
    page.wait_for_function("document.querySelector('main').classList.contains('quiet')")
    print('Reduced motion and idle state OK',flush=True)
    page.set_viewport_size({'width':1280,'height':720})
    page.goto(film+'?at=24')
    seam=frame()
    print('24 s',page.locator('canvas').evaluate('e=>[e.width,e.height]'),len(seam),flush=True)
    page.goto(film+'?at=0')
    print('0 s',page.locator('canvas').evaluate('e=>[e.width,e.height]'),len(frame()),flush=True)
    assert seam==frame()
    print('Loop endpoints identical',flush=True)


if __name__ == '__main__':
    with sync_playwright() as p:
        flags=['--disable-background-networking']
        if 'survey' in sys.argv:
            # Avoid GPU / CPU gradient dithering differences in pixel tests.
            flags+=['--disable-gpu']
        browser = p.chromium.launch(channel='chrome', headless=True, args=flags)
        print('Chrome', browser.version, flush=True)
        page = browser.new_page(viewport={'width': 1600, 'height': 900}, offline=True, has_touch=True)
        errors = []
        def report(e):
            print(e.stack, flush=True)
            errors.append(e.stack)
        page.on('pageerror', report)
        page.on('console', lambda m: print(m.type, m.text[:500],flush=True) if m.type in ('error','warning') else None)
        if 'pose' in sys.argv:
            check_poses(page)
        elif 'survey' in sys.argv:
            survey(page)
        elif len(sys.argv)>1:
            stills(page,sys.argv[1:])
        else:
            playback(page)
        browser.close()
        assert not errors, errors
