"""Capture the real HTML animation at a fixed frame rate, without player chrome."""
from pathlib import Path
from subprocess import Popen,PIPE
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
fps=30
frames=8*fps
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True,args=["--enable-unsafe-swiftshader","--disable-background-networking"])
    page=browser.new_page(viewport={"width":1600,"height":900},reduced_motion="reduce",offline=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((root/'index.html').as_uri())
    page.add_style_tag(content='nav{display:none!important}')
    page.wait_for_timeout(700)
    video=Popen(['ffmpeg','-loglevel','error','-n','-f','image2pipe','-framerate',str(fps),'-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','fast','-movflags','+faststart',str(root/'pelican.mp4')],stdin=PIPE)
    try:
        for i in range(frames):
            page.evaluate("t=>drawRide(t)",i/fps)
            data=page.screenshot(type="jpeg",quality=97)
            if i==0:
                (root/'test'/'poster.jpg').write_bytes(data)
            video.stdin.write(data)
            assert not errors,errors
            if i%60==0:
                print(i,'/',frames,flush=True)
    finally:
        video.stdin.close()
        status=video.wait()
        browser.close()
    assert status==0,status
