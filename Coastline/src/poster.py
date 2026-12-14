"""Give the standalone SVG a real path-based cover in viewers without scripting."""
from pathlib import Path
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "CoastDrive.svg"
# Coalesce scanline runs from the actual first frame. No embedded bitmaps.
TRACE = """() => {
  renderFrame(1);
  const c = document.getElementById('scene');
  const {width:w,height:h} = c;
  const a = c.getContext('2d').getImageData(0,0,w,h).data;
  const buckets = new Map();
  function colour(i){
    return (a[i*4]<<16)+(a[i*4+1]<<8)+a[i*4+2];
  }
  for(let y=0;y<h;y++) {
    let x=0;
    while (x<w){
      let start=x, color=colour(y*w+x);
      while (x<w && colour(y*w+x)===color) x++;
      const s=`M${start} ${y}h${x-start}v1h${start-x}Z`;
      buckets.set(color,(buckets.get(color)||'')+s);
    }
  }
  let paths='';
  for(const [col,d] of buckets)paths+=`<path fill="#${col.toString(16).padStart(6,'0')}" d="${d}"/>`;
  return `<svg id="poster" width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" pointer-events="none">${paths}</svg>`;
}"""

def bake():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(offline=True, viewport={"width": 1440, "height": 810})
        page.add_init_script("window.requestAnimationFrame = cb => window.renderFrame = cb")
        page.goto((ROOT / "index.html").as_uri())
        cover = page.evaluate(TRACE)
        browser.close()
    source = OUTPUT.read_text(encoding="utf-8")
    prefix = source.split("</foreignObject>")[0]
    script = source[source.index("<script><![CDATA["):]
    document = prefix + '</foreignObject>\n' + cover + '\n' + script
    ElementTree.fromstring(document)
    OUTPUT.write_text(document, encoding="utf-8")
    print(f"Vector preview baked from {cover.count('<path')} colour layers.")

if __name__ == "__main__":
    bake()
