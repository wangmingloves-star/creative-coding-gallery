// In the bird's coordinate system the spine is just below y = -80.
function drawFeet(c,q,beat) {
  const {path,line,oval,grad}=art(c);
  const foot=(x,y,r,far)=>{
    c.save(); c.translate(x,y); c.rotate(r);
    path('M32 -20 Q-23 -19 -55 -12 L-133 -13 Q-160 -8 -179 -2 Q-196 4 -201 11 Q-196 19 -179 17 Q-153 19 -133 14 L-80 14 Q-14 24 23 15 Z',
      far?'#c26243':grad(0,-11,0,21,'#ffd260','#ffa131','#d75b2b'),deep,3.5);
    path('M-54 -7 Q-97 -28 -128 -26 Q-142 -26 -148 -22 Q-132 -21 -129 -15 L-186 7 L-193 12 Q-162 5 -152 14 Q-160 19 -157 23 Q-133 24 -114 21 Q-82 21 -52 13 Q-32 7 -44 -5Z',
      far?'#c65b39':'#f78b29',deep,3);
    path('M-46 -4 Q-87 -23 -131 -22 L-126 -14 L-154 1 Q-100 -10 -74 -6Z',far?'#fa9440':'#ffd362');
    line('M-53 -6 Q-86 -9 -137 -14 M-168 12 Q-126 2 -63 3 M-152 22 Q-123 13 -69 11','#a14a2a',2);
    line('M-134 -10 Q-122 -13 -102 -11 M-105 4 L-72 3','#ffcb59',2.5);
    line('M-46 3 l-3 8 M-40 3 l-2 7 M-34 4 l-2 7 M-28 5 l-2 7','#ba572c',1.6);
    oval(-50,2,3,2,'#b85230');
    c.restore();
  };
  foot(-235,47,.09*sin(4*q)+.03*beat+.085,true);
  foot(-227,62,.071*sin(6*q+.65)-.097+.05*beat,false);
}

function drawBody(c) {
  const {path,line,grad}=art(c);
  const torso='M-243 -48 C-174 -91 -27 -97 94 -76 Q125 -87 133 -117 L246 -60 Q287 -8 242 66 Q219 109 144 128 L156 123 Q62 158 -37 130 Q-144 107 -218 65 Q-246 56 -272 61 L-260 52 Q-315 52 -337 33 L-313 31 Q-362 22 -375 2 Q-364 -3 -337 -2 Q-370 -12 -379 -33 Q-306 -30 -243 -48Z';
  path(torso,grad(-100,-82,-68,147,'#fffbe5','#fffef1','#e2eced','#98bace'),deep,4.2);
  path('M-370 -29 Q-347 -18 -289 -20 L-213 -40 L-175 52 L-247 41 L-262 46 Q-320 45 -349 18 L-310 23 Q-352 12 -369 3 L-318 3 Q-357 -12 -370 -29Z','#bdcfdb');
  path('M-367 -25 Q-329 -9 -275 -17 L-238 -25 Q-266 -1 -308 -7 Q-342 -9 -367 -25 M-362 3 L-277 10 Q-319 25 -362 3 M-328 35 Q-301 44 -256 37 Q-299 55 -328 35','#3c556c');
  path('M-257 54 Q-189 16 -81 2 Q134 -5 174 55 L152 61 L168 64 Q127 96 69 101 L103 103 Q48 129 -25 123 L-10 133 Q-91 116 -143 90 Q-227 46 -257 54Z','#9eb8d0');
  path('M-242 -46 Q-123 -64 -88 -48 Q-44 -36 69 -10 L135 -56 L112 -79 Q80 -67 -84 -88 Q-167 -81 -242 -46Z','#9dadbe');
  path('M120 -52 C140 -16 163 33 204 40 Q227 43 249 35 Q228 72 183 93 L196 79 Q179 92 156 92 L167 83 Q144 85 130 78 L157 74 Q117 44 103 -4Z','#fffcdf');
  path('M244 7 Q265 11 254 35 Q240 79 189 101 L204 85 Q235 62 244 7Z','#ffe9b1');
  line('M73 124 q28 0 45 -8 M97 127 q20 -2 28 -6 M190 103 l12 -8 M-322 -11 l26 0 M-353 -21 l17 5 M-204 50 l23 4',blueLine,1.6);
}

