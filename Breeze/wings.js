// Wing plan in the bird's horizontal plane. Each station lists the quill
// insertion, the feather tip and the half-width of its vane.
const fan=[
  [14,149,-113,315,21],[5,153,-161,328,26],[-9,151,-213,322,27],
  [-26,146,-252,304,28],[-43,143,-278,282,29],[-60,137,-295,255,29],
  [-76,127,-303,227,28],[-89,116,-300,201,28],[-102,106,-293,177,26],
  [-110,96,-277,157,26],[-116,84,-270,136,25],[-119,73,-260,116,24],
  [-123,61,-249,98,23],[-126,48,-242,80,21],[-130,35,-233,61,19],
  [-131,22,-213,43,18],[-130,10,-193,23,16]
];
function wingRig(pose,far) {
  const {beat,q,power,bank}=pose;
  const u=far?-1:1;
  // Two joints, a wrist and a flexible hand. The delayed hand keeps moving
  // through stroke reversal while the forearm has already changed direction.
  const angle=(far?-.413:.706)+bank*u;
  const swing=power*(far?1.025:1.32);
  const a=angle+swing*sin(beat+.29), b=angle+swing*sin(beat-.12),
        d=angle+swing*sin(beat-.58)+.085*sin(11*q);
  const bend=.54*power*cos(beat+.14);
  const fold=max(0,-bend);
  const c1=cos(a),c2=cos(b),c3=cos(d),s1=sin(a),s2=sin(b),s3=sin(d);
  function pt(x,z,y=0) {
    const arm=min(85,z), fore=clamp(z-85,0,92), hand=max(0,z-177);
    const side=arm*c1+fore*c2+hand*c3;
    const lift=arm*s1+fore*s2+hand*s3;
    return [
      x-.7*side-fold*(fore*.38+hand*.3)+(far?-8-z*.15*max(0,-s2):0),
      lift*1.03+y+u*(arm*.12-fore*.04)+hand*(x+160)*.0006*sin(beat-.3)*power
    ];
  }
  const tip=(i,ratio)=>{
    const [x,z,X,Z]=fan[i];
    return pt(mix(x,X,ratio),mix(z,Z,ratio),u*(2+ratio*5));
  };
  return {pt,tip,s1,s2,s3,u};
}
function wing(c,pose,far) {
  const {path,line,grad}=art(c);
  const {pt,tip,s1,s2,s3,u}=wingRig(pose,far);
  const dark=far?'#30475c':deep, outline=far?3.3:3.9;
  const p=new Path2D();
  p.moveTo(...pt(68,1,-9));
  p.bezierCurveTo(...pt(104,36,-20),...pt(65,106,-18),...pt(20,162,-7));
  for(let i=0;i<fan.length;i++)p.lineTo(...tip(i,.57));
  p.quadraticCurveTo(...pt(-104,5,19),...pt(69,0,15));
  p.closePath();
  path(p,far?'#89a2bc':'#a8c6d5',dark,outline);
  const face=Math.abs(.3*s1+.4*s2+.3*s3);
  // Overlapping tapered primaries, secondaries, and two ranks of coverts.
  function vane(start,end,width,color,light,shade,stroke,w,detail) {
    const [x,y]=start, [X,Y]=end, dx=X-x,dy=Y-y, len=max(.1,hypot(dx,dy));
    const nx=-dy/len*width*u, ny=dx/len*width*u;
    const F=(t,off)=>[x+dx*t+nx*off,y+dy*t+ny*off];
    const p=new Path2D();
    p.moveTo(...F(0,-.42));
    p.bezierCurveTo(...F(.25,-1.22),...F(.62,-.88),...F(.81,-.46));
    p.quadraticCurveTo(...F(1.07,.01),...F(1,.21));
    p.bezierCurveTo(...F(.94,.51),...F(.65,.44),...F(.4,.71));
    p.quadraticCurveTo(...F(-.1,1.11),...F(0,-.42));
    path(p,color,stroke,w);
    const l=new Path2D();
    l.moveTo(...F(.22,.45)); l.quadraticCurveTo(...F(.53,-.03),...F(.986,.18));
    l.quadraticCurveTo(...F(.57,.26),...F(.22,.45)); path(l,light);
    if(detail){
      const s=new Path2D(); s.moveTo(...F(.12,-.52));
      s.quadraticCurveTo(...F(.69,-.77),...F(.92,.02));
      s.quadraticCurveTo(...F(.57,-.47),...F(.12,-.52)); path(s,shade);
      const a=new Path2D(); a.moveTo(...F(.43,-.21));
      a.quadraticCurveTo(...F(.64,-.26),...F(.87,.02)); line(a,light,1.3);
    }
  }
  for(let i=fan.length-1;i>=0;i--){
    const [x,z,,,w]=fan[i];
    const primary=i<9;
    const color=primary? (far?'#435e73':i%3===1?'#233649':'#2b4256'):
      (far?'#92abc1':i%2?'#b8d1e2':'#d9e8ed');
    vane(pt(x,z),tip(i,1),w*(.36+face*.94),color,
      primary?(far?'#7996aa':'#608098'):'#f9f9e6',primary?'#172c40':'#8aabc2',
      primary?dark:'#42647e',i<5?3.4:2.5,true);
  }
  for(let i=fan.length-1;i>=0;i--){
    const [x,z,,,w]=fan[i];
    vane(pt(x*.76+27,z*.59),tip(i,i<7?.49+.019*i:.57),w*(.52+face*.98),
      far?'#adc6d6':i%2?'#d6e5e8':'#c8dfeb',far?'#d9e4e5':bright,
      far?'#799bb4':'#9dbed2',far?'#64829b':'#52728d',2,i<8);
  }
  for(let i=fan.length-1;i>=0;i-=2){
    const [x,z,,,w]=fan[i];
    vane(pt(x*.6+45,z*.37,-4),tip(i,.15),w*(.8+face*.91),
      far?'#c4dae1':'#fffced',far?'#f9feee':'#fffefd',
      '#bbd1dc',far?'#839fb0':'#6d8fa3',1.9,false);
  }
  // Rounded, muscular leading edge. Keep the shoulder open to the white breast.
  // Near edge-on, preserve a fleshy cross section as the vanes overlap.
  const thin=far?0:clamp((.36-.52*s1-.48*s2)/.44);
  const handY=pt(0,157)[1];
  function skin(x,z,y=0){
    const [px,py]=pt(x,z,y);
    const f=clamp((99-px)/298);
    const center=handY*f+6;
    return [px,mix(py,center+.185*(x+.54*z)+y*.87,thin)];
  }
  const top=new Path2D();
  top.moveTo(...skin(99,0,12));
  top.bezierCurveTo(...skin(126,35,2),...skin(80,118,0),...skin(14,172,0));
  top.quadraticCurveTo(...skin(-8,191),...skin(-25,182));
  top.quadraticCurveTo(...skin(-9,171),...skin(-8,161));
  top.quadraticCurveTo(...skin(-33,177),...skin(-61,165));
  top.lineTo(...skin(-47,154));
  top.quadraticCurveTo(...skin(-91,161),...skin(-96,135));
  top.lineTo(...skin(-84,130));
  top.quadraticCurveTo(...skin(-126,130),...skin(-120,102));
  top.quadraticCurveTo(...skin(-145,101),...skin(-139,84));
  top.quadraticCurveTo(...skin(-177,68),...skin(-149,52));
  top.quadraticCurveTo(...skin(-187,37),...skin(-145,25));
  top.quadraticCurveTo(...skin(-156,6),...skin(-107,0,0));
  top.bezierCurveTo(...skin(-69,0,-20),...skin(50,-1,-46),...skin(99,0,12));
  path(top,far?grad(0,-202,-14,15,'#ebf3ec','#b9cfdc','#829db7'):
    grad(22,-15,-101,151,'#fff1ce','#fffef1','#fffdf1','#d7e6ed'),dark,outline);
  const rim=new Path2D();
  rim.moveTo(...skin(86,2,9)); rim.bezierCurveTo(...skin(108,40),...skin(68,114),...skin(4,167));
  rim.bezierCurveTo(...skin(46,114),...skin(88,61),...skin(86,2,9));
  path(rim,far?'#fffce4':'#ffe2a4');
  for(let k=0;k<10;k++){
    const x=39-(k%4)*29-(k>3?23:0),z=31+floor(k/4)*38+11*sin(k*7);
    const l=new Path2D(); l.moveTo(...skin(x,z));
    l.quadraticCurveTo(...skin(x-24,z+18),...skin(x-37,z+12));
    l.quadraticCurveTo(...skin(x-27,z+12),...skin(x-15,z+5));
    path(l,far?'#92acbc':'#a4c4d5');
  }
}

function pelican(c,pose) {
  const {x,y,angle,size,t,q,nod,beat,wind,power,look}=pose;
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
  wing(c,pose,true);
  drawFeet(c,q,power*sin(beat-.4));
  drawBody(c);
  drawRack(c,t,.018*power*sin(beat-.65)+.012*cos(q*5),wind);
  drawHead(c,q,t,nod,look);
  scarf(c,q,wind);
  wing(c,pose,false);
  c.restore();
}
