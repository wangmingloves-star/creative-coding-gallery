// Painted cels for the clouds. There is no network or image dependency.
function cumulus(c) {
  const {path,line,grad}=art(c);
  c.translate(2,391);
  const [white,light,mid,blue]=night?['#dca7d8','#a887c9','#735fa9','#504b94']:['#fffef1','#ebf9fa','#cbe8f3','#abcfed'];
  const atlas='M0 0 Q43 -18 86 -25 Q85 -64 146 -62 Q174 -109 216 -108 Q205 -127 224 -149 Q238 -170 260 -166 C247 -218 294 -265 335 -244 C323 -311 384 -348 426 -330 C454 -399 580 -395 584 -316 Q626 -319 646 -276 Q708 -270 689 -222 Q722 -223 739 -197 Q774 -194 785 -149 Q804 -158 811 -138 C853 -179 906 -166 911 -119 Q973 -128 993 -79 Q1042 -90 1063 -54 Q1110 -57 1117 -35 Q1186 -31 1247 -13 L1092 -14 L1032 -6 L777 -6 L702 -2 L539 -7 L437 -3 L364 -6 L308 0Z';
  path(atlas,night?grad(500,-400,535,0,'#aea4ee','#ac8fc9','#825dac','#473785'):
    grad(500,-400,535,0,'#fffce1','#fffef4','#f1faff','#cbecf7'));
  path('M338 -237 Q338 -309 405 -312 Q373 -303 373 -271 Q393 -297 422 -286 Q382 -277 390 -238 Q329 -214 336 -183 Q325 -201 341 -217 Q315 -236 286 -221 Q298 -246 338 -237 M439 -329 Q456 -366 490 -364 Q465 -354 459 -331 Q450 -333 439 -329Z',mid);
  path('M484 -367 Q554 -393 574 -322 Q550 -346 532 -337 Q530 -364 484 -367 M588 -309 Q634 -308 639 -272 L615 -275 Q619 -300 588 -309 M647 -264 Q688 -263 687 -235 Q669 -256 647 -252Z','#fff9d3');
  path('M89 -27 Q101 -58 146 -55 Q170 -89 217 -86 Q211 -120 249 -134 Q263 -160 299 -156 Q224 -181 295 -222 Q283 -194 321 -198 Q299 -164 347 -161 Q353 -216 423 -211 Q438 -280 533 -275 Q452 -250 483 -207 C522 -239 565 -209 564 -183 Q607 -203 648 -180 Q614 -172 642 -135 Q710 -167 707 -118 Q796 -145 792 -95 Q864 -125 883 -78 C925 -112 974 -95 977 -57 Q1023 -69 1052 -36 L1112 -23 L1038 -17 L880 -12 L535 -17 L333 -6 L266 -9 L85 -15Z',mid);
  path('M47 -13 Q153 -48 207 -36 Q236 -95 325 -70 C319 -105 375 -142 411 -109 Q428 -157 459 -146 Q447 -130 466 -118 Q504 -134 542 -102 Q609 -141 619 -85 C667 -106 697 -95 705 -60 Q739 -93 779 -61 C837 -88 865 -71 878 -47 Q946 -64 968 -37 L1088 -21 L933 -24 L756 -15 L565 -20 L368 -14 L327 -9Z',blue);
  path('M102 -44 Q141 -96 214 -87 Q192 -139 267 -145 Q233 -126 256 -95 Q309 -103 316 -65 Q345 -70 353 -57 Q271 -67 256 -36 Q224 -66 184 -51 L212 -59 Q155 -65 102 -44 M279 -189 Q290 -233 319 -225 Q292 -221 279 -189Z',light);
  path('M568 -148 C596 -186 648 -184 662 -158 C709 -198 772 -168 782 -135 Q798 -138 818 -118 Q862 -182 906 -121 Q874 -143 864 -123 Q826 -130 832 -98 Q773 -118 767 -88 Q763 -144 711 -112 C722 -149 669 -142 652 -123 Q644 -171 568 -148Z',white);
  path('M153 -19 Q206 -29 238 -24 Q265 -55 302 -32 Q324 -55 362 -43 Q398 -88 429 -52 Q471 -60 479 -33 Q533 -57 553 -32 Q601 -75 649 -46 Q614 -42 610 -30 L692 -22 L570 -27 L508 -16 L298 -12Z',mid);
  path('M441 -176 Q479 -202 515 -173 Q534 -190 569 -176 Q544 -176 526 -160 Q483 -179 462 -163 L472 -173Z M817 -75 Q907 -114 935 -86 Q897 -93 885 -69 Q851 -81 817 -75Z',light);
  path('M561 -22 Q611 -60 675 -42 Q700 -78 748 -46 Q784 -64 825 -39 Q844 -51 878 -31 Q917 -36 960 -27 L859 -27 L806 -31 Q766 -45 727 -32 Q706 -44 653 -32 L609 -30Z M46 -11 L205 -29 L294 -19 L192 -19Z',white);
  line('M244 -156 q-20 7 -22 29 M660 -265 q32 8 22 32 M903 -111 q59 -6 72 24 M761 -170 q15 12 13 21',white,4);
}

