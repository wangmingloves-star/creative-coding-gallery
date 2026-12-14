// All displacements integrate to whole wavelengths over 24 seconds.
function water(c,W,H,h,sunX,pose) {
  const {grad,oval}=art(c);
  const {q,t,wind}=pose;
  const R=rng(1749), D=H-h;
  const sea=c.createLinearGradient(0,h,0,H);
  const palette=night?[[0,'#af659d'],[.035,'#614990'],[.16,'#483478'],[.43,'#263680'],[.87,'#172e68'],[1,'#146495']]:
    [[0,'#509fc1'],[.027,'#2d9cca'],[.14,'#147dbb'],[.42,'#0aafcf'],[.75,'#18cfc6'],[1,'#6ee5cd']];
  for(const [i,v] of palette)sea.addColorStop(i,v);
  c.fillStyle=sea; c.fillRect(0,h,W,D+3);
  c.save(); c.beginPath(); c.rect(0,h,W,D); c.clip();
  c.fillStyle=grad(sunX-W*.27,h,sunX+W*.22,h,'#fffddd00','#fffabb41','#ffffcb00');
  c.fillRect(0,h,W,D);
  function sliver(x,y,w,b,f) {
    c.moveTo(x-w,y); c.lineTo(x-w*.12,y-b); c.lineTo(x+w*.24,y-b*.84);
    c.lineTo(x+w,y+b*f); c.lineTo(x+w*.15,y+b); c.lineTo(x-w*.34,y+b*.7);
  }
  // Deep troughs and pools of reflected sky, all foreshortened by depth.
  for(let j=0;j<3;j++) {
    c.beginPath();
    for(let i=0;i<235;i++) {
      const a=R(), z=a*a, speed=round(1+z*11);
      const dx=45+z*220, length=W+dx*2;
      const x=mod(R()*length-speed*length*t/24,length)-dx;
      const y=h+D*z+(1+z*5)*sin(q*14+i);
      sliver(x,y,(.08+R()*.9)*dx,(.3+R())*(1+z*7),R()-.5);
    }
    c.fillStyle=(night?['#0e0b484f','#150c5273','#5471db42']:['#0848984f','#019dbf81','#9dfce451'])[j]; c.fill();
  }
  for(let j=0;j<3;j++){
    c.beginPath();
    for(let i=0;i<234;i++){
      const z=R()**1.73, d=(.2+z)*2;
      const x=mod(R()*(W+216)-(1+round(10*z))*(W+216)*t/24,W+216)-108;
      const y=h+z*D+sin(18*q+i)*1.6*d;
      const b=.7+.28*sin((16+j)*q+i*4);
      sliver(x,y,(.17+R())*(14+z*70)*b,(.85+R())*d*b,.6-R());
    }
    c.fillStyle=(night?['#40decf36','#858ff659','#6b6aff3b']:['#b4ffecab','#e2fff67a','#4bf8eba1'])[j]; c.fill();
  }
  // Fragment the path of sunlight into moving flecks instead of a solid stripe.
  for(let j=0;j<3;j++){
    c.beginPath();
    for(let i=0;i<164;i++){
      const z=R()**1.66, y=h+z*D;
      const twinkle=.5+.48*sin((11+i%11)*q+i*39);
      const x=sunX+(R()+R()-1)*(125+z*240)+sin(i+q*8)*54;
      const len=(.3+twinkle)*(.1+R())*(21+44*z);
      sliver(x,y+sin(q*10+i)*2,len,(.62+z*1.65)*(.27+twinkle),.25);
    }
    c.fillStyle=(night?['#ffd38485','#fdbba6cb','#ffefb8']:['#effec795','#fffad8ba','#fffef4'])[j]; c.fill();
  }
  for(let i=0;i<69;i++){
    const a=R(), x=i<38?sunX+(R()+R()-1)*(135+a*294):R()*W;
    const intensity=max(0,sin((9+i%7)*q+i*49))**6;
    if(intensity>.025)star(c,x+35*cos(i+7*q),h+D*a,intensity*(3+8*a),'#fffef0',.12*cos(i));
  }
  c.fillStyle='#fffde8cb'; c.fillRect(0,h,W,1.9);
  c.fillStyle='#fffde886'; c.fillRect(0,h+3,W,1);
  c.restore();
}

