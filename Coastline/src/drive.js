(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const app=$('app'), scene=$('scene'), pause=$('pause');
  const themes=['day','sunset','night'], labels=['晴天','日落','星夜'];
  const keyMap={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',
    ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up'};
  const keys=new Set(), touches=new Map(), active=new Set(), taps=new Map();
  const fresh=()=>({trip:0,speed:88,lateral:1.84,steer:0,braking:false,time:0,cruise:true});
  const game={...fresh(),theme:'day',paused:false};
  const bars=Array.from($('tach').children);
  const clamp=(n,low,high)=>Math.min(high,Math.max(n,low));
  let lastSpeed=-1, dirty=true, last=0, noticeTimer=0;
  function notice(text) {
    clearTimeout(noticeTimer);
    $('notice').textContent=text;
    $('notice').classList.add('visible');
    noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),1550);
  }
  function resize(){
    const ratio=app.clientWidth/Math.max(1,app.clientHeight);
    const h=clamp(Math.round(410/Math.sqrt(ratio*.76)),286,506);
    scene.width=Math.max(1,Math.round(h*ratio));
    scene.height=h;
    dirty=true;
  }
  function updateMeter(){
    const n=Math.round(game.speed);
    if(n===lastSpeed)return;
    lastSpeed=n;
    $('speed').innerHTML=Type.speed(n);
    $('unit').setAttribute('transform','translate('+(n>99?37:27)+' 8)');
    $('telemetry').setAttribute('aria-label',n+' 公里每小时');
    bars.forEach((el,i)=>el.setAttribute('opacity',i<Math.round(n/9.55)?'1':'.16'));
  }
  function buttonState(btn,value,title){
    btn.setAttribute('aria-pressed',value);
    btn.setAttribute('aria-label',title);
    btn.setAttribute('title',title);
  }
  function refreshKeys(){
    active.clear();
    keys.forEach(k=>active.add(keyMap[k]));
    touches.forEach(k=>active.add(k));
    taps.forEach((_,k)=>active.add(k));
    for(const k of ['up','down','left','right'])$(k).classList.toggle('active',active.has(k));
  }
  function release(){
    touches.clear();keys.clear();taps.clear();refreshKeys();
    game.braking=false;
  }
  function setPaused(on){
    game.paused=on;
    $('freeze').hidden=!on;
    app.classList.toggle('paused',on);
    $('mileage').textContent='已行驶 '+(game.trip/1000).toFixed(2)+' KM';
    buttonState(pause,on,on?'继续驾驶 (空格)':'暂停 (空格)');
    release();
    window.radio.update(game.speed,on);
    dirty=true;
    last=0;
  }
  function changeTheme(){
    const i=(themes.indexOf(game.theme)+1)%themes.length;
    game.theme=themes[i]; app.dataset.theme=game.theme;
    const text=labels[i]+' · 切换到'+labels[(i+1)%3]+' (T)';
    $('light').setAttribute('aria-label',text); $('light').setAttribute('title',text);
    dirty=true;
  }
  function toggleMusic(){
    const on=window.radio.toggle();
    buttonState($('music'),on,on?'关闭音乐与引擎声 (M)':'开启音乐与引擎声 (M)');
    if(on)notice('♫  Window Seat');
  }
  async function fullscreen(){
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch(err) {
      notice('当前窗口不支持全屏');
    }
  }
  if(!document.fullscreenEnabled)$('screen').hidden=true;
  document.addEventListener('fullscreenchange',()=>{
    const on=!!document.fullscreenElement;
    buttonState($('screen'),on,on?'退出全屏 (F)':'全屏 (F)');
    resize();
  });
  function toggleHud(){
    const hidden=app.classList.toggle('quiet');
    if(hidden)notice('按 H 或轻触画面恢复界面');
  }
  function cruise(){
    game.cruise=true;
    if(game.paused)setPaused(false);
    notice('自动巡航');
  }
  function restart(){
    Object.assign(game,fresh());
    setPaused(false);
  }
  $('light').onclick=changeTheme;
  $('music').onclick=toggleMusic;
  $('screen').onclick=fullscreen;
  pause.onclick=()=>setPaused(!game.paused);
  $('resume').onclick=()=>setPaused(false);
  $('restart').onclick=restart;
  $('cruise').onclick=cruise;
  scene.onclick=toggleHud;
  function tap(key){
    taps.set(key,.12);
    refreshKeys();
  }
  for(const button of document.querySelectorAll('[data-drive]')){
    const key=button.dataset.drive;
    button.addEventListener('pointerdown',e=>{
      e.preventDefault();
      if(game.paused)return;
      button.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,key);
      tap(key);
    });
    const stop=e=>{touches.delete(e.pointerId);refreshKeys()};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,stop);
    button.oncontextmenu=e=>e.preventDefault();
    // Assistive activation and very short clicks also register an input.
    button.addEventListener('click',e=>{
      if(e.detail!==0||game.paused)return;
      tap(key);
    });
  }
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const k=e.code;
    if(keyMap[k]){
      e.preventDefault();
      if(!game.paused&&!e.repeat){keys.add(k);tap(keyMap[k])}
      return;
    }
    if(e.repeat)return;
    switch(k){
      case 'Space': case 'KeyP':setPaused(!game.paused);break;
      case 'Escape':if(game.paused)setPaused(false);else app.classList.remove('quiet');break;
      case 'KeyF':fullscreen();break;
      case 'KeyM':toggleMusic();break;
      case 'KeyT':changeTheme();break;
      case 'KeyC':cruise();break;
      case 'KeyH':toggleHud();break;
      case 'KeyR':restart();break;
      default:return;
    }
    e.preventDefault();
  });
  window.addEventListener('keyup',e=>{if(keys.delete(e.code))refreshKeys()});
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{release();last=0});
  window.addEventListener('resize',resize);
  function integrate(dt) {
    const accel=active.has('up'),brake=active.has('down');
    const turn=Number(active.has('right'))-Number(active.has('left'));
    if(accel||brake||turn)game.cruise=false;
    const speed=game.speed;
    game.braking=brake;
    if(brake)game.speed-=65*dt;
    else if(accel)game.speed+=(44-.128*speed)*dt;
    else if(game.cruise)game.speed+=(88+4*Math.sin(game.time*.44)-speed)*(1-Math.exp(-dt*1.68));
    else game.speed-=dt*(1.45+.00038*speed*speed);
    game.speed=clamp(game.speed,0,172);
    const moving=Math.min(1,speed/22);
    const aim=game.cruise?clamp((1.84-game.lateral)*.44,-.7,.7):turn;
    game.steer+=(aim-game.steer)*(1-Math.exp(-dt*10));
    const pos=game.lateral+game.steer*(2.9+.014*speed)*dt*moving;
    game.lateral=clamp(pos,-2.94,2.94);
    if(Math.abs(pos)>2.94&&turn*pos>0){
      game.steer*=.7;
      game.speed=Math.max(Math.min(19,speed),game.speed-dt*48);
    }
    game.trip+=dt*(speed+game.speed)/7.2;
    game.time+=dt;
    for(const [key,remaining] of taps){
      if(remaining>dt)taps.set(key,remaining-dt);
      else {taps.delete(key);refreshKeys()}
    }
    window.radio.update(game.speed,game.paused);
  }
  function frame(now){
    const dt=last?clamp((now-last)*.001,0,.075):0;
    last=now;
    if(!game.paused&&!document.hidden)integrate(dt);
    if(dirty||!game.paused){
      Coast.render(scene,game);
      updateMeter();
      $('poster')?.remove();
      dirty=false;
    }
    requestAnimationFrame(frame);
  }
  resize();
  requestAnimationFrame(frame);
})();