function cirrus(c,x,y,s,r=0,alpha=.76) {
  c.save(); c.translate(x,y); c.rotate(r); c.scale(s,s);
  c.globalAlpha=alpha*(night?.52:1);
  c.fillStyle=night?'#e0bceb':'#fffef4';
  c.fill(inkPath('M-194 4 Q-136 1 -119 -6 L-44 -11 L-81 -13 Q-12 -15 24 -26 L10 -19 Q43 -17 124 -20 L71 -15 L131 -15 L101 -11 L192 -8 L49 -7 L8 -2 L-22 -3 L-14 -8 L-85 -6Z M-112 9 L-18 3 L55 5 L-42 8Z M80 -26 L169 -32 L142 -27Z M-161 -5 L-105 -16 L-130 -8Z'));
  c.restore();
}

function ridge(c,w,h,offset,seed,height,col,top) {
  const rand=rng(seed);
  c.save(); c.translate(-170+offset,h);
  const outline=[], stride=12;
  for(let x=0;x<=w+380;x+=stride){
    const v=(sin(.009*x+seed)+.46*sin(.027*x+4*seed)+.24*cos(.063*x))*.36+.58;
    const y=-height*(.17+v*.88+rand()*.08)*(.73+.32*cos(x*.003));
    outline.push([x,y]);
  }
  c.fillStyle=col;
  c.beginPath(); c.moveTo(0,4); for(const [x,y] of outline)c.lineTo(x,y);
  c.lineTo(w+370,4); c.fill();
  c.fillStyle=top; c.beginPath();
  for(let i=2;i<outline.length-1;i++){
    const [x,y]=outline[i], [nx,ny]=outline[i+1];
    if(ny<=y)continue;
    c.moveTo(x,y); c.lineTo(nx,ny); c.lineTo(nx-height*.11*rand(),ny+rand()*11);
    c.lineTo(x-height*.5*rand(),min(0,y+height*.39)); c.closePath();
  }
  c.fill(); c.restore();
}

function moonlight(c,W,h,x,y,r,q) {
  const R=rng(1214), {oval,grad,path}=art(c);
  c.save();
  glow(c,W*.78,h*.36,h*.86,'#5985fd6b','#5737a600');
  for(let i=0;i<375;i++){
    const sx=R()*W+12*sin(q+i%3),sy=R()*h*.84,d=R();
    const flicker=.72+.28*sin(q*(12+i%8)+i*13);
    if(hypot(sx-x,sy-y)<r*1.14)continue;
    c.globalAlpha=(.45+.55*d)*flicker;
    const color=i%6?'#ffffec':'#ffe5a1';
    if(i%21===0)star(c,sx,sy,(4+d*3)*flicker,color,.17);
    else oval(sx,sy,.56+1.27*d*d,.56+1.27*d*d,color);
  }
  for(let i=0;i<3;i++){
    const age=mod(q/TAU*24-2.7-7.6*i,24)/1.37;
    if(age>1)continue;
    c.globalAlpha=sin(PI*age);
    c.save();c.translate(W*[.58,.76,.32][i]-age*376,h*.036+age*198);c.rotate(-.46);
    path('M0 1.8 L292 0 L0 -1.8Z',grad(0,0,290,0,'#fffbe6','#a6ffff00'));
    star(c,0,0,6,'#fff');c.restore();
  }
  c.globalAlpha=1;
  glow(c,x,y,r*4.2,'#abcbff99','#98acfe00');
  glow(c,x,y,r*1.7,'#ffffedc4','#a3d8ff00');
  oval(x,y,r,r,'#6867ad');
  c.translate(x,y);c.scale(r/70,r/70);c.rotate(-.15);
  path('M-5 -69.82 A70 70 0 1 0 68 16.61 A58 58 0 0 1 -5 -69.82Z',grad(0,-60,10,65,'#ffffee','#ffe8ad'));
  for(const [u,v,d] of [[-44,1,6],[-38,20,3],[-30,41,8],[28,50,3],[-19,50,3]])oval(u,v,d,d,'#facb8366');
  star(c,32,-19,9,'#fffac8',.2);
  c.restore();
}