// Waxed leather pannier pad and two tied-down wheel cradles.
function drawRack(c,t,lean,wind) {
  const {path,line,grad,oval}=art(c);
  c.save(); c.translate(-47,0);
  path('M-274 -44 Q-246 -75 -179 -84 Q-61 -109 45 -80 L80 -40 Q-14 -66 -144 -45 Q-177 2 -155 69 L-189 64 Q-214 2 -207 -41Z','#603c3b',deep,3.6);
  path('M-174 -52 Q-186 29 -112 85 L-147 74 Q-217 36 -201 -52Z M7 -71 Q-4 79 74 140 L110 140 Q26 67 32 -73Z','#994d32',deep,3);
  line('M-190 -44 Q-205 27 -144 71 M25 -62 Q16 65 93 130','#ffc680',2);
  path('M27 78 L53 68 L61 87 L34 98Z','#ffa839',deep,3);
  line('M34 80 l15 -6 l4 10 l-15 6Z','#774031',3);
  path('M-296 -82 L-286 -54 Q-235 -43 -165 -55 Q-66 -69 59 -58 L58 -87Z','#6d3642',deep,3);
  path('M-296 -85 Q-277 -38 -220 -61 Q-106 -84 64 -67 L50 -95 Q-101 -110 -296 -85Z','#ba5e34',deep,3);
  c.save(); c.setLineDash([4,5]);
  line('M-285 -77 Q-270 -57 -218 -69 Q-91 -91 56 -73','#ffc682',2);
  c.restore();
  c.save(); c.translate(-120,-95); c.rotate(lean-.033);
  path('M-177 -8 Q-179 -1 -166 10 C-84 14 43 15 171 10 L181 -5 Q158 -1 130 -2 L-128 -3Z',
    grad(0,-7,0,16,'#ffd786','#bd683c','#693b39'),deep,3.4);
  line('M-165 3 L168 3','#ffda84',2);
  drawBicycle(c,t,wind);
  if(night) {
    path('M136 -197 L582 -284 L610 -145 L136 -185Z',grad(136,-195,564,-238,'#fffbb3a6','#fff6b320','#fff6b300'));
    glow(c,136,-191,65,'#fffbb3db','#fff0a600');
    star(c,136,-191,12,'#fffbe6',.2);
    glow(c,-91,-36,19,'#ff5b2ca3','#ff534600');
  }
  for(const x of [-137,137]){
    c.save(); c.translate(x,0);
    path('M-40 -9 Q0 6 40 -9 L36 6 Q2 20 -35 7Z','#975136',deep,2.6);
    for(const d of [-1,1]) {
      c.save(); c.scale(d,1);
      path('M10 7 L21 -25 Q27 -28 31 -22 L21 7Z','#e3a156',deep,2.4);
      line('M15 4 L25 -23','#ffe7ac',2);
      path('M17 -5 L21 -15 L30 -12 L27 -2Z','#ffd160',deep,1.9);
      c.restore();
    }
    oval(0,6,3.6,3.6,'#ffca70',0,deep,1.7);
    c.restore();
  }
  c.restore(); c.restore();
}

function drawGoggles(c,q) {
  const {path,line,oval,grad}=art(c);
  // Strap around the crown.
  path('M-96 -35 Q-52 -74 32 -86 L32 -58 Q-36 -55 -93 -7Z',
    grad(-28,-78,-13,-37,'#623339','#bb642f','#6a3640'),deep,3.6);
  line('M-89 -34 Q-50 -65 -3 -71','#fbb859',2.3);
  line('M-86 -20 Q-50 -49 2 -59','#492f36',2);
  path('M-70 -55 L-51 -63 L-38 -35 L-58 -25Z M-64 -52 L-53 -56 L-45 -37 L-55 -32Z','#f5b549',deep,2);
  function lens(x,y,rx,ry,r) {
    c.save(); c.translate(x,y); c.rotate(r); c.scale(rx/45,ry/36);
    oval(-3,3,46,38,'#713c32',0,deep,4);
    oval(1,0,44,36,grad(-15,-33,8,34,'#fff6b6','#f2ac42','#c06132','#ffe395'),0,deep,3);
    oval(1,0,36,29,grad(-8,-29,6,28,'#28455e','#168499','#60d0d2','#e1f9df'),0,deep,3.6);
    path('M-32 -3 Q-31 -21 -11 -25 Q7 -30 25 -14 Q-6 -22 -32 -3Z','#7cd5d8');
    path('M-32 7 Q-18 13 -4 9 T34 5 Q28 26 4 26 Q-23 27 -32 7Z','#63d2d3');
    path('M-23 12 Q-15 17 -2 16 L-7 18 Q6 20 27 12 Q9 29 -14 22Z','#cff7e1');
    path('M-18 -20 Q-9 -26 -4 -26 L-22 1 L-31 6 Q-31 -6 -18 -20 M4 -25 L12 -24 L-9 5 L-15 6Z','#f1ffffbd');
    line('M-9 -32 Q18 -37 32 -19','#fff6cf',3.2);
    oval(23,-11,5.3,3.2,'#fff',.52);
    for(const i of [-1,1]) oval(i*39,0,1.7,1.7,deep);
    c.restore();
  }
  lens(75,-64,24,33,.49);
  path('M51 -66 Q67 -78 69 -57 L62 -53 Q62 -66 51 -59Z','#ec9837',deep,3);
  lens(13,-79,44,35,.26);
  const flare=pulse(mod(q/TAU*24,6),1.25,.32);
  if(flare>.01) star(c,39,-98,16*flare,'#ffffef',.32);
}

