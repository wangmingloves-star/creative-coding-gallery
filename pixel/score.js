// Original score "Seabreeze Express". 16 bars, 4/4, 160 BPM. All sounds are
// synthesized. Tails and delays wrap around the 24-second loop boundary.
globalThis.seabreeze = function seabreeze(){
  const rate=44100, length=rate*24, left=new Float32Array(length),right=new Float32Array(length);
  const {sin,exp,PI,abs,min,round}=Math,tau=2*PI,step=60/160/4;
  let seed=4915;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648);
  const at=t=>round((t+(t%2===1?.085:0))*step*rate);
  const freq=n=>440*2**((n-69)/12);
  function add(i,v,p){
    i%=length;
    left[i]+=v*(1-p);right[i]+=v*(1+p);
  }
  // Band-limited pulse and triangle wavetables with modest, console-like
  // quantization. The mellow bass uses a separate, rounded waveform.
  const table=(a,bits=128)=>Float32Array.from({length:2048},(_,i)=>{
    const q=tau*i/2048;
    return round(bits*a(q))/bits;
  });
  const square=table(q=>.83*sin(q)+.23*sin(3*q)+.112*sin(5*q)+.05*sin(7*q),48);
  const pluck=table(q=>.74*sin(q)+.28*sin(q*2)+.085*sin(q*3)+.055*sin(q*5),80);
  const bass=table(q=>.86*sin(q)+.26*sin(2*q)-.095*sin(3*q)+.06*sin(5*q));
  const bell=table(q=>.81*sin(q)+.22*sin(q*2)+.11*sin(q*4));
  function note(voice,n,t,d,amp,pan=0,delay=0){
    const start=at(t)+round(delay*rate),dur=step*d,hz=freq(n);
    const lead=voice===square,low=voice===bass;
    const attack=lead?.011:low?.005:.0025,release=lead?.056:low?.039:.083;
    const samples=round((dur+release)*rate);
    let pos=0;
    for(let j=0;j<samples;j++){
      const s=j/rate,i=start+j,phase=pos&2047;
      const env=min(1,s/attack,(samples-j)/(release*rate));
      const value=voice[phase]*(low?.65+.35*exp(-s*9):lead?.60+.4*exp(-s*16):exp(-s*(voice===bell?7.2:12.5)));
      const v=value*amp*env;
      add(i,v,pan);
      if(lead){
        add(i+round(step*3*rate),v*.142,.42);
        add(i+round(step*6*rate),v*.065,-.41);
      }
      pos+=hz*2048/rate*(lead?1+.0034*sin(tau*5.7*s)*min(1,5*s)-.026*exp(-s*195):1);
    }
  }
  function kit(t,type,vol){
    const kick=type==='kick',snare=type==='snare';
    const n=round(rate*(kick?.21:snare?.145:.066)),idx=at(t);
    let prev=0,smooth=0;
    for(let j=0;j<n;j++){
      const s=j/rate,x=noise(),h=(x-prev)*.5;
      smooth+=.49*(x-smooth);prev=x;
      const v=kick?sin(tau*(56*s+1.7*(1-exp(-s*52))))*exp(-s*22)+h*.13*exp(-s*400):
        snare?(.65*smooth+.46*h)*exp(-s*28)+.34*sin(tau*186*s)*exp(-s*37):
        (h+.21*Math.sign(sin(tau*5367*s)))*exp(-s*72);
      add(idx+j,v*vol*min(1,j/20,(n-j)/110),kick?0:snare?-.08:.23);
    }
  }
  // Each entry has a bass note followed by the airy upper chord voicing.
  const D=[38,57,61,64,66],Bm=[35,57,59,62,66],G=[43,55,59,62,66],A=[33,55,59,61,64],
    Fm=[42,57,61,64,69],B7=[35,57,59,63,66],Em=[40,55,59,62,66],D6=[38,57,59,62,66];
  const chart=[[D],[Bm],[G],[A],[Fm],[B7],[Em,A],[D6,A],
               [G],[A],[Fm],[Bm],[Em],[Fm,B7],[Em,A],[D6,A]];
  // Pitch, start and length in sixteenths.
  const tune=[
    [[74,0,2.5],[78,3,1.4],[81,6,3.1],[78,10,1.6],[76,12,2.6]],
    [[74,0,4],[71,6,2.3],[69,10,1.5],[71,12,1.4],[74,14,1.3]],
    [[79,0,2.9],[78,4,1.3],[76,6,2.4],[74,10,3.2]],
    [[73,0,1.6],[74,2,1.4],[76,4,3.4],[69,10,1.7],[73,12,1.7],[76,14,1.6]],
    [[78,0,3],[81,4,1.4],[85,6,3.7],[81,11,1.3],[78,13,2]],
    [[75,0,2.4],[78,3,1.4],[81,6,1.5],[83,8,3.6],[81,13,1.6]],
    [[79,0,2.8],[78,4,1.4],[76,6,2.4],[73,10,1.7],[76,12,2.2]],
    [[74,0,6.5],[69,10,1.4],[71,12,1.4],[73,14,1.4]],
    [[74,0,3.2],[71,4,1.5],[79,6,4.1],[78,12,2.6]],
    [[76,0,2.3],[73,3,1.5],[69,6,2.9],[73,10,1.4],[76,12,2.7]],
    [[78,0,2.2],[76,3,1.6],[73,6,2.7],[69,10,3.4]],
    [[71,0,4.2],[74,6,2.6],[78,10,3.7]],
    [[79,0,2.4],[83,3,1.6],[81,6,2.8],[79,10,1.4],[78,12,1.6],[76,14,1.6]],
    [[78,0,3.4],[73,6,1.4],[75,8,2.8],[78,12,2.5]],
    [[76,0,2.6],[79,3,1.7],[83,6,1.5],[81,8,2.4],[76,11,1.7],[73,14,1.5]],
    [[74,0,6.3],[69,10,1.9],[73,14,1.4]]
  ];
  chart.forEach((bar,b)=>{
    const start=b*16;
    tune[b].forEach(([n,t,d])=>note(square,n,start+t,d,.112,-.055));
    bar.forEach(([root,...chord],m)=>{
      const offset=start+m*8;
      note(bass,root,offset,4.8,.215);
      note(bass,root+7,offset+6,1.7,.154);
      if(bar.length===1){
        note(bass,root+12,offset+9,2.3,.15);
        note(bass,root+7,offset+12,2.7,.168);
      }
      for(const t of bar.length===1?[2,6,10,14]:[2,6]){
        chord.forEach((n,j)=>note(pluck,n,offset+t,1.8,t%8===2?.050:.039,(j-1.7)*.19,.009*j));
      }
    });
    if(b%2 || b===12) {
      const chord=bar[bar.length-1].slice(1);
      for(let j=0;j<4;j++)note(bell,chord[j]+12,start+9+j*2,2.1,.049,.29);
    }
    for(const t of [0,6,10])kit(start+t,'kick',t===0?.29:.175);
    for(const t of [4,12])kit(start+t,'snare',.157);
    for(let t=0;t<16;t+=2)kit(start+t,'hat',t%4?.057:.026);
    if(b%4===3) {kit(start+14,'snare',.09);kit(start+15,'snare',.064)}
  });
  for(const channel of [left,right])for(let i=0;i<length;i++)channel[i]=.93*Math.tanh(channel[i]*1.8);
  return {rate,length,left,right};
};
