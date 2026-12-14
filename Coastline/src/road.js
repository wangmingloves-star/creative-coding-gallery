// Software perspective renderer. Distances are metres, the camera looks down the road tangent.
const Coast = (() => {
  const {abs,cos,sin,max,min,round,floor,PI,sqrt}=Math;
  const colors={
    day:['#62687d','#636a7f','#555f78','#707789','#f9f4db','#e2dcb9','#ed5843','#fff0b2','#edba6f','#deb06e','#9bbd43','#c4da47','#609643','#263a63','#7595ad','#fff2cf','#c04d36','#373954','#444b67','#55cfbd','#9eede0','#e4fffa'],
    sunset:['#675774','#685977','#564963','#766581','#ffe4af','#dfac8b','#e7454a','#ffb75b','#d98a58','#c17764','#918546','#dda340','#736742','#45305b','#927692','#ffe29f','#ce4832','#422343','#503954','#ba7599','#f29f91','#ffdf9e'],
    night:['#252a4d','#272b51','#1d2143','#343864','#98accf','#8396b7','#b13654','#ede2a4','#605a73','#524964','#21465a','#405866','#183850','#0f1634','#415880','#a3c5ea','#dc3e45','#151936','#202044','#135a7b','#2d89a0','#81b6c8']
  };
  const stripeWidths=[.076,.065,.05,.07,.062,.05];
  const bend=z=>18*(1-cos(z*.019))+8*(1-cos(z*.029))+35*sin(z*.008);
  const tangent=z=>.342*sin(z*.019)+.232*sin(z*.029)+.28*cos(z*.008);
  const hill=z=>.84*sin(z*.023-.3)+.58*sin(z*.037+.9);
  const noise=(x,k=0)=>{
    let n=Math.imul(x,239017)+Math.imul(k,449);
    n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);
    return ((n^(n>>>16))>>>0)/4294967296;
  };
  const palmGap=23;
  const palmZ=i=>i*palmGap+15+6*noise(i,12);
  const palmSize=i=>6.2+3*noise(i,43);
  const prom=shape=>Math.min(1,Math.max(0,shape));
  // Horizon and focal length stay stable through the rolling hills.
  function render(canvas,game) {
    const {trip:s,lateral,steer,time,theme,braking,speed}=game;
    const w=canvas.width,h=canvas.height, H=round(h*.42);
    const c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    const scope=min(1,w/(h*1.35)), focal=h*(.49+.65*scope);
    const camera=3.12, carY=round(h*(.75+.063*scope)), near=focal*camera/(carY-H);
    const off=lateral, camShift=off*.82+.34;
    const pitch=tangent(s), base=bend(s), baseY=hill(s);
    const yaw=(pitch-.28)*.74;
    const o=w*.5;
    const terrain=z=>camera+(baseY-hill(s+z))*.78/(1+(z/56)**2);
    const curve=z=>{
      // Further than the next bend, converge to the last visible road heading.
      const d=z<46?z:46+22*(1-Math.exp((46-z)/22));
      return (bend(s+d)-base-pitch*d)*z/(d*sqrt(1+pitch*pitch));
    };
    const nearCurve=curve(near);
    const look=nearCurve/near+.024;
    function project(z,dx=0) {
      const p=focal/z;
      return {x:o+p*(curve(z)+dx-camShift)-focal*look,y:H+p*terrain(z),p};
    }
    const C=colors[theme], R=(x,y,l,t,col)=>{
      c.fillStyle=col; c.fillRect(round(x),round(y),round(l),round(t));
    };
    function blit(img,mid,ground,height) {
      const width=round(height*img.width/img.height);
      c.drawImage(img,round(mid-width/2),round(ground)-round(height),width,round(height));
    }
    const head=Art.cape(theme), headScale=min(h/355,w/410);
    const shoreX=round(w*.218-yaw*w*.16);
    drawSkySea(c,w,h,H,time,yaw,theme,()=>{
      c.drawImage(head,shoreX,H-round(150*headScale),round(880*headScale),round(172*headScale));
      if(theme==='night'){
        const x=shoreX+148*headScale,y=H-63*headScale;
        const rotation=time*.91;
        const beam=round(156*headScale*cos(rotation));
        for(let i=0;i<abs(beam);i++){
          c.globalAlpha=.16*(1-i/abs(beam));
          const size=1+floor(i*.07);
          R(x+i*Math.sign(beam),y-size,1,2*size+1,'#fff8b3');
        }
        c.globalAlpha=.1+.18*Math.max(0,sin(rotation))**22;
        for(let j=-7;j<=7;j++){
          const half=round(sqrt(49-j*j));
          R(x-half,y+j,half*2+1,1,'#fff5ac');
        }
        c.globalAlpha=1;
      }
    });
    const roadShadow=theme==='day'?'#3d475f':theme==='sunset'?'#4d3858':'#191e3b';
    // Recover world depth for each row using the local height of the road.
    // The top of each bank, both verges and all stripes share this projection.
    const barrier=[];
    let lastZ=301;
    for(let y=H+1;y<h;y++) {
      const yScale=focal/(y-H);
      let z=min(lastZ,camera*yScale);
      for(let j=0;j<4;j++) z=min(lastZ,terrain(z)*yScale);
      if(z>=300)continue;
      lastZ=z;
      const p=focal/z,x=o+(curve(z)-camShift)*p-focal*look;
      const world=s+z, row=floor(world*3), seed=floor(world*14);
      function run(a,b,col) {
        const l=round(x+a*p),r=round(x+b*p);
        if(l>=w||r<=0||r<=l)return;
        c.fillStyle=col;c.fillRect(l,y,r-l,1);
      }
      const low=sin(world*.24)+.34*cos(world*.49), sand=-7.6-.55*low;
      const tide=sand-.72+sin(.8*time+world*.3)*.23;
      run(tide-1.8,tide-.46,C[19]);
      run(tide-.46,tide,C[20]);
      run(tide-.08-noise(row)*.19,tide+.16,C[21]);
      run(tide+.16,sand,C[9]);
      run(sand,-4.3,C[8]);
      run(4.32,5.45,C[8]);run(5.44,5.93,C[10]);
      const margin=round(x+5.76*p);
      R(margin,y,w-margin,1,C[12]);
      for(let j=0;j<7;j++) {
        const a=4.74+noise(seed,j)*1.72, b=a+.06+noise(row,j)*.42;
        run(a,b,C[j<4?9:11]);
        if(j<3)run(-b-.33,-a-.32,C[j===0?7:9]);
      }
      run(-4.42,4.42,C[noise(row*7)>.66?1:0]);
      const stripe=(floor(world/2.85)&1);
      for(const side of [-1,1]) {
        const band=(a,b,col)=> side>0?run(a,b,col):run(-b,-a,col);
        band(3.74,4.42,C[2]); band(4.34,4.72,C[stripe?6:4]);
        band(4.71,4.81,C[stripe?16:5]);band(4.05,4.20,C[4]);
        band(3.54,3.70,C[1]);
        for(let j=0;j<5;j++) {
          const a=.28+noise(seed+j,side*16)*3.71;
          band(a,a+stripeWidths[j]*noise(row,j)*1.8,C[noise(seed,6)> .5?3:2]);
        }
      }
      if(world%8.8<4.3)run(-.10,.10,C[4]);
      // Palm shadows are projected across the asphalt as the car passes each tree.
      const i=round((world-15)/palmGap), d=world-palmZ(i);
      if(abs(d)<5) {
        const crown=5.9-palmSize(i)*.58;
        if(abs(d-.6)<.25)run(crown,5.94,roadShadow);
        const offset=.52;
        for(let j=0;j<10;j++){
          const a=j*.628+.25,b=sin(a), t=(d-offset)/b;
          if(t<0||t>2.45)continue;
          const l=crown+cos(a)*t, len=(.03+.34*sin(t*1.28))*noise(seed,1)/abs(b)+.06;
          run(l-len,l+len,roadShadow);
        }
      }
      if(theme==='night'&&z>near+1&&z<near+38){
        const t=prom((z-near-1)*.24)*prom(1-(z-near)/38);
        c.globalAlpha=t*.27;
        const spread=min(3,(z-near)*.20+.32);
        run(lateral-spread-.7,lateral+spread+.7,'#ffdd9e');
        c.globalAlpha=1;
      }
      const railX=x-5.11*p;
      if(railX>-30&&railX<w+80&&z<138){
        barrier.push({x:railX,y,p,z});
        run(-5.1,-4.81,C[9]);
      }
    }
    // Roadside objects use the same camera as the scanline surface.
    // Process distant props first so that the foreground always occludes them.
    const items=[];
    function group(spacing,offset,place) {
      for(let i=max(0,floor((s-offset)/spacing)-1);i*spacing+offset<s+210;i++)place(i,i*spacing+offset-s);
    }
    function add(kind,z,dx,size,seed,flip=false) {
      if(z<1.2||z>160)return;
      const {x,y,p}=project(z,dx);
      const ht=size*p;
      if(x< -ht*1.3||x>w+ht*1.3||y-ht>h||ht<1)return;
      items.push({kind,z,x,y,ht,seed,flip});
    }
    group(4.2,0,(i,z)=>{
      const k=noise(i,3),high=2.1+3.8*(.5+.5*sin((s+z)*.057+1.1));
      const size=high+2.3*k;
      add('rock',z,7.65+.66*size+noise(i)*.65,size,i);
      add('shrub',z-.3,6.7+.8*k,.85+k*1.5,i+5);
      add('shrub',z-.8,5.83+noise(i)*.6,.51+k*.65,i+2);
      add('agave',z-1.4,5.08+noise(i)*.45,.41+.38*noise(i,10),i);
      if(noise(i,10)<.5)add('shrub',z,-5.61,.45+.55*k,i+4);
    });
    group(palmGap,15,(i)=>{
      const z=palmZ(i)-s;
      add('palm',z,6.3+noise(i,5)*.94,palmSize(i),i);
      if(i%4===2) add('palm',z+5,6.6,5.1,i+1,true);
    });
    group(113,68,(i,z)=>add('palm',z,-6.36,6.95+noise(i)*1.95,i+4,true));
    group(83,27,(i,z)=>{
      add('sign',z,5.42,2.52,i%3===0?2:(tangent(s+z+21)>tangent(s+z)?0:1));
    });
    // Guardrail posts, reflectors and continuous rolled-steel ribbon.
    group(3.7,.5,(i,z)=>add('post',z,-5.11,.91,i));
    items.sort((a,b)=>b.z-a.z);
    for(const {kind,x,y,z,ht,seed,flip} of items){
      c.globalAlpha=prom((160-z)/14);
      if(kind==='rock')blit(Art.rock(seed,theme),x,y,ht);
      else if(kind==='sign')blit(Art.sign(seed,theme),x,y,ht);
      else if(kind==='post') {
        const b=max(1,round(.17*ht)),u=round(x)-floor(b/2);
        R(u,y-ht,b,ht+1,C[13]);R(u,y-ht,b*.34,ht,C[14]);
        R(u,y-ht,b,max(1,ht*.048),C[15]);
        if(seed%2===0)R(u,y-ht*.94,b,max(1,ht*.072),C[6]);
      }else drawPlant(c,kind,x,y,ht,seed,theme,flip);
    }
    c.globalAlpha=1;
    for(let i=1;i<barrier.length;i++){
      const a=barrier[i-1],b=barrier[i];
      const span=max(1,abs(round(b.x)-round(a.x)));
      for(let j=0;j<=span;j++){
        const t=j/span,x=round(a.x+(b.x-a.x)*t),y=a.y+(b.y-a.y)*t,p=a.p+(b.p-a.p)*t;
        const top=round(y-p*.77);
        R(x,top,1,max(1,round(.32*p)+1),C[13]);
        R(x,top,1,max(1,.245*p),C[14]);
        R(x,top,1,max(1,.07*p),C[15]);
        if(p>12)R(x,top+.14*p,1,max(1,.045*p),C[5]);
      }
    }
    const carW=round(min(w*.51,h*(.381+.056*scope)));
    const carX=round(o+(off-camShift)*focal/near+steer*carW*.051);
    const carBottom=round(carY+min(1,speed*.015)*.7*sin(s*1.65));
    // Hard contact shadow and a soft penumbra under the rear tyres.
    for(let k=0;k<2;k++){
      const d=round(carW*(k?.042:.057));
      for(let j=-d;j<=d;j++){
        const r=round((k?.445:.493)*carW*sqrt(1-(j/(d+.25))**2));
        R(carX-r+round(k?0:carW*.025),carBottom+j-round(carW*.018),2*r,1,k?'#1a1b36':C[17]);
      }
    }
    if(theme==='night'||braking){
      c.globalAlpha=braking?.43:.19;
      for(const side of [-1,1]){
        for(let i=0;i<5;i++)R(carX+side*carW*.319-carW*(.086-i*.009),carBottom-2+i,carW*(.172-i*.018),1,'#fa405e');
      }
      c.globalAlpha=1;
    }
    const bank=(tangent(s+near+8)-tangent(s+near))*2.4;
    drawCoupe(c,carX,carBottom,carW,steer*.94+bank,braking,time,theme);
  }
  return {render};
})();
