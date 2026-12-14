// Build two independent, self-contained versions of the same SVG scene.
const fs=require('node:fs');
process.chdir(__dirname);
for(const mod of ['paint','island','sky','shore','cycle','pelican'])require('./'+mod+'.js');
const pier=pierArt();
const shade=paint(({oval,line,rect})=>{
  oval(136,166,87,4,'#b35752');oval(131,167,56,2,'#9e4950');
  for(const x of [98,205]){
    oval(x-7,165,19,2,'#804357');oval(x,165,10,1,'#422e4c');
  }
  line(87,169,176,169,'#e08655');rect(183,167,8,1,'#ec8b53');
});
const rider=moving(shade+cycleArt()+birdArt(),144,6,(_,a)=>[3*Math.sin(a),0]);
const musicButton=`<g id="note" transform="translate(297 5)" role="button" tabindex="0" aria-pressed="false" visibility="hidden" style="cursor:pointer">
<title id="noteTitle">开启音乐（M）</title>
<path fill="#302343" d="M2 0H15V2H17V14H15V16H2V14H0V2H2Z"/>
<path fill="#ffe6a7" d="M2 1H15V2H16V14H15V15H2V14H1V2H2Z"/>
<path fill="#423265" d="M3 2H14V3H15V13H14V14H3V13H2V3H3Z"/>
<path fill="#fff5cc" d="M7 4H9V5H11V6H12V8H11V7H9V6H8V11H7V12H4V11H3V10H4V9H7Z"/>
<path id="quiet" fill="#ff8b7c" d="M10 8H11V9H12V8H13V9H12V10H13V11H12V10H11V11H10V10H11V9H10Z"/>
<g id="playing" visibility="hidden" fill="#6fffe1">
<path d="M10 9H11V12H10Z"/><path d="M12 7H13V12H12Z"/>
</g></g>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" id="ride" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" role="group" aria-labelledby="title desc">
<title id="title">像素海岸 · 鹈鹕骑行记</title>
<desc id="desc">夕阳、灯塔和浪花映着一只白鹈鹕。它系着随风飘扬的红围巾，骑着装满鲜花的青绿色自行车沿海边前进。</desc>
${skyArt()}${shoreArt()}${pier.floor}${rider}${pier.flowers}${musicButton}`;
const audio=['score.js','audio.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
if(/NaN|undefined|Infinity/.test(svg))throw Error('Invalid number or colour in pixel artwork');
fs.writeFileSync('../pixel.svg','<?xml version="1.0" encoding="UTF-8"?>\n'+svg+'<script><![CDATA[\n'+audio+'\n]]></script></svg>');
fs.writeFileSync('../pixel.html',fs.readFileSync('player.html','utf8').replace('<!--scene-->',()=>svg+'</svg>').replace('/*soundtrack*/',()=>audio));
console.log('Wrote pixel.svg and pixel.html. SVG length',svg.length);
