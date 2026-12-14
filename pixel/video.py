"""Sample one 12-second SVG loop at native resolution, with no player controls.
Repeat it for both sections of the score. The integer enlargement preserves pixels.
"""
from pathlib import Path
from subprocess import PIPE, Popen
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
fps=48
duration=12
frames=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--disable-background-networking'])
    page=b.new_page(viewport={'width':320,'height':180},offline=True)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto((root/'pixel.svg').as_uri())
    page.evaluate("""() => {
      document.documentElement.pauseAnimations();
      document.getElementById('note').style.display='none';
    }""")
    for i in range(fps*duration):
        page.evaluate('t=>document.documentElement.setCurrentTime(t)',(i+.125)/fps)
        frames.append(page.screenshot(type='png'))
        if i%144==0:
            print('Rendered',i,'of',fps*duration,flush=True)
    assert not errors,errors
    b.close()
assert len(set(frames))>500
encoder=Popen(['ffmpeg','-nostdin','-n','-v','error','-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','pipe:0',
               '-i',str(root/'pixel-music.wav'),'-vf','scale=1600:900:flags=neighbor,format=yuv420p',
               '-c:v','libx264','-crf','14','-preset','fast','-c:a','aac','-b:a','224k','-movflags','+faststart',
               str(root/'pixel.mp4')],stdin=PIPE)
with encoder.stdin:
    for _ in range(2):
        for frame in frames: encoder.stdin.write(frame)
assert encoder.wait()==0
print('Finished',len(frames)*2,'frames')
