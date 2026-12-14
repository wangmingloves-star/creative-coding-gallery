const $=name=>document.querySelector(name);
const canvas=$('canvas'), main=$('main'), c=canvas.getContext('2d',{alpha:false});
let W,H,scale,frame=0,now=0,last=0,boostStart=-10,autoHide;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let audible=false,sound=null,prevStroke=0,prevPower=0;
const startAt=new URLSearchParams(location.search).get('at');
let night=new URLSearchParams(location.search).has('night');
$('#time').setAttribute('aria-pressed',String(night));
if(startAt!==null && Number.isFinite(+startAt)){now=mod(+startAt,24); paused=true}

function position(time) {
  const t=mod(time,24),q=TAU*t/24;
  const age=time-boostStart;
  const wind=age<2.35?sin(PI*age/2.35)**2:0;
  const skim=pulse(t,7.6,1.42)+.83*pulse(t,18.63,1.6);
  const look=skim+.69*pulse(t,3.73,.55)+.6*pulse(t,12.9,.76);
  const beat=22*q+.86*sin(3*q-.1)+.45*sin(q)-.07;
  const strength=(peak,duration)=>pulse(mod(t-peak+12,24),12,duration);
  const power=clamp(.082+.84*strength(2.6,1.07)+.95*strength(8.83,1.48)
          +.74*strength(14.13,1.16)+.92*strength(19.8,1.53)+.56*wind);
  const bank=.106*sin(4*q+.27)+.046*sin(7*q);
  const scaleByHeight=min(1,H/900,W/1290);
  const size=(.985+.044*sin(q*2+.12)+.024*cos(q*3)-.075*skim+.016*wind)*scaleByHeight;
  const safe=clamp((W-1110)/435,.32,1.44);
  const x=W*.495+(49*sin(q*2-.42)-27*sin(q*3)+55*wind-55*skim)*safe;
  const descent=59+max(0,H-1120)*.27;
  const y=H*(.538-.085*clamp(H/W-.85))+sin(q*4+.86)*19+15*cos(3*q)-15*power*sin(beat-.78)+descent*skim-73*wind;
  const angle=-.016+.018*power*sin(beat-.68)+.02*cos(4*q-.44)+.035*sin(2*q)-.084*wind;
  const nod=-angle*.72+.023*sin(6*q-.5)+.022*power*sin(beat-.98)+.151*look-.08*wind;
  return {x,y:max(y,385*size+18),size,angle,t,q,beat,power,bank,wind,skim,nod,look};
}

function breezes(c,W,H,pose) {
  const {q,t,wind,skim}=pose;
  const rand=rng(9332);
  c.save();
  for(let i=0;i<54;i++){
    const z=rand(),x=mod((W+640)*(rand()-t/24*(3+round(13*z))),W+640)-320;
    const y=H*(.055+.9*rand())+17*sin(q*7+i), b=rand();
    const a=i<25?.26+.18*sin(11*q+i):wind*.72;
    if(a<=.02)continue;
    c.globalAlpha=a;
    c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+34+wind*30,y-3,x+61+106*b+wind*80,y-1);
    c.lineTo(x+16,y+z*2); c.fillStyle='#ffffea'; c.fill();
  }
  c.restore();
}

function finish(c,W,H) {
  // A stationary layer of fine tooth keeps the sky and paint from banding.
  const tex=finish.tex ||= paintLayer(192,192,1,ctx=>{
    const a=ctx.createImageData(192,192), r=rng(187);
    for(let i=0;i<a.data.length;i+=4) {
      const v=r()>.5?255:3;
      a.data[i]=a.data[i+1]=a.data[i+2]=v;
      a.data[i+3]=r()*13;
    }
    ctx.putImageData(a,0,0);
  });
  c.save(); c.resetTransform();
  c.fillStyle=c.createPattern(tex,'repeat'); c.fillRect(0,0,c.canvas.width,c.canvas.height);
  c.restore();
}
function scene(c,time,ratio) {
  // Start every exposure on a clean cel, even immediately after a resize.
  c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);
  c.setTransform(ratio,0,0,ratio,0,0);
  const p=position(time), {q,wind,t,skim}=p;
  const h=H*(H>W?.661:.638)+17*sin(2*q-.52)+7*cos(q*3)-23*skim+12*wind;
  const sunX=W*.835+33*sin(q-.4), distance=mod(t/24,1);
  sky(c,W,H,h,sunX,q);
  seabirds(c,W,h,q);
  water(c,W,H,h,sunX,p);
  promontory(c,W,h,t,q,H>W);
  yacht(c,mod(W*.89+100-distance*(W+200)*2,W+200)-100,h+54,.77,q,true);
  yacht(c,mod(W*.335+80-distance*(W+160),W+160)-80,h+31,.395,q,false);
  waves(c,W,H,h,p);
  leapers(c,W,H,h,p);
  breezes(c,W,H,p);
  pelican(c,p);
  // At the bottom of each skimming downstroke, release spray from the
  // lowest primary. It stays on the water as the camera follows the bird.
  for(const contact of [6.96,7.83,8.78,17.76,18.74,19.85]) {
    const age=t-contact;
    if(age<0||age>.79)continue;
    const at=position(time-age);
    if(at.wind>.08)continue;
    const rig=wingRig(at,false);
    const point=[0,1,2,3].map(i=>{
      const [x,y]=rig.tip(i,1);
      return [at.x+at.size*(x*cos(at.angle)-y*sin(at.angle)),at.y+at.size*(y*cos(at.angle)+x*sin(at.angle))];
    }).sort((a,b)=>b[1]-a[1])[0];
    if(point[1]>h)spray(c,point[0]-age*791,point[1],age/.79,at.skim*1.25);
  }
  if(night){
    c.save(); c.globalCompositeOperation='multiply';
    const {grad}=art(c);
    c.fillStyle=grad(0,0,W,H,'#c3c1ff','#d9ddff','#ffebf9');
    c.fillRect(0,0,W,H);c.restore();
  }
  finish(c,W,H);
  return p;
}