// A curling white crest. Drawn in pieces to let water show through the spume.
function breaker(c,x,y,s,a,phase) {
  const {path,line,oval}=art(c);
  c.save(); c.translate(x,y); c.scale(s,s*(.8+.19*sin(phase)));
  c.globalAlpha=a*(night?.71:1);
  path('M-227 7 Q-176 6 -128 -2 L-154 -2 Q-105 -5 -59 -16 Q-12 -31 34 -13 Q57 -4 95 0 L84 2 L188 9 L64 6 L124 11 L1 6 L-67 9 L-39 4Z','#0087ad');
  path('M-164 5 Q-95 2 -64 -8 Q-5 -19 21 -14 L-12 -11 Q53 -9 48 -3 L27 -3 L86 4 L27 2 L59 6 L-58 1 L-30 -4Z','#3fded2');
  path('M-155 -2 Q-106 -4 -71 -14 Q-52 -21 -38 -21 Q-16 -29 2 -24 Q26 -26 39 -16 Q62 -12 77 -5 L125 3 L66 -1 L79 3 L21 -5 Q4 -11 -13 -5 L-1 -10 Q-48 -8 -79 -2 L-57 -9 L-89 -6Z','#ffffef');
  path('M-35 -16 Q-2 -23 25 -14 L10 -15 L28 -11 L-17 -13 L-52 -10Z M-115 2 L-36 -4 L-67 0Z M-22 4 L57 1 L28 6Z','#9af5e5');
  line('M78 -4 L101 -4 M-145 4 L-187 5 M-21 -1 l24 -1 M65 9 L145 12 M154 12 L182 12','#effff7',2);
  for(let j=0;j<11;j++){
    const u=mod(j*.327+phase/TAU,1);
    oval(34-j*6-u*64,-17-44*u*(1-u)-6*cos(j),1+j%3,1+j%2,'#fff',-.55);
  }
  c.restore();
}

function waves(c,W,H,h,pose) {
  const {q,t,x,y,skim}=pose;
  const D=H-h;
  for(let j=0;j<7;j++){
    const z=[.11,.21,.37,.56,.73,.95,1.02][j];
    const k=1+round(z*9), size=.16+z*1.5;
    const span=W+490*size;
    for(let i=0;i<2;i++){
      const a=mod(.26+j*.2345+i*.47-t/24*k,1);
      const Y=h+D*z+(i-.55)*21+z*14*sin(q*9+j*4);
      breaker(c,a*span-235*size,Y,size*(1-.26*i),.68+z*.28,15*q+i*8+j);
    }
  }
  // A broken, green-blue reflection in the water directly below the bird.
  const R=rng(521);
  c.save(); c.translate(x-72,h+D*.654+26*skim+8*sin(q*5));
  c.scale(1,.88+skim*.3);
  for(let i=0;i<45;i++){
    const y=R()*2-1, d=R();
    const x=(R()-.5)*575*(1-y*y)+43*sin(q*15+i*6);
    c.fillStyle=i%3?'#00507929':'#09488136';
    c.beginPath(); c.ellipse(x,34*y,24+(1-y*y)*129*d,.8+d*2.1,0,0,TAU);c.fill();
  }
  c.restore();
}

function spray(c,x,y,life,s) {
  const {oval}=art(c), R=rng(633);
  if(life<=0||life>1)return;
  c.save(); c.translate(x,y); c.scale(s,s); c.globalAlpha=1-life**3;
  for(let i=0;i<68;i++){
    const h=R(), d=R(), u=life*(1+d*.48);
    const dx=(R()-.56)*290;
    if(u>1)continue;
    const px=dx*u, py=-4*u*(1-u)*(9+h*103);
    const r=(1+R()*5.6)*(1-u*.75);
    oval(px,py,r,r*(1+R()*1.9),i%4?'#fffef1':'#abfef4',Math.atan2(dx,(1-2*u)*h*400));
  }
  oval(0,0,98*life+20,5,'#e8fffb');
  c.restore();
}

function fish(c,x,y,u,s) {
  const {path,oval,line,grad}=art(c);
  c.save(); c.translate(x,y); c.rotate(Math.atan((u-.5)*4.4)); c.scale(s,s);
  path('M-33 1 Q-52 0 -66 -20 Q-61 -5 -57 1 L-68 19 Q-47 15 -33 5Z M-19 -10 L-29 -21 Q-8 -19 2 -13Z',
    '#2e93bd','#254e69',2.3);
  path('M-48 2 Q-11 -31 27 -16 Q48 -9 48 -2 C21 26 -5 19 -48 2Z',
    grad(0,-19,4,17,'#1964a3','#27bad0','#f5ffd9','#ffbd54'),'#254e69',2.5);
  path('M4 2 Q-25 26 -60 23 Q-36 2 -13 -1Z','#b5f7ec','#286384',2);
  line('M-11 4 l-34 14 M-6 7 l-26 10 M-13 -14 Q1 -20 20 -15','#e2ffff',2);
  oval(30,-6,4,4,'#173653'); oval(31,-7,1.7,1.7,'white');
  c.restore();
}

function leapers(c,W,H,h,pose) {
  const {t}=pose;
  for(let i=0;i<3;i++){
    const local=t-7.15-i*.27, u=local/(1.4-i*.09), s=(1-i*.18)*min(W/1600,1);
    if(u<0||u>1.62)continue;
    const x=W*.55+i*116, y=h+(H-h)*(.64+i*.113);
    spray(c,x-u*513,y,u*1.4,.82*s);
    if(u<1) fish(c,x+u*W*.215,y+6-4*u*(1-u)*s*160,u,s);
    spray(c,x+W*.215-(u-1)*588,y,(u-1)*1.6,s);
  }
}