function drawHead(c,q,t,nod,look) {
  const {path,line,oval,grad}=art(c);
  c.save(); c.translate(198,-104); c.rotate(nod);
  const hair=.056*sin(31*q)+.025*sin(55*q);
  c.save(); c.translate(-35,-79); c.rotate(hair); c.scale(.79,1);
  path('M54 39 C17 -25 -53 4 -88 -23 Q-86 -9 -57 6 Q-94 -4 -116 -1 Q-98 23 -54 29 L-89 31 Q-59 48 -13 46Z','#fff8de',deep,3.6);
  path('M-104 3 Q-70 16 -35 13 Q-60 17 -67 15 L-47 22 L-66 22 Q-85 16 -104 3 M-73 -10 Q-37 3 -20 2 L-40 7Z','#e6ca92');
  c.restore();
  path('M-86 36 Q-101 23 -108 -3 L-92 4 Q-102 -8 -104 -23 L-94 -18 Q-100 -46 -76 -65 Q-45 -96 1 -90 C72 -90 89 -42 85 -5 Q93 19 65 54 Q45 83 14 92 Q-10 98 -63 72 Q-89 59 -100 29Z',
    grad(-46,-74,-7,97,'#fff3cb','#fffdf0','#fffdea','#bfdae6'),deep,4);
  path('M-90 -8 Q-65 -44 -16 -44 Q-47 -26 -37 -2 L-57 -21 Q-67 -3 -57 13 L-73 6 Q-69 23 -49 37 L-59 35 Q-37 58 0 61 Q30 62 45 53 Q14 91 -20 86 L-81 51 L-95 34 L-81 40 L-97 16 L-86 20Z','#c1dae3');
  path('M-61 14 Q-35 35 -5 26 L13 42 L-6 46 L4 51 Q-32 55 -57 34 L-44 35Z','#fffde9');
  path('M-42 -38 Q-11 -30 8 -37 Q-2 -21 -4 -13 Q-7 -34 -42 -38Z','#deb481');
  line('M-78 -4 l3 5 M-68 25 l8 6 M-50 41 l6 3 M-39 47 l8 3 M-22 53 l3 1',blueLine,1.8);
  drawGoggles(c,q);
  // Golden skin, pouch with reflected light and the dark red hook at the tip.
  path('M6 11 C25 -15 69 -23 91 -8 L321 46 Q336 58 320 68 C251 106 216 157 133 154 Q67 152 43 103 Q32 87 29 54 Q25 29 6 11Z',
    grad(177,22,146,157,'#f78c28','#ffba33','#ff9926','#f4662c'),deep,4.5);
  path('M17 19 Q38 32 60 83 Q83 134 159 134 Q212 130 269 96 Q215 145 158 151 Q71 160 42 97 Q34 80 31 54Z','#e86932');
  path('M45 89 Q63 116 82 122 L71 121 Q115 152 175 141 Q115 165 70 126 Q51 110 45 89Z','#cb4935');
  path('M19 12 L318 54 Q244 73 169 65 Q91 58 56 42 Q42 33 37 45Z','#e67328');
  path('M61 56 Q106 82 179 83 L162 88 Q199 91 276 73 Q207 107 130 98 L142 96 Q96 88 61 56Z','#ffcb41');
  path('M245 103 Q215 128 173 136 Q188 135 209 124 Q181 135 156 130Z','#ffb63b');
  line('M41 50 Q64 100 104 110 M79 74 Q95 91 119 98 M81 114 Q91 123 107 125 M48 79 L57 94 M126 115 Q155 121 181 113 M119 135 L138 138','#b44d2d',1.85);
  line('M93 110 Q126 126 160 124 M236 92 Q260 84 272 76 M53 66 L63 79','#ffcb56',2.5);
  path('M1 9 C28 7 30 -31 60 -30 Q74 -30 90 -19 Q106 -12 177 2 L305 32 C334 38 346 51 337 71 Q333 79 327 78 L320 61 C278 56 207 56 145 47 Q42 37 1 15Z',
    grad(125,-20,115,54,'#fff0a0','#ffd44b','#ffbb2d','#ff952d'),deep,4.1);
  path('M62 -25 Q79 -24 92 -14 Q155 4 260 24 Q162 14 77 -9 Q49 -14 44 4 Q39 -12 62 -25Z','#fff2a1');
  path('M15 12 Q28 6 46 0 Q57 0 62 16 L183 39 Q40 28 15 12Z','#e88b2b');
  path('M17 11 Q27 17 100 29 Q233 47 318 52 L321 59 Q193 51 104 40 Q30 27 17 11Z','#ec812d');
  line('M17 12 Q46 24 111 32 Q215 46 320 54','#f8ae29',3);
  line('M66 -19 Q81 -15 87 -11 M101 -7 Q172 10 234 22 M251 25 L290 33','#fff9bb',3.3);
  oval(85,2,10,3.7,'#914626',.25);
  oval(83,3,7,2,'#66392b',.25);
  line('M77 6 L89 9','#ffe077',2.4);
  path('M307 35 Q345 41 337 68 Q334 78 328 78 Q328 65 318 59 Q313 47 307 35Z','#ed5733',deep,2.8);
  path('M313 38 Q337 43 335 59 Q329 49 316 46Z','#ffba61');
  line('M325 49 l5 6','#ffefbb',2.6);
  // Cheek and eye. Short double blinks are deliberately off the wing rhythm.
  oval(-18,13,17,8,'#ffab79',-.13);
  line('M-25 12 l-3 5 M-17 11 l-4 7 M-9 10 l-4 7','#e26b53',2.1);
  path('M-8 6 Q10 12 29 6 Q21 21 39 30 Q17 23 6 16 L-4 16Z','#f7ae42');
  line('M-1 10 Q9 22 32 26 M-4 13 Q-2 8 3 8',deep,3.3);
  line('M-2 -30 Q9 -43 27 -37',deep,4.2);
  const blink=max(...[2.7,2.99,6.92,10.61,14.77,18.55,18.9,22.5].map(b=>pulse(t,b,.075)));
  c.save(); c.translate(23,-13);
  if(blink<.84){
    c.scale(1,1-blink);
    oval(0,0,20,21,'#fffef2',-.06,deep,3.6);
    c.translate(4+look*2,look*5);
    oval(0,0,13.7,16.3,grad(0,-18,0,16,'#1f293c','#264e62','#30a5aa'),0,deep,2.5);
    oval(1,-2,10,12,'#162638');
    oval(5,-8,4.7,4.5,'white');
    oval(-5,1,2,1.9,'white');
    line('M-6 11 Q-1 14 3 12','#8de6d6',2.3);
  }else line('M-17 1 Q-3 -11 18 -1',deep,4.3);
  c.restore(); c.restore();
}

