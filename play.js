(() => {
  const get = id => document.getElementById(id);
  const html = document.documentElement.localName === "html";
  const stage = get("ride");
  const main = html && document.querySelector('main');
  const staticScene = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = Object.fromEntries(Object.keys(ridePose(0).tx).map(id=>[id,get(id)]));
  let running = !staticScene, time = 0, clock = null, wake = null;
  let renderOcean;
  const gulls = [
    [186,190,.69,14,6], [123,151,.48,15,10], [41,169,.57,16,8],
    [1410,249,.44,28,6], [1486,226,.56,30,7], [1379,208,.32,26,5]
  ].map(([x,y,k,v,h],i)=>({x,y,k,v,h,node:get('gull'+i)}));
  function fly(t){
    const {sin,cos} = Math;
    gulls.forEach(({node,x,y,k,v,h},i)=>{
      const xx = ((x+100+v*t)%1800)-100;
      const yy = y + 17*sin(.34*t+i*.85) + h*sin(.79*t+i);
      const pulse = Math.max(0,sin(1.12*t+i*1.7));
      const beat = sin((9.5+i*.13)*t+4*i);
      const rise = 6+3*sin(t*2+i)+pulse*beat*16;
      node.setAttribute("opacity", .67+k*.26);
      node.setAttribute("transform",`translate(${xx} ${yy}) scale(${k}) rotate(${7*cos(.65*t+i)})`);
      for(let w=0;w<2;w++) {
        const m=w?-1:1, d=rise*(w?.8:1.1), bend = d*.7+5;
        const tip = -d*1.4+5-3*pulse*cos(9.5*t+4*i);
        node.children[w].setAttribute('d',`M-4 1 Q${m*7} ${-bend} ${m*16} ${-bend}
          Q${m*25} ${-bend+1} ${m*36} ${tip}
          Q${m*22} ${-bend+6} ${m*16} ${-bend+4} Q${m*11} ${-bend+6} 3 3Z`);
      }
    });
  }
  function drawRide(t) {
    const pose = ridePose(t);
    for (const key in nodes) nodes[key].setAttribute("transform",pose.tx[key]);
    for (const id of ['far','near']) get(id+'Contour').setAttribute('d',pose.feathers[id]);
    get('chainMotion').setAttribute('stroke-dashoffset',pose.chain);
    const pan = 10*Math.sin(.074*t)+2*Math.sin(.36*t);
    get('landscape').setAttribute('x',-16-pan);
    renderOcean?.(t,pose.scroll,pan);
    fly(t);
  }
  globalThis.drawRide = drawRide;
  function frame(stamp){
    if (!running) return;
    if (clock!==null) time += Math.min(.1,(stamp-clock)*.001);
    clock=stamp;
    drawRide(time);
    wake=requestAnimationFrame(frame);
  }
  let idle;
  function controls(){
    if (!html) return;
    main.classList.remove('idle');
    clearTimeout(idle);
    if(running) idle=setTimeout(()=>main.classList.add('idle'),2000);
  }
  function play(state) {
    running=state;
    clock=null;
    if(wake!==null) cancelAnimationFrame(wake);
    if(running) wake=requestAnimationFrame(frame);
    if(html){
      main.classList.toggle('paused',!running);
      get('toggle').setAttribute('aria-label',running?'暂停':'播放');
      controls();
    }
  }
  function toggle(){play(!running)}
  function fullscreen(){
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }
  document.addEventListener('visibilitychange',()=>{clock=null});
  document.addEventListener('keydown',e=>{
    if(e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.code==='Space'){e.preventDefault();toggle()}
    if(e.code==='KeyF' && html && document.fullscreenEnabled)fullscreen();
  });
  stage.addEventListener('click',toggle);
  if(html) {
    get("toggle").addEventListener('click',toggle);
    if(document.fullscreenEnabled) {
      get('full').addEventListener('click',fullscreen);
      document.addEventListener('fullscreenchange',()=>get('full').setAttribute('aria-label',document.fullscreenElement?'退出全屏':'全屏'));
    } else get('full').style.display='none';
    main.addEventListener('pointermove',controls);
  }
  const photo = new Image();
  photo.onload = () => {
    renderOcean = makeCoast(get('surf'),photo);
    drawRide(time);
  };
  photo.src = get('landscape').getAttribute('href');
  drawRide(0);
  play(running);
})();