function sky(c,W,H,h,sunX,q) {
  const {grad,oval}=art(c);
  const top=h*.285;
  const skyColor=c.createLinearGradient(0,0,0,h);
  const palette=night?[[0,'#100e45'],[.37,'#2d3488'],[.62,'#7058ab'],[.85,'#e486ae'],[1,'#ffbd84']]:
    [[0,'#1674c3'],[.26,'#31a6e5'],[.6,'#67d4f4'],[.88,'#b1e9ed'],[1,'#fff3cd']];
  for(const [i,v] of palette)skyColor.addColorStop(i,v);
  c.fillStyle=skyColor; c.fillRect(0,0,W,h+3);
  const sunR=clamp(W*.043,54,92);
  if(night)moonlight(c,W,h,sunX,top,sunR,q);
  else{
    c.fillStyle=grad(0,0,W,.32*h,'#1d72d633','#29c6ed00','#fff6af30'); c.fillRect(0,0,W,h);
    glow(c,sunX,top,sunR*6.2,'#fff6bbbc','#fff9cf00');
    glow(c,sunX,top,sunR*2.8,'#fffbd2f9','#fff9af00');
    oval(sunX,top,sunR,sunR,'#ffffeb');
    oval(sunX,top,sunR+5,sunR+5,null,0,'#fffff570',1.8);
  }
  const drift=sin(q)*46+sin(q*3)*8;
  cirrus(c,W*.16+drift,h*.175,1.65,-.11,.39);
  cirrus(c,W*.35+drift,h*.096,.63,-.08,.48);
  cirrus(c,W*.72+drift,h*.365,1.24,.015,.78);
  cirrus(c,W*.9+drift,h*.401,.78,.04,.69);
  cirrus(c,W*.95+drift,h*.114,1.12,.09,.58);
  const cloud=sky[night?'dusk':'cloud'] ||= paintLayer(1250,400,1.4,cumulus);
  const tower=(x,y,s,k=1,op=1)=>{
    c.save(); c.translate(x,y);
    c.scale(k*s,s); c.globalAlpha=op;
    c.drawImage(cloud,-500,-390,1250,400); c.restore();
  };
  const s=clamp(h/580,.77,1.5);
  tower(W*.43+13*sin(q),h+24,.54*s,-1,.74);
  tower(W*.775+19*cos(q),h+15,.47*s,1,.81);
  tower(W*.054+44*sin(q+.4),h*.995,1.07*s);
  tower(W*.993+38*sin(q),h*.97,.86*s,-1);
  tower(W*.25+34*sin(q-.24),h+6,.37*s);
  tower(W*.627+42*sin(q+.62),h*1.024,s*.32,-1,.92);
  tower(W*1.09+37*sin(q+1),h*1.04,.68*s);
  cirrus(c,W*.147+24*cos(q),.54*h,.7,-.025,.85);
  cirrus(c,W*.8+32*cos(q),.65*h,.85,.041,.73);
  cirrus(c,W*.19+34*sin(q),.77*h,1.24,-.03,.9);
  c.fillStyle=grad(0,h*.79,0,h,'#fff7d700',night?'#ff8a87d9':'#fff8dd82'); c.fillRect(0,h*.79,W,h*.21);
  ridge(c,W,h,49*sin(q+.6),43,80*s,night?'#644e97':'#89b7d5',night?'#9866aa':'#a3cbdf');
  ridge(c,W,h,75*sin(q-.8),85,43*s,night?'#36336e':'#5b96bb',night?'#6654a0':'#84b9c9');
  c.fillStyle=grad(0,h-33,0,h,'#ffeebb00',night?'#fd777744':'#fff3c456'); c.fillRect(0,h-33,W,33);
}

function seabirds(c,W,h,q) {
  const {path,line}=art(c);
  const flocks=[
    [[.645,.31,1],[.70,.263,.66],[.737,.305,.49],[.612,.225,.48]],
    [[.052,.333,.7],[.102,.264,.96],[.146,.318,.55]]
  ];
  flocks.forEach((flock,n)=>flock.forEach(([x,y,s],i)=>{
    c.save();
    const p=2*q+2*n, bob=sin(7*q+i*5);
    c.translate(W*(x+.078*sin(p-.3*i)+.055*sin(q+n*1.5)), h*y+29*cos(p+i*2)+bob*7);
    c.rotate(.21*sin(5*q+i)); c.scale(s*(n?-1:1),s);
    const phase=(49+i+n*3)*q+1.7*i;
    function smallWing(sign,hue) {
      const up=sin(phase), bend=sin(phase-.8);
      c.save(); c.scale(sign,1);
      const d=new Path2D();
      d.moveTo(0,2); d.quadraticCurveTo(9,-10+up*10,20,-10+up*14);
      d.quadraticCurveTo(31,-12+up*14,42,-8+up*14+bend*12);
      d.quadraticCurveTo(20,-12+up*17,4,5);
      d.closePath(); path(d,hue,'#41617b',1.2);
      c.restore();
    }
    smallWing(-1,'#aec9d6');
    path('M-14 3 Q0 -1 7 0 Q14 -5 15 0 L21 2 L15 3 Q4 10 -7 6Z','#fffbee','#395972',1.35);
    smallWing(1,'#fffef4'); line('M16 1 L20 2','#f6b343',1.8);
    c.restore();
  }));
}

