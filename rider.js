globalThis.makeRider = function makeRider(pose, bird) {
  const {tx} = pose;
  let seed = 33129;
  const rnd = () => (seed = seed*16807%2147483647)/2147483647;
  const f = n => n.toFixed(2);
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const group = (id,content) => `<g id="${id}" transform="${tx[id]}">${content}</g>`;
  const gradient = (id,colors,dir='x2="1" y2="0"') => `<linearGradient id="${id}" ${dir}>`+
    colors.split(' ').map(s=>{const [p,c,o=1]=s.split(':');return `<stop offset="${p}%" stop-color="#${c}" stop-opacity="${o}"/>`}).join('')+'</linearGradient>';
  const down = 'x2="0" y2="1"';
  const defs = `
    <image id="plumage" width="1610" height="977" href="${bird}"/>
    <clipPath id="headCut"><path d="M0 0H1610V475H1090L930 361L0 362Z"/></clipPath>
    <clipPath id="chestCut"><path d="M0 358H930L1090 471H1610V977H0Z"/></clipPath>
    ${['far','near'].map(id=>`<clipPath id="${id}Cuff"><path id="${id}Contour" d="${pose.feathers[id]}"/></clipPath>`).join('')}
    ${gradient('rimShade','0:402212:.75 21:604525:.33 48:6f4018:.02 86:e09443:.07 98:ffe2a2:.58 100:ffebb5:.9','x1="0" y1=".23" x2=".93" y2=".72"')}
    <radialGradient id="hock" cx=".72" cy=".46" r=".69">
      <stop stop-color="#f98a29"/><stop offset=".51" stop-color="#d26721"/>
      <stop offset="1" stop-color="#803315" stop-opacity="0"/>
    </radialGradient>
    ${gradient('scales','0:6b2c13 9:8c3e1d 19:b0511e 46:d46a22 72:ef862c 86:ffa239 96:ffd984 100:b95821')}
    ${gradient('burnish','0:442313:.8 27:532613:.22 62:e56318:0 96:8a3108:.3 100:40180a:.56',down)}
    ${gradient('web','0:ffbc58 22:e87522 51:db5519 73:a73c11 92:7d2c16 100:ca5c20',down)}
    ${gradient('toes','0:cf551a 24:f58a2e 39:ffaf44 55:e46a1b 86:ae3910 100:7a250e',down)}
    ${gradient('arm','0:282d2d 10:f2e1bc 22:c7c2b3 40:81878a 59:4d5354 87:34312c 100:a19980',down)}
    <g id="foot">
      <path d="M-39 -11 Q-38 -25 -29 -29 Q-23 -30 -15 -20 Q-2 -17 39 -16 Q56 -16 62 -10 Q55 -8 46 -9 L51 -5 Q30 -7 3 -6 L-23 -5 Q-40 -3 -39 -11Z" fill="url(#web)"/>
      <path d="M-37 -15 Q-25 -20 -10 -16 C7 -12 39 -18 55 -11 Q66 -8 69 -4 Q55 -7 48 -6 Q41 -10 5 -8 Q-11 -7 -32 -7Z" fill="url(#toes)"/>
      <path d="M-35 -14 Q-26 -10 -16 -11 Q12 -16 42 -8 Q50 -8 52 -5 Q45 -3 39 -3 L9 -5 C-1 -6 -33 -3 -38 -8 Q-42 -11 -35 -14" fill="url(#web)"/>
      <path d="M-32 -11 Q-9 -6 12 -9 T51 -5 M-8 -15 C10 -14 51 -20 64 -7" stroke="#ffbf5d" opacity=".61" stroke-width="1.2" fill="none"/>
      <path d="M63 -8q7 0 8 5l-6 -2 M46 -6q7 -2 10 3l-7 -1 M57 -13q7 0 9 3l-7 -1" fill="#663524"/>
      ${repeat(28,i=>`<path d="M${-32+i*3} -15q-1 2 -4 6" stroke="#5a270e" opacity="${f(.09+rnd()*.21)}" stroke-width="${f(.5+rnd()*.6)}"/>`)}
    </g>
    <g id="lowerLeg">
      <path id="legShape" d="M-14 0C-13 -20 13 -19 14 -1Q9 27 10 67 Q9 106 12 120 Q11 128 -5 126Q-12 125 -12 114 C-10 97 -8 30 -14 0Z" fill="url(#scales)"/>
      <use href="#legShape" style="mix-blend-mode:multiply" opacity=".12"/>
      ${repeat(30,i=>{
        const w = f(9+3*Math.exp(-.1*i));
        return `<path d="M-${w} ${i*3.85} q8 ${f(3*rnd()+2)} ${2*w} ${f(rnd()*2-.4)}" opacity="${f(rnd()*.35+.16)}" fill="none" stroke="#6d2d0e" stroke-width="${f(.6+.8*rnd())}"/>
        <path d="M0 ${i*3.85+.46} q3 1 8 -.5" opacity=".43" stroke="#ffbf51" fill="none"/>`
      })}
      <path d="M-14 0C-13 -20 13 -19 14 -1Q9 27 10 67 Q9 106 12 120 Q11 128 -5 126Q-12 125 -12 114 C-10 97 -8 30 -14 0Z" fill="url(#burnish)" opacity=".64"/>
    </g>
    <g id="middleLeg">
      <path d="M-20 36 L16 44 Q10 80 14 118 Q15 142 -7 140 Q-18 139 -15 116 Z" fill="url(#scales)"/>
      ${repeat(15,i=>`<path d="M-14 ${77+4*i} q8 3 26 -1" stroke="#692910" stroke-width="1.3" fill="none" opacity="${f(rnd()*.36+.13)}"/>`)}
      <path d="M-20 36 L16 44 Q10 80 14 118 Q15 142 -7 140 Q-18 139 -15 116 Z" fill="url(#burnish)"/>
      <ellipse cx="-1" cy="127" rx="14" ry="13" fill="url(#hock)" opacity=".79"/>
      <path d="M-11 123 Q-5 130 -9 134 M7 121Q9 123 9 129" stroke="#ffb24d" fill="none" opacity=".57"/>
    </g>
    <g id="crank">
      <path d="M0 -13 Q23 -9 72 -9 A9 9 0 1 1 72 9 Q29 9 0 13 A13 13 0 0 1 0 -13Z" fill="url(#arm)" stroke="#262928" stroke-width="1.5"/>
      <path d="M16 -5 L65 -4L61 2L18 4Z" fill="#353a3a"/>
      <path d="M17 -4L64 -3" stroke="#e9dcbc"/>
      <circle r="9" fill="url(#bikeBolt)"/><path d="M-4 -3L0 -5L4 -3V3L0 5L-4 3Z" fill="#282724"/>
    </g>
    <g id="platform">
      <rect x="-32" y="-7" width="64" height="16" rx="4" fill="#1b1d1e"/>
      <rect x="-29" y="-4" width="58" height="10" rx="2" fill="url(#bikeMetal)"/>
      <rect x="-26" y="-3" width="52" height="8" rx="2" fill="url(#bikeAmber)"/>
      <path d="M-21 1H21" stroke="#ffdb79" stroke-dasharray="1 2" stroke-width="4"/>
      <circle r="6" fill="url(#bikeBolt)"/><circle r="2.7" fill="#252626"/>
    </g>
  `;
  const leg = id => [
    group(id+'Arm','<use href="#crank"/>'),
    group(id+'Pedal','<use href="#platform"/><use href="#foot" transform="translate(2 1) scale(1.1 1.18)"/>'),
    group(id+'Low','<use href="#lowerLeg" transform="scale(1 1.1)"/>'),
    group(id+'Mid','<use href="#middleLeg"/>'),
    group(id+'High',`<g clip-path="url(#${id}Cuff)">
      <rect x="-50" y="-60" width="204" height="235" fill="#998570"/>
      <use href="#plumage" transform="translate(-295 -394) scale(.595)" opacity=".94"/>
      <rect x="-47" y="-43" width="178" height="206" fill="url(#rimShade)"/>
    </g>`)
  ].join('');
  const head = `<use href="#plumage" clip-path="url(#headCut)"/>
    ${group('eyelid',`<path d="M-13 0 Q0 -3 12 2 Q17 27 0 28Q-17 26 -13 0" fill="#b9601e"/>
    <path d="M-13 4Q-12 29 3 27Q13 26 13 5Q0 1 -13 4" fill="#e79538"/>
    <path d="M-13 9Q-8 30 11 17" stroke="#843c12" stroke-width="3" fill="none"/>`)}`;
  const body = `<g transform="translate(399 57) scale(.407 .41)">` +
     group('body', '<use href="#plumage" clip-path="url(#chestCut)"/>'+group('head',head))+'</g>';
  return {defs, body, near:leg('near'), far:`<g style="filter:brightness(.7) saturate(.88)">${leg('far')}</g>`};
};