function resize(){
  const w=main.clientWidth, h=main.clientHeight;
  if(!w||!h)return;
  const unit=min(h/900,w/1180);
  W=w/unit; H=h/unit;
  const dpi=min(max(1,window.devicePixelRatio||1),sqrt(3990000/(w*h)),4096/max(w,h));
  scale=unit*dpi;
  canvas.width=max(1,floor(w*dpi)); canvas.height=max(1,floor(h*dpi));
  scene(c,now,scale);
}

function tick(ms){
  if(paused||document.hidden)return;
  if(last)now+=min(.125,(ms-last)*.001);
  last=ms;
  const p=scene(c,now,scale);
  const stroke=sin(p.beat+.23);
  if(stroke>0 && prevStroke<=0 && p.power>.25 && prevPower>0 && audible)sound.flap(p.power);
  prevStroke=stroke; prevPower=p.power;
  frame=requestAnimationFrame(tick);
}
function show(){
  main.classList.remove('quiet'); clearTimeout(autoHide);
  if(!paused) autoHide=setTimeout(()=>main.classList.add('quiet'),2600);
}
function sync() {
  cancelAnimationFrame(frame); last=0;
  const active=!document.hidden&&!paused;
  if(active) frame=requestAnimationFrame(tick);
  if(sound)sound.setActive(audible&&active);
  $('#play').setAttribute('aria-label',paused?'播放':'暂停');
  $('#sound').setAttribute('aria-pressed',String(audible));
  show();
}
function toggle(){paused=!paused;sync()}
function music(){
  if(!sound) sound=createBreezeSound();
  audible=!audible;
  if(audible) paused=false;
  sync();
}
function lift(){
  if(paused)toggle();
  if(now-boostStart>2.27){
    boostStart=now;
    if(audible)sound.bell();
  }
}
function changeLight(){
  night=!night;
  $('#time').setAttribute('aria-pressed',String(night));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&canvas.animate){
    canvas.animate([{opacity:.4},{opacity:1}],{duration:390,easing:'ease-out'});
  }
  scene(c,now,scale);
}
function snapshot(){
  const stamp=mod(now,24).toFixed(2);
  const photo=document.createElement('canvas'), k=3200/max(W,H);
  photo.width=round(W*k); photo.height=round(H*k);
  scene(photo.getContext('2d',{alpha:false}),now,k);
  photo.toBlob(blob=>{
    if(!blob)return;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download='借风去海边-'+stamp+'s.png';
    a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  },'image/png');
}
const full=$('#screen');
full.hidden=!document.fullscreenEnabled;
async function fullscreen(){
  if(full.hidden)return;
  if(document.fullscreenElement)await document.exitFullscreen();
  else await main.requestFullscreen();
}
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  full.setAttribute('aria-pressed',String(on));
  full.setAttribute('aria-label',on?'退出全屏':'全屏');
  resize();
});
for(const [button,action] of [[full,fullscreen],[$('#play'),toggle],[$('#time'),changeLight],[$('#sound'),music],[$('#photo'),snapshot],[$('#lift'),lift]]){
  button.addEventListener('click',e=>{show();if(e.detail)button.blur();action()});
}
canvas.addEventListener('click',lift);
main.addEventListener('pointermove',show,{passive:true});
main.addEventListener('pointerdown',show,{passive:true});
document.addEventListener('visibilitychange',sync);
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
  const action={Space:toggle,KeyM:music,KeyF:fullscreen,KeyT:changeLight,KeyS:snapshot,ArrowUp:lift}[e.code];
  if(!action || (e.code==='Space'&&e.target.tagName==='BUTTON'))return;
  e.preventDefault(); show(); action();
});
window.addEventListener('resize',resize);
resize(); sync();
