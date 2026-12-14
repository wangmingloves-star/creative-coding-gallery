const fs = require('node:fs');
const path = require('node:path');
process.chdir(__dirname);
require('./bike.js');
require('./rider.js');
require('./pose.js');
const read = f => fs.readFileSync(f,'utf8');
const asset = f => 'data:image/png;base64,' + fs.readFileSync(path.join('assets',f+'.png')).toString('base64');
const pose = ridePose(0);
const rider = makeRider(pose,asset('rider'));
const b = makeBike();
const gulls = Array.from({length:6},(_,i)=>
  `<g id="gull${i}" opacity="0"><path fill="#3a4549"/><path fill="#626369"/><path d="M-9 1L-13 -3L-4 -1Q0 -5 8 0L13 1L9 2Q4 6 -5 3Z" fill="#424444"/><path d="M-5 0Q0 -5 8 0L4 1Z" fill="#e9d7b5"/></g>`).join('');
const svg = `<svg id="ride" xmlns="http://www.w3.org/2000/svg" xmlns:xhtml="http://www.w3.org/1999/xhtml" viewBox="0 0 1600 900" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block;background:#101820;overflow:hidden" role="img" aria-labelledby="sceneTitle sceneDesc">
<title id="sceneTitle">鹈鹕的海岸骑行</title>
<desc id="sceneDesc">夕阳下，一只白鹈鹕把翼尖搭在车把上，踩着一辆深青色复古自行车，沿海边木栈道向右骑行。点击或按空格键暂停和继续。</desc>
<defs>
${b.defs}
${rider.defs}
<linearGradient id="boardColour" x1="0" x2="1" y1="0" y2=".2">
<stop stop-color="#856c5e"/><stop offset=".48" stop-color="#b69271"/><stop offset="1" stop-color="#edba82"/>
</linearGradient>
<pattern id="boards" patternUnits="userSpaceOnUse" width="130" height="195">
<path stroke="#61402f" stroke-width="3" d="M1 0V195"/><path stroke="#ffd89b" stroke-width="2" d="M128 0V195"/>
</pattern>
<radialGradient id="contact">
<stop stop-color="#1e1719" stop-opacity=".96"/><stop offset=".42" stop-color="#221a1e" stop-opacity=".65"/><stop offset="1" stop-color="#22191c" stop-opacity="0"/>
</radialGradient>
<radialGradient id="glass" r=".7" cx=".52" cy=".47">
<stop offset=".48" stop-color="#231e28" stop-opacity="0"/>
<stop offset="1" stop-color="#2c1d22" stop-opacity=".18"/>
</radialGradient>
<radialGradient id="honey">
<stop stop-color="#ffc05a" stop-opacity=".34"/><stop offset="1" stop-color="#e88e4e" stop-opacity="0"/>
</radialGradient>
<filter id="penumbra" x="-40%" y="-50%" width="180%" height="200%" color-interpolation-filters="sRGB">
<feGaussianBlur stdDeviation="4 1.6"/>
</filter>
<filter id="haze" color-interpolation-filters="sRGB">
<feGaussianBlur stdDeviation=".5"/>
</filter>
</defs>
<image id="landscape" href="${asset('coast')}" x="-16" width="1632" height="760.06" preserveAspectRatio="none"/>
<g id="skyBirds" filter="url(#haze)">${gulls}</g>
<g id="simpleDeck"><rect y="721" width="1600" height="180" fill="url(#boardColour)"/>
<rect y="721" width="1600" height="180" fill="url(#boards)"/></g>
<foreignObject width="1600" height="456" y="444" pointer-events="none">
<canvas xmlns="http://www.w3.org/1999/xhtml" id="surf" style="display:block;width:1600px;height:456px" width="1600" height="456"></canvas>
</foreignObject>
<g id="cyclist" transform="${pose.tx.cyclist}">
  <ellipse cx="715" cy="822" rx="499" ry="17" fill="url(#contact)" opacity=".46"/>
  <g filter="url(#penumbra)" opacity=".55" fill="#30242a" stroke="#30242a" stroke-width="13">
    <g transform="matrix(1 0 1.59 -.225 -1303.8 1004.5)">
      <g fill="none" stroke-width="26">
        <circle cx="485" cy="655" r="159"/><circle cx="1055" cy="655" r="159"/>
        <path d="M485 655L686 515L735 658H485 M735 658L948 498L1055 655 M922 427L949 502 M680 515L950 462 M679 520L645 444"/>
      </g>
      <ellipse cx="658" cy="448" rx="71" ry="21"/>
      <path d="M636 451L423 380Q529 236 699 221L958 327L1015 418L768 378L702 453Z"/>
    </g>
  </g>
  ${[485,1055].map(x=>`<ellipse cx="${x}" cy="820" rx="79" ry="7" fill="url(#contact)"/><ellipse cx="${x}" cy="820" rx="28" ry="3" fill="url(#contact)"/>`).join('')}
  ${b.far}${rider.far}${b.frame}${b.front}${rider.near}${rider.body}
</g>
<ellipse cx="1450" cy="338" rx="490" ry="428" fill="url(#honey)" opacity=".42" style="mix-blend-mode:screen" pointer-events="none"/>
<rect width="1600" height="900" fill="url(#glass)" pointer-events="none"/>
`;
const script = ['assets/deck.js','pose.js','ocean.js','play.js'].map(read).join('\n');
const html = read('page.html').replace('<!--scene-->',()=>svg+'</svg>').replace('/*animation*/',()=>script);
fs.writeFileSync('index.html',html);
fs.writeFileSync('pelican.svg','<?xml version="1.0" encoding="UTF-8"?>\n'+svg+'<script><![CDATA[\n'+script+'\n]]></script>\n</svg>\n');