function scarf(c,q,wind) {
  const {path,line,grad}=art(c);
  // Points travel along the cloth from the knot, including the ivory hem.
  for(let layer=0;layer<2;layer++){
    const n=48;
    const point=(i,f)=>{
      const s=i/n, a=29*q-9.2*s+.9*layer, h=layer?17:13;
      return [112-s*(layer?494:413)-s*wind*52,
        -31+s*(layer?-26:39)+s*(1.2-wind*.44)*(17*sin(a)+9*sin(19*q-16*s)+11*cos(7*q-4*s))
        +f*h*(1+.19*sin(a+1)-.38*s)];
    };
    function section(i,j,a,b,fill,edge,sw) {
      const p=new Path2D(); p.moveTo(...point(i,a));
      for(let k=i+1;k<j;k++)p.lineTo(...point(k,a));
      p.lineTo(...point(j,a));
      if(j===n && a===-1 && b===1) p.lineTo(...point(n-1.35,0));
      for(let k=j;k>=i;k--)p.lineTo(...point(k,b));
      p.lineTo(...point(i,b));
      p.closePath(); path(p,fill,edge,sw);
    }
    section(0,n,-1,1,layer?'#ef3d31':'#bd2c36',deep,3.5);
    section(1,n-1,.3,.89,layer?'#c32630':'#932636');
    section(2,n-1,-.9,-.67,'#ff8852');
    section(n-4,n-3.1,-.91,.91,'#fff0c9');
    section(n-6,n-5.55,-.91,.91,'#ffbd86');
  }
  path('M109 -68 Q121 -77 133 -63 C155 -33 186 -21 226 -16 Q240 -11 224 0 Q225 11 204 12 Q151 5 97 -26 Q85 -54 109 -68Z',
    grad(162,-51,147,2,'#ff6736','#f23529','#a12536'),deep,4);
  path('M124 -62 Q160 -27 215 -16 Q180 -14 150 -31 L162 -20 Q132 -32 124 -62Z','#ff904b');
  line('M140 -35 Q178 -8 222 -4 M132 -27 L144 -20','#982836',2.5);
  path('M89 -51 Q96 -70 119 -59 Q135 -51 123 -29 Q109 -13 86 -28 Q79 -34 89 -51Z','#ef352f',deep,3.6);
  path('M92 -50 Q105 -62 118 -50 Q100 -54 91 -35Z','#ff9150');
  line('M93 -29 Q107 -24 115 -37','#942637',3);
}