function promontory(c,W,h,t,q,portrait) {
  const {line,oval}=art(c);
  const cliff=promontory[night?'evening':'cliff'] ||= paintLayer(630,364,1.7,p=>{
    p.translate(5,363); drawIsland(p);
    if(night){
      p.globalCompositeOperation='source-atop';
      p.fillStyle='#121b65ad';p.fillRect(-5,-363,630,364);
      p.globalCompositeOperation='source-over';
      for(const [x,y,s] of [[133,-35,.86],[179,-51,1],[204,-55,.81],[250,-83,1],[283,-86,.86],[416,-127,.95]]) {
        for(const dx of [-24,-14,24]){
          const u=x+dx*s,v=y-17*s;
          glow(p,u,v,19,'#ffab429d','#ff9f2d00');
          p.fillStyle='#ffe792';p.fillRect(u-2.5*s,v-4*s,5*s,8*s);
        }
      }
    }
  });
  const s=clamp(W/1900,.75,1.15)*(portrait?1.15:1);
  const span=W+680*s, x=mod(545*s-span*t/24,span)-640*s;
  c.save(); c.translate(x,h+17); c.scale(s,s);
  c.save();
  c.globalAlpha=.28;
  for(let i=0;i<18;i++){
    const yy=i*i*.35, k=i*.7+1;
    c.drawImage(cliff,0,(363-yy*1.74-k*1.74)*1.7,cliff.width,k*1.74*1.7,
      -5+(5+i*2)*sin(i*38+13*q),yy,630,k*.93);
  }
  c.restore();
  c.drawImage(cliff,-5,-363,630,364);
  if(night){
    const sweep=cos(4*q-.57),width=714*sweep;
    c.save(); c.translate(365,-306);
    if(abs(width)>2){
      c.scale(sweep,1); c.beginPath(); c.moveTo(0,-5); c.lineTo(800,-67);
      c.lineTo(800,73);c.lineTo(0,6);
      c.fillStyle=art(c).grad(0,0,800,0,'#ffe79bbc','#ffdd8666','#ffdb8000');c.fill();
    }
    glow(c,0,0,90,'#ffcd5dc9','#ff904700');
    oval(0,0,11,9,'#fff2aa');star(c,0,0,16,'#ffffea');c.restore();
  }
  const r=rng(5);
  for(let i=0;i<55;i++) {
    const tx=r()*670-25,ty=r()**2*16;
    oval(tx+4*sin(15*q+i),ty,2+r()*24,.45+r(),i%4?'#f5fff1d9':'#158fba');
  }
  line('M-16 2 Q50 0 144 2 M252 2 L375 0 M516 1 L662 2','#fffceb',1.9);
  const flash=Math.pow(.5+.5*cos(4*q-.57),24);
  if(flash>.02) {
    c.globalAlpha=flash; glow(c,365,-306,51,'#fff3b2e0','#fffcdc00');
    star(c,365,-306,13,'#ffffe6',.13);
  }
  c.restore();
}

function yacht(c,x,y,s,q,red) {
  const {line,path,oval}=art(c);
  c.save(); c.translate(x,y+sin(q*11)*s*1.8); c.scale(s,s);
  for(let i=0;i<13;i++) oval(9*sin(21*q+i*11),i*3.1,(23-i*1.35)*(1+.4*sin(q*6+i)),1.2,i<3?'#176aa9':'#fffddca3');
  c.rotate(.052*cos(9*q));
  path('M-60 -13 L55 -13 L43 -1 Q1 4 -44 -2Z','#314e6a','#2b5a71',2);
  path('M-59 -14 L54 -14 L52 -9 L-53 -9Z','#fff7db');
  line('M3 -14 V-146 M-44 -14 L3 -136 L48 -14','#355e77',1.65);
  path('M-3 -133 Q-38 -92 -57 -24 L-3 -20Z','#fffcea','#5b7e94',1.5);
  path('M-3 -129 Q-12 -56 -7 -24 L-29 -25 Q-19 -33 -3 -129Z','#d2e6e9');
  path('M8 -123 Q32 -68 49 -20 L8 -22Z',red?'#ff6142':'#ffd452','#527586',1.4);
  path('M8 -65 L33 -60 L39 -43 L8 -47Z M8 -33 L44 -29 L46 -25 L8 -28Z','#fffde5');
  path('M4 -146 L-22 -142 L3 -136Z','#fa4c38');
  c.restore();
}
