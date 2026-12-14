// Pixel plotting tools and cached objects for the roadside.
const Art = (() => {
  const {floor, round, sin, cos, max, min, abs, PI} = Math;
  const cache = new Map();
  const makeCanvas = (w,h) => {
    const c = document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
    c.width=w; c.height=h;
    return c;
  };
  function sequence(seed) {
    let n = (seed + 7) >>> 0;
    return () => ((n=Math.imul(n,1664525)+1013904223 >>> 0)/4294967296);
  }
  function paint(canvas) {
    const ctx=canvas.getContext('2d');
    function rect(x,y,w,h,c) {
      ctx.fillStyle=c; ctx.fillRect(round(x),round(y),round(w),round(h));
    }
    function dot(x,y,c) { rect(x,y,1,1,c); }
    function line(x,y,u,v,c,w=1) {
      const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));
      for(let i=0;i<=n;i++) rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c);
    }
    function oval(x,y,a,b,c) {
      for(let j=-floor(b);j<=b;j++) {
        const d=round(a*Math.sqrt(1-j*j/(b+.1)**2));
        rect(x-d,y+j,2*d+1,1,c);
      }
    }
    function poly(points,c) {
      const ys=points.filter((a,i)=>i%2);
      for(let y=min(...ys);y<max(...ys);y++) {
        const hit=[];
        for(let i=0,j=points.length-2;i<points.length;j=i,i+=2) {
          const a=points[i+1],b=points[j+1];
          if((a<=y && b>y)||(b<=y && a>y)) hit.push(points[i]+(points[j]-points[i])*(y-a)/(b-a));
        }
        hit.sort((a,b)=>a-b);
        for(let i=1;i<hit.length;i+=2) {
          const lo=round(hit[i-1]),hi=round(hit[i]);
          if(hi>lo) rect(lo,y,hi-lo,1,c);
        }
      }
    }
    return {rect,dot,line,oval,poly,ctx};
  }

  // Colour lookup tables are applied only once per cached sprite.
  function grade(canvas,theme) {
    if(theme==='day')return;
    const ctx=canvas.getContext('2d'), img=ctx.getImageData(0,0,canvas.width,canvas.height);
    const p=img.data;
    for(let i=0;i<p.length;i+=4) {
      if(!p[i+3])continue;
      const r=p[i],g=p[i+1],b=p[i+2];
      if(theme==='sunset'){
        p[i]=18+r*.85+g*.22; p[i+1]=g*.61+r*.13; p[i+2]=52+b*.43+r*.08;
      }else{
        p[i]=7+r*.17; p[i+1]=8+g*.22; p[i+2]=36+b*.36+g*.08;
      }
    }
    ctx.putImageData(img,0,0);
  }
  function sprite(key,w,h,theme,draw) {
    key+=theme;
    if(!cache.has(key)) {
      const c=makeCanvas(w,h),p=paint(c);
      const finish=draw(p);
      grade(c,theme);
      if(finish)finish(p);
      cache.set(key,c);
    }
    return cache.get(key);
  }

  // A coastal town built up from three ridgelines, tiled roofs and the headland.
  function cape(theme) {
    return sprite('cape',880,172,theme,({rect,dot,poly,oval,line})=>{
      const rand=sequence(194),pick=n=>floor(rand()*n),lights=[];
      const ridge=(pts,x)=>{
        for(let i=2;i<pts.length;i+=2) {
          if(x<=pts[i])return pts[i-1]+(pts[i+1]-pts[i-1])*(x-pts[i-2])/(pts[i]-pts[i-2]);
        }
        return 0;
      };
      function peaks(pts,base,colors,detail){
        const start=pts[0], heights=[];
        let n=0;
        for(let i=start;i<880;i++){
          n=n*.88+(rand()-.5)*2.2;
          let h=max(0,round(ridge(pts,i)+n+sin(i*.22)*1.3));
          heights[i]=h;
          rect(i,base-h,1,h+1,colors[0]);
          const k=(sin(i*.09)+.8*sin(i*.21)+cos(i*.68)+n*.2)*.18;
          let z=round(h*(.42+k));
          rect(i,base-z,1,z,colors[1]);
        }
        for(let j=0;j<detail;j++) {
          const x=start+pick(500),y=base-heights[x];
          if(!heights[x])continue;
          const s=pick(heights[x]*.8);
          poly([x,y+1,x+3,y+s*.25+2,x+2+pick(12),y+s,x+1,y+s*.35],colors[2]);
        }
      }
      peaks([0,0,13,5,27,7,37,11,52,14,59,12,75,20,93,23,116,16,134,20,151,15,175,19,194,35,216,48,228,42,264,55,285,74,306,70,323,78,363,93,409,79,488,59,600,92,876,80],150,['#80c9ed','#68b6df','#a2e1ef'],93);
      peaks([44,0,69,6,88,8,108,16,129,13,141,19,166,21,188,14,197,21,224,29,239,28,260,40,284,48,307,43,327,55,344,52,363,61,420,82,500,67,880,32],151,['#4999cc','#4284be','#64b5d5'],78);
      peaks([109,0,145,9,163,20,189,25,221,16,243,29,268,34,286,31,316,44,390,51,491,52,880,50],153,['#248795','#216993','#47afaa'],55);
      for (let x=2;x<350;x+=2+pick(6)){
        rect(x,151+pick(4),2+pick(10),1,'#b0f7ff');
      }
      const bay=[80,0,94,7,106,10,123,20,138,29,162,31,173,28,200,24,214,27,233,23,249,36,270,37,303,44,359,35,413,27,515,51,650,30,880,0];
      const bush=(x,y,r,light)=>{
        oval(x,y,r,r*.7,'#155982');
        oval(x-1,y-1,r-1,r*.62,'#168670');
        oval(x-2,y-r*.4,max(1,r-2),r*.36,light?'#88c748':'#3aac62');
        if(r>3)rect(x-3,y-r*.7,2,1,'#91cf57');
      };
      for(let x=80;x<750;x++){
        const h=round(ridge(bay,x));
        rect(x,156-h,1,h,'#56799b');
      }
      // Facets follow the geology of the point, with ledges at different levels.
      const cliffs=sequence(237), sample=n=>floor(cliffs()*n);
      for(let x=85;x<740;){
        const w=7+sample(14),h=round(ridge(bay,x)),top=156-h;
        const foot=153+sample(4), dx=sample(8)+2;
        const left=x-dx, y=top+floor(h*.44)+sample(4);
        const edge=top+sample(6);
        poly([x,top,x+w,edge,x+w-1,foot-3,left,foot,left+4,y+3,left,y+2],
             ['#718e9f','#8ea6a3','#809aa0'][sample(3)]);
        poly([x,top,x+w-2,edge,x+w-6,y-2,x+1,y+1,left,foot-3,left+2,y],
             ['#aeb89f','#a0b7ad','#a9b7a3'][sample(3)]);
        poly([x,top+1,x+sample(w),edge+1,left+sample(4),y+2],'#e9d398');
        for(let j=0;j<4;j++)rect(x+sample(w)-3,y+sample(5),1+sample(4),1,'#698fa2');
        if(sample(3)===0)bush(x+1,y,2+sample(4),false);
        oval(x-1,155,2+sample(5),1+sample(3),'#3a7196');
        x+=w-1;
      }
      for(let x=80;x<750;x++){
        const hi=156-round(ridge(bay,x));
        rect(x,hi-1,1,3+pick(3),'#178363');
        if(x%3===0)bush(x,hi,2+pick(3),rand()<.5);
        if(x%4===0)rect(x-4,156+pick(3),4+pick(12),1,'#dafbfa');
      }
      for(let i=0;i<42;i++){
        const x=66+pick(207), y=156+pick(10);
        rect(x,y,2+pick(8),1,'#88f4e9');
        if(i%5===0) {
          oval(x,y-1,4,2,'#38658a'); rect(x-2,y-3,3,1,'#8bacaf');
        }
      }
      function house(x,y,w,h) {
        rect(x,y-h,w,h,'#fff2cf'); rect(x+w*.63,y-h,w*.37,h,'#a4aac8');
        rect(x-1,y-h,w+2,1,'#8d4963');
        poly([x-1,y-h,x+2,y-h-3,x+w-3,y-h-3,x+w+1,y-h],'#f27349');
        for(let k=1;k<w-1;k+=3){
          rect(x+k,y-h+2,1,2,'#375784');
          if(rand()<.6)lights.push([x+k,y-h+2]);
        }
      }
      for(let i=0;i<44;i++) {
        const x=182+pick(197),y=155-ridge(bay,x)-pick(12);
        house(x,y,5+pick(11),4+pick(7));
        bush(x-2,y,3+pick(4),true);
      }
      // Red-banded lighthouse with a gallery, lantern and weather vane.
      const x=148, y=124;
      house(x+6,y+1,16,9);
      poly([x-7,y,x-4,y-31,x+5,y-31,x+8,y],'#fff9dc');
      poly([x+3,y-31,x+5,y-31,x+8,y,x+2,y],'#90b9cb');
      for(const k of [9,23]) {
        const w=k===9?6:5;
        rect(x-w,y-k-4,w*2+1,6,'#fc5543');
        rect(x+2,y-k-4,w-1,6,'#bd3860');
      }
      rect(x-3,y-19,2,3,'#274579'); rect(x-2,y-6,3,6,'#374379');
      rect(x-7,y-32,15,2,'#203960'); rect(x-7,y-35,15,1,'#203960');
      for(let i=-6;i<=6;i+=3)rect(x+i,y-35,1,4,'#203960');
      rect(x-4,y-40,9,8,'#315078');rect(x-2,y-39,5,5,'#ffed91');
      rect(x-6,y-41,13,1,'#852e51'); poly([x-6,y-41,x,y-46,x+7,y-41],'#ff423b');
      rect(x,y-49,1,4,'#122c56');dot(x,y-49,'#ffdd58');
      for(let i=0;i<27;i++){
        const xx=115+pick(87);
        bush(xx,153-ridge(bay,xx)+pick(6),2+pick(5),i%2);
      }
      return theme==='day'?null:({rect})=>{
        for(const [i,j] of lights)rect(i,j,1,2,'#ffcb67');
        rect(x-2,y-39,5,5,'#ffec8b');rect(x-1,y-38,3,3,'#ffffed');
      };
    });
  }

  function rock(seed,theme) {
    return sprite('rock'+seed%7,118,82,theme,({rect,line,poly,oval})=>{
      const rand=sequence(183+seed%7), pick=n=>floor(rand()*n);
      const tones=['#584967','#825e68','#ab7461','#d9905e','#fab569','#ffda85'];
      poly([0,80,8,46,23,12,52,4,99,13,117,72,117,82,0,82],tones[1]);
      for(let j=0;j<3;j++){
        for(let i=0;i<5;i++){
          let x=10+19*i+pick(10),y=9+24*j+pick(9),w=17+pick(12),h=16+pick(21);
          if(i===0)x-=3*j;
          let slant=pick(9),lum=pick(2);
          poly([x-4,y+h-1,x+slant,y+2,x+w-4,y,x+w,y+h*.7,x+w-3,y+h,x+9,y+h+3],tones[lum+1]);
          poly([x-4,y+h-2,x+slant,y+1,x+w-6,y-1,x+w-7,y+h*.48,x+5,y+h],tones[lum+2]);
          poly([x-3,y+h-8,x+slant,y,x+w-5,y-1,x+w-9,y+h*.20,x+7,y+h*.38],tones[lum+3]);
          line(x+slant,y,x+w-5,y-2,tones[lum+4]);
          for(let r=0;r<6;r++)rect(x+pick(13),y+pick(h),1+pick(5),1,tones[1+pick(3)]);
        }
      }
      for(let i=0;i<47;i++) {
        const x=10+pick(100),y=round(8+abs(x-61)*.13)+pick(6),r=4+pick(7);
        oval(x,y,r,r*.65,'#316546');oval(x-2,y-3,r-1,3,'#62a737');
        rect(x-4,y-6,4,2,'#b3d538');
      }
    });
  }
  function sign(kind,theme) {
    return sprite('sign'+kind,40,78,theme,({rect,poly,line})=>{
      const ink='#172343', snow='#fffbdb';
      rect(17,29,5,49,ink);rect(17,29,3,49,'#98aabc');rect(17,32,1,46,'#fff8dd');
      rect(17,42,4,3,'#e34727');rect(17,48,4,3,'#e34727');
      if(kind===0||kind===1){
        for(const [r,c] of [[20,ink],[18,'#ffb024'],[16,ink],[15,'#ffda34']])
          poly([20,20-r,20+r,20,20,20+r,20-r,20],c);
        for(let j=0;j<19;j++){
          const dx=abs(9-j);
          rect(kind===0?21-dx:13+dx,11+j,6,1,ink);
        }
      }else {
        const shield=[2,3,8,3,13,1,20,3,27,1,32,3,38,3,38,20,35,29,28,34,20,38,12,34,5,29,2,20];
        for(const [s,c] of [[1,ink],[.94,snow],[.85,'#086e62']])
          poly(shield.map(v=>round(20+(v-20)*s)),c);
        rect(7,11,26,1,snow); rect(9,7,22,2,snow);
        rect(18,15,5,14,snow); rect(15,17,4,3,snow); rect(14,28,13,3,snow);
      }
    });
  }
  return {paint,makeCanvas,sequence,cape,rock,sign};
})();
