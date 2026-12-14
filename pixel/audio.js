// Sound is opt-in. A fresh buffer source follows the SVG clock on every
// resume, so pausing the picture cannot leave the score running ahead.
(() => {
  const pic=document.getElementById('ride');
  const key=document.getElementById('note');
  const html=document.documentElement.localName==='html';
  const AudioEngine=globalThis.AudioContext||globalThis.webkitAudioContext;
  let ctx,clip,track,requested=false,first=true,level;
  if(AudioEngine)key.setAttribute('visibility','visible');
  function label(){
    key.setAttribute('aria-pressed',requested?'true':'false');
    key.setAttribute('aria-label',requested?'关闭音乐':'开启音乐');
    document.getElementById('noteTitle').textContent=requested?'关闭音乐（M）':'开启音乐（M）';
    document.getElementById('quiet').setAttribute('visibility',requested?'hidden':'visible');
    document.getElementById('playing').setAttribute('visibility',requested?'visible':'hidden');
  }
  function stop(){
    if(!track)return;
    level.gain.cancelScheduledValues(ctx.currentTime);
    level.gain.setTargetAtTime(0,ctx.currentTime,.005);
    track.stop(ctx.currentTime+.035);
    track=null;
  }
  function update(){
    stop();
    label();
    if(!requested||pic.animationsPaused())return;
    if(!clip){
      const song=seabreeze();
      clip=ctx.createBuffer(2,song.length,song.rate);
      clip.copyToChannel(song.left,0);
      clip.copyToChannel(song.right,1);
    }
    track=ctx.createBufferSource();
    level=ctx.createGain();
    level.gain.value=0;
    level.gain.setTargetAtTime(.74,ctx.currentTime,.007);
    track.buffer=clip;
    track.loop=true;
    track.connect(level);
    level.connect(ctx.destination);
    track.start(0,pic.getCurrentTime()%clip.duration);
  }
  function toggleSound(){
    if(!AudioEngine)return;
    first=false;
    requested=!requested;
    if(requested){
      ctx??=new AudioEngine();
      ctx.resume().catch(error=>{
        requested=false;stop();label();console.error(error);
      });
      if(pic.animationsPaused())togglePicture();
      else update();
    }else update();
  }
  function togglePicture(){
    if(pic.animationsPaused())pic.unpauseAnimations();
    else pic.pauseAnimations();
    if(html)syncPlayer();
    update();
  }
  key.addEventListener('click',event=>{
    event.stopPropagation();
    if(event.detail>0)key.blur();
    toggleSound();
  });
  pic.addEventListener('click',()=>first&&AudioEngine?toggleSound():togglePicture());
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.code==='KeyM'||(e.target===key&&['Enter','Space'].includes(e.code))){
      e.preventDefault();toggleSound();
    }else if(e.code==='Space'){e.preventDefault();togglePicture()}
  });
  if(html)document.getElementById('toggle').onclick=togglePicture;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)togglePicture();
  label();
})();
