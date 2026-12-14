// node src/build.js builds both standalone offline players from the same sources.
const fs=require('node:fs');
const path=require('node:path');
const Type=require('./letters.js');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const write=(name,source)=>fs.writeFileSync(path.join(__dirname,'..',name),source,'utf8');
const svg='http://www.w3.org/2000/svg',html='http://www.w3.org/1999/xhtml';
const title='Coast Drive · 像素海岸公路';
const icons={
  pause:'<path d="M7 6h4v11H7zm7 0h4v11h-4z"/>',
  play:'<path d="M8 5h2v1h2v2h3v1h2v2h2v2h-2v2h-2v1h-3v2h-2v1H8z"/>',
  full:'<path d="M5 5h6v2H7v4H5zm9 0h6v6h-2V7h-4zM5 13h2v4h4v2H5zm13 0h2v6h-6v-2h4z"/>',
  exit:'<path d="M5 9h4V5h2v6H5zm9-4h2v4h4v2h-6zM5 13h6v6H9v-4H5zm9 0h6v2h-4v4h-2z"/>',
  sound:'<path d="M9 7h4V6h3V5h2v11h-1v1h-4v-1h-1v-2h1v-1h3V9h-3v1h-2v8h-1v1H6v-1H5v-2h1v-1h3z"/>',
  mute:'<path d="M5 10h3V9h1V8h1V7h1V6h2v12h-2v-1h-1v-1H9v-1H8v-1H5z"/><path fill="#ff9977" d="M15 9h2v2h1V9h2v2h-1v2h1v2h-2v-2h-1v2h-2v-2h1v-2h-1z"/>',
  day:'<path fill="#ffdd52" d="M11 4h2v3h-2zm0 13h2v3h-2zM4 11h3v2H4zm13 0h3v2h-3zM6 6h2v2H6zm10 0h2v2h-2zM6 16h2v2H6zm10 0h2v2h-2zM10 8h4v1h1v1h1v4h-1v1h-1v1h-4v-1H9v-1H8v-4h1V9h1z"/><path fill="#fff8b8" d="M10 10h3v1h-2v2h-1z"/>',
  sunset:'<path fill="#ffa544" d="M11 5h2v3h-2zM5 8h2v2H5zm12 0h2v2h-2zM10 10h4v1h2v2h1v1H7v-1h1v-2h2z"/><path fill="#ff7965" d="M4 15h16v1H4zm3 2h10v1H7zm3 2h4v1h-4z"/>',
  night:'<path fill="#cde9ff" d="M9 5h4v1h-2v2h-1v5h2v2h5v-1h2v1h-1v2h-2v1h-2v1H9v-1H7v-2H5V9h1V7h2V6h1z"/><path fill="#ffdc54" d="M16 5h1v2h2v1h-2v2h-1V8h-2V7h2z"/>'
};
function button(id,label,a,b='',key=''){
  return `<button id="${id}" type="button" title="${label}" aria-label="${label}" ${key?'data-drive="'+key+'"':''}>
    <svg xmlns="${svg}" viewBox="0 0 24 25" shape-rendering="crispEdges" fill="#fffbe4" aria-hidden="true">
    <path fill="#101a43" d="M3 0h18v1h2v2h1v19h-1v2h-2v1H3v-1H1v-2H0V3h1V1h2z"/>
    <path fill="#4478ac" d="M3 1h18v1h1v1h1v18h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1z"/>
    <path class="rim" fill="#fff9da" d="M3 1h18v1h1v1h1v17h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1z"/>
    <path class="surface" fill="#17305c" d="M4 2h16v1h1v1h1v15h-1v1h-1v1H4v-1H3v-1H2V4h1V3h1z"/>
    <path fill="#31548a" d="M4 2h16v1h1v1H3V3h1Z"/>
    <g class="normal">${a}</g>${b?'<g class="alternate">'+b+'</g>':''}</svg></button>`;
}
function arrow(id,label,deg){
  const icon=`<path transform="rotate(${deg} 12 12)" d="M11 6h2v1h1v1h1v1h1v1h1v1h1v2h-4v5h-4v-5H6v-2h1v-1h1V9h1V8h1V7h1z"/>`;
  return button(id,label,icon,'',id);
}
function tach(){
  return Array.from({length:18},(_,i)=>`<path fill="${i>15?'#ff5641':i>12?'#ff9629':i>5?'#ffda31':'#fff379'}" d="M${3+i*4} 17h3l-1 4h-3z"/>`).join('');
}
const layout=`<main xmlns="${html}" id="app" lang="zh-CN" data-theme="day">
  <canvas id="scene" aria-label="红色跑车沿海岸公路行驶，使用方向键或 WASD 驾驶。空格暂停，H 隐藏界面。"></canvas>
  ${Type.logo()}
  <nav id="menu" aria-label="画面和声音">
    ${button('light','晴天 · 切换到日落 (T)',Object.keys(icons).slice(-3).map(k=>'<g class="'+k+'">'+icons[k]+'</g>').join(''))}
    ${button('music','开启音乐与引擎声 (M)',icons.mute,icons.sound)}
    ${button('screen','全屏 (F)',icons.full,icons.exit)}
    ${button('pause','暂停 (空格)',icons.pause,icons.play)}
  </nav>
  <div id="telemetry">
    <svg xmlns="${svg}" viewBox="0 0 76 24" shape-rendering="crispEdges" role="img" aria-label="车速">
      <g id="speed" transform="scale(1.2)">${Type.speed(88)}</g>
      <g id="unit" transform="translate(28 8)">
        <path fill="#fffadb" stroke="#111d42" stroke-width="2" paint-order="stroke" d="M1 0h1v2h1V1h1V0h1v2H4v1h1v2H4V4H3V3H2v2H1zM6 0h1v1h1v1h1V1h1V0h1v5h-1V3H9v1H8V3H7v2H6zM12 5V4h1V2h1V0h1v2h-1v2h-1v1zM16 0h1v2h2V0h1v5h-1V3h-2v2h-1z"/>
      </g>
      <path fill="#111c41" d="M2 16h73l-2 7H0z"/>
      <g id="tach">${tach()}</g>
    </svg>
  </div>
  <div id="controls" role="group" aria-label="驾驶控制">
    ${arrow('left','向左 (A)',-90)}${arrow('up','加速 (W)',0)}
    ${arrow('down','刹车 (S)',180)}${arrow('right','向右 (D)',90)}
  </div>
  <div id="freeze" hidden="hidden">
    <section aria-label="已暂停">
      <svg xmlns="${svg}" viewBox="0 0 65 12" shape-rendering="crispEdges" role="img" aria-label="PAUSED">${Type.pause()}</svg>
      <div id="mileage"></div>
      <p>方向键 / WASD 驾驶　·　C 恢复巡航</p>
      <p>M 音乐　·　T 天色　·　H 隐藏界面</p>
      <div id="actions"><button id="restart">重新出发</button><button id="cruise">自动巡航</button><button id="resume">继续驾驶</button></div>
    </section>
  </div>
  <div id="notice" role="status"></div>
</main>`;
const css=read('style.css');
const code=['letters','sky','art','plants','car','road','audio','drive'].map(x=>read(x+'.js')).join('\n');
if(code.includes(']]>')||code.includes('</script>'))throw Error('Invalid inline script');
write('index.html',`<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
<title>${title}</title><style>${css}</style></head>
<body>${layout}<script>${code}</script></body></html>`);
write('CoastDrive.svg',`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="${svg}" width="100%" height="100%" role="group" aria-label="${title}">
<title>${title}</title>
<style><![CDATA[${css}]]></style>
<foreignObject x="0" y="0" width="100%" height="100%">${layout}</foreignObject>
<script><![CDATA[${code}]]></script>
</svg>`);
console.log('Built index.html and CoastDrive.svg');
