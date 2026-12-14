const fs=require('node:fs');
require('./score.js');
const {rate,length,left,right}=seabreeze();
const pcm=Buffer.alloc(4*length+44);
pcm.write('RIFF');pcm.writeUInt32LE(4*length+36,4);pcm.write('WAVEfmt ',8);
pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(2,22);
pcm.writeUInt32LE(rate,24);pcm.writeUInt32LE(4*rate,28);pcm.writeUInt16LE(4,32);pcm.writeUInt16LE(16,34);
pcm.write('data',36);pcm.writeUInt32LE(4*length,40);
let peak=0,power=0;
for(let i=0;i<length;i++)for(const [j,v] of [[0,left[i]],[1,right[i]]]){
  pcm.writeInt16LE(Math.round(32767*v),44+4*i+2*j);
  peak=Math.max(peak,Math.abs(v));power+=v*v;
}
const dbfs=x=>(20*Math.log10(x)).toFixed(1);
console.log('seconds',length/rate,'peak dBFS',dbfs(peak),'rms dBFS',dbfs(Math.sqrt(power/(2*length))));
fs.writeFileSync('pixel-music.wav',pcm);
