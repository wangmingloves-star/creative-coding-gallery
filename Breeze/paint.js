const {sin,cos,abs,PI,floor,ceil,round,max,min,sqrt,hypot,pow,exp} = Math;
const TAU = 2*PI, lengthInSeconds = 24;
const clamp = (x,a=0,b=1)=>max(a,min(b,x));
const mix = (a,b,v)=>a+(b-a)*v;
const mod = (x,l)=>x-l*floor(x/l);
const pulse = (x,center,r)=>exp(-(((x-center)/r)**2));
function rng(seed) {
  return () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0)/4294967296;
}
const outlines=new Map();
function inkPath(d) {
  if(typeof d!=='string') return d;
  let shape=outlines.get(d);
  if(!shape) {
    shape=new Path2D(d);
    outlines.set(d,shape);
  }
  return shape;
}
function art(c) {
  c.lineCap=c.lineJoin='round';
  function path(d,fill,stroke,w=1.8) {
    const p=inkPath(d);
    if(fill){c.fillStyle=fill; c.fill(p)}
    if(stroke){c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p)}
  }
  function line(d,col,w) {path(d,null,col,w)}
  function oval(x,y,a,b,col,r=0,stroke,w) {
    const p=new Path2D();
    p.ellipse(x,y,a,b,r,0,TAU); path(p,col,stroke,w);
  }
  function grad(x,y,x2,y2,...cols) {
    const g=c.createLinearGradient(x,y,x2,y2);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col)); return g;
  }
  return {path,line,oval,grad};
}
function glow(c,x,y,r,col,edge) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col); g.addColorStop(1,edge);
  c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
}
function star(c,x,y,s,col,tilt=0) {
  c.save(); c.translate(x,y); c.rotate(tilt); c.scale(s,s);
  c.fillStyle=col; c.fill(inkPath('M0 -1.55 Q.075 -.1 1.03 0 Q.07 .09 0 1.55 Q-.09 .1 -1.03 0 Q-.07 -.095 0 -1.55Z'));
  c.restore();
}
function paintLayer(w,h,scale,painter) {
  const el=document.createElement('canvas');
  el.width=ceil(w*scale); el.height=ceil(h*scale);
  const c=el.getContext('2d');
  c.scale(scale,scale); c.lineCap=c.lineJoin='round';
  painter(c);
  return el;
}
const deep='#1c3144', blueLine='#55718a', bright='#fffef1';
