"""Build the public-only directory from the self-contained instrument."""
import base64
from hashlib import sha256
from pathlib import Path
import re
here = Path(__file__).resolve().parent
public = here / 'public'
public.mkdir(exist_ok=True)
page = (here.parent / '星弦.html').read_text(encoding='utf-8')
page = page.replace('<title>星弦 · GPT-6.3 Astra</title>', '''<title>星弦 · 七颗星，一件乐器</title>
<meta name="description" content="点亮七颗星，滑过琴弦，或按数字键 1–7。用星光弹出你的旋律。">
<meta property="og:title" content="星弦 · 七颗星，一件乐器">
<meta property="og:type" content="website">
<meta property="og:description" content="星星会唱歌吗？轻触星光，听听它的回答。">
<link rel="icon" href="/star.svg" type="image/svg+xml">''')
page = page.replace('new AudioContext()', 'new (window.AudioContext || window.webkitAudioContext)()')
page = page.replace("if(context.state==='suspended')","if(context.state==='suspended'||context.state==='interrupted')")
scripts = re.findall(r'<script>(.*?)</script>',page,re.S)
assert len(scripts) == 1
digest = base64.b64encode(sha256(scripts[0].encode()).digest()).decode()
headers = f"""/*
  Content-Security-Policy: default-src 'none'; script-src 'sha256-{digest}'; style-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
"""
icon = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#06112b"/><path fill="#ffda94" d="M32 3Q34 29 58 32Q34 35 32 61Q30 35 6 32Q30 29 32 3Z"/><circle cx="49" cy="15" r="3" fill="#b1e5ff"/></svg>'''
for name, data in [('index.html',page),('_headers',headers),('star.svg',icon)]:
    (public / name).write_text(data,encoding='utf-8',newline='\n')
assert {p.name for p in public.iterdir()} == {'index.html','_headers','star.svg'}
print('HTML bytes:',len(page.encode()),'SHA-256:',sha256(page.encode()).hexdigest())

