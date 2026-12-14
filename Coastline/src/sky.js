// The horizon is the common datum for the sky, the sea and the road projection.
(() => {
  'use strict';

  const palettes = {
    day: {
      air: ['#1280e9','#24a8fc','#52ceff','#8de8ff','#e1fbf9'],
      water: ['#2255b4','#0d91d9','#00b8df','#10d8d9','#6deeda','#b6f5c9'],
      clouds: ['#61adf2','#91cdff','#bbe5ff','#e2f8ff','#fffef2'],
      sun: '#fffed2', glint:'#ffffeb', wave:'#97fff9', shade:'#0768bd',
      bird:'#154c83', boat:'#174477', flag:'#ff5041', sail:'#fffcef', jib:'#ffe283'
    },
    sunset: {
      air: ['#60449f','#a164b8','#f68898','#ffab69','#ffe997'],
      water: ['#514891','#7655a2','#bf709d','#f98e8a','#ffa777','#ffd496'],
      clouds: ['#804d98','#ab61a0','#ea758c','#ffb174','#ffdc8e'],
      sun:'#fffbbc', glint:'#ffefad', wave:'#ffc5ac', shade:'#643787',
      bird:'#513267', boat:'#352653', flag:'#ed363e', sail:'#ffdeac', jib:'#ff9656'
    },
    night: {
      air: ['#060d3d','#142068','#1e3d92','#3861ac','#678fcd'],
      water: ['#0d1f59','#102e72','#0d4480','#126297','#1999aa','#47c0be'],
      clouds: ['#17265e','#1b3077','#224291','#3863ab','#6898d7'],
      sun:'#e2fffb', glint:'#c1fcff', wave:'#5bd9ef', shade:'#050f46',
      bird:'#09143b', boat:'#050e37', flag:'#ff6d69', sail:'#93b7ec', jib:'#4f77bb'
    }
  };

  function rng(seed) {
    return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  }

  function canvas(w, h) {
    const c = document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  }

  function gradient(ctx, y, h, colors) {
    const g = ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i) => g.addColorStop(i / (colors.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillRect(0, y, ctx.canvas.width, ctx.canvas.height - y);
  }

  function disc(ctx, x, y, r) {
    for (let i=-r; i<=r; i++) {
      const half = Math.round(Math.sqrt(r*r - i*i));
      ctx.fillRect(x-half, y+i, half*2+1, 1);
    }
  }

  // Hand-placed volumes, in local pixels. The fifth coordinate controls depth.
  const west = [
    [-8,99,55,28,0],[58,99,43,37,3],[31,77,33,30,2],
    [51,56,18,20,5],[61,68,18,20,6],[40,55,10,10,0],
    [43,72,12,9,21],[21,87,12,10,22],[10,81,9,12,16],
    [57,97,7,10,31],[67,110,12,9,31],[84,115,9,7,32],
    [95,98,26,22,3],[82,90,16,16,13],[67,87,11,9,25],
    [3,115,48,24,20],[24,105,19,18,23],[56,117,27,23,26],
    [99,125,53,21,12],[93,112,25,15,18],[122,112,18,21,1],
    [145,117,14,12,12],[153,128,18,12,11],[169,126,9,8,14],
    [177,133,12,8,14],[196,137,22,7,8],
    [7,134,53,9,48],[81,140,55,6,51],[110,134,17,6,42]
  ];
  const east = [
    [8,79,44,46,12],[47,84,35,32,3],[86,100,47,21,8],
    [63,101,26,20,15],[39,97,20,18,25],[16,108,35,28,21],
    [114,102,18,17,7],[127,116,23,16,9],[101,122,22,20,17],
    [147,125,12,11,9],[155,130,12,6,16],[173,131,6,7,8],
    [165,137,35,6,18],[65,132,70,13,39],[92,142,105,6,50],
    [32,85,17,16,40],[8,88,13,9,54],[61,102,8,7,32]
  ];

  // Sculpt the clouds once on a depth buffer, then quantize the lighting.
  function billows(p, profile, seed) {
    const rand = rng(seed);
    const w = 298, h = 155;
    const out = canvas(w,h);
    const z = new Float32Array(w*h).fill(-100);
    function puff(x,y,rx,ry,front) {
      const deep = Math.min(rx,ry);
      for (let v=Math.max(0,Math.floor(y-ry)); v<=y+ry && v<h; v++) {
        const dy = (y-v)/ry;
        const span = rx*Math.sqrt(Math.max(0,1-dy*dy));
        for (let u=Math.max(0,Math.ceil(x-span)); u<=x+span && u<w; u++) {
          const dx = (u-x)/rx;
          const d = front+deep*Math.sqrt(Math.max(0,1-dx*dx-dy*dy));
          if (z[v*w+u]<d) z[v*w+u] = d;
        }
      }
    }
    for (const [cx,y,rx,ry,depth] of profile) {
      const x=cx+64;
      puff(x,y,rx,ry,depth);
      // Satellites break up the silhouette, with a few closer, sunlit tufts.
      for(let i=0;i<37;i++) {
        const a = rand()*Math.PI*2;
        const r = .09+rand()*.19;
        const edge = .86+rand()*.12;
        puff(x+rx*edge*Math.cos(a),y+ry*edge*Math.sin(a),
             rx*r,ry*r,depth+Math.min(rx,ry)*(.19+rand()*.32));
      }
    }
    const colors = p.clouds;
    const noise = new Float32Array(w*h);
    for (const size of [12,5,2]) {
      const n = Math.ceil(w/size)+1;
      const grid = Float32Array.from({length:n*(Math.ceil(h/size)+1)}, () => rand()-.5);
      for (let y=0;y<h;y++) {
        const t = y%size/size;
        for (let x=0;x<w;x++) {
          const s = x%size/size, i = Math.floor(y/size)*n+Math.floor(x/size);
          const a = grid[i]*(1-s)+grid[i+1]*s;
          const b = grid[i+n]*(1-s)+grid[i+n+1]*s;
          noise[y*w+x]+=(a*(1-t)+b*t)*Math.sqrt(size)*.18;
        }
      }
    }
    function tone(i) {
      if(z[i] < -80) return -1;
      const dx = Math.min(7,Math.max(-7,z[i+2]-z[i-2]));
      const dy = Math.min(7,Math.max(-7,z[i+2*w]-z[i-2*w]));
      const n = (.9*dy-.32*dx)/Math.hypot(dx,dy,4)+noise[i]+.24-i/w*.0018;
      return n>.24 ? 4 : n>.07 ? 3 : n>-.15 ? 2 : n>-.49 ? 1 : 0;
    }
    for(let y=2;y<h-2;y++) {
      let start=2, shade=-1;
      for(let x=2;x<w-2;x++) {
        const next = tone(y*w+x);
        if(next===shade) continue;
        if(shade>=0) {
          out.fillStyle=colors[shade];
          out.fillRect(start,y,x-start,1);
        }
        start=x;
        shade=next;
      }
    }
    return out.canvas;
  }

  function atmosphere(w,h,r,theme,p) {
    const rand = rng(5782), margin = Math.ceil(w*.16);
    const sky = canvas(w+2*margin, r), sea = canvas(w,h-r);
    gradient(sky,0,r,p.air);
    gradient(sea,0,Math.round(h*.27),p.water);
    const sx = Math.round(w*.342)+margin;
    const sy = Math.round(r*(theme==='sunset' ? .80 : .365));
    const radius = Math.round(Math.min(r,w*.435)*(theme==='sunset' ? .162 : .095));
    const night = theme==='night';
    if(night) {
      sky.fillStyle='#f2fff3';
      for(let j=0;j<w*r/470;j++) {
        sky.globalAlpha=rand()*.68+.31;
        const x=Math.floor(rand()*sky.canvas.width), y=Math.floor(rand()*r*.81);
        sky.fillRect(x,y,1,1);
        if(rand()<.06) {
          sky.globalAlpha *= .4;
          sky.fillRect(x-1,y,3,1);
          sky.fillRect(x,y-1,1,3);
        }
      }
    }
    sky.fillStyle = p.sun;
    for (const [k,a] of [[4,.04],[3,.06],[2.25,.08],[1.6,.12],[1.25,.18],[1,1]]) {
      sky.globalAlpha = a;
      disc(sky,sx,sy,Math.round(radius*k));
    }
    if(night) {
      sky.fillStyle='#b7e2eb';
      disc(sky,sx+3,sy-4,3);
      disc(sky,sx-5,sy+5,2);
      sky.fillRect(sx-3,sy+2,3,2);
    }
    const left=billows(p,west,5678), right=billows(p,east,3415);
    const scale = Math.min(w/545,r/155);
    sky.imageSmoothingEnabled=false;
    const cloud = (sprite,x,y,scale,flip) => {
      sky.save();
      sky.translate(Math.round(x+margin),Math.round(y));
      if(flip) sky.scale(-1,1);
      sky.drawImage(sprite,-Math.round(64*scale),-Math.round(155*scale),
                    Math.round(298*scale),Math.round(155*scale));
      sky.restore();
    };
    sky.globalAlpha=.47;
    for(let x=-margin;x<w+margin;x+=Math.max(1,Math.round((30+rand()*39)*scale))) {
      const s=scale*(.08+rand()*.17);
      cloud(rand()>.5?left:right,x,r+1,s,false);
      cloud(right,x+52*s,r+1,s*.72,true);
    }
    // The last two small islands fade into the humid band above the horizon.
    sky.fillStyle=p.water[0];
    sky.globalAlpha=.57;
    for(const [offset,span,height] of [[-.04,.138,.055],[.175,.088,.034]]) {
      for(let i=0;i<span*w;i++) {
        const u=i/(span*w);
        const ridge=Math.sin(Math.PI*u)*(.74+.16*Math.sin(17*u)+.1*Math.sin(39*u));
        const rise=Math.round(height*r*ridge+rand()*.7);
        sky.fillRect(Math.round(w*offset)+margin+i,r-rise,1,rise);
      }
    }
    sky.globalAlpha=1;
    cloud(left,0,r,scale,false);
    cloud(right,w*.996,r,scale,true);

    // Horizontal wisps at multiple altitudes, with gaps between the streaks.
    sky.fillStyle=p.clouds[4];
    for (const [u,v,span] of [[.045,.47,.11],[.22,.65,.12],[.31,.83,.12],
         [.48,.76,.07],[.60,.71,.16],[.72,.4,.136],[.62,.23,.05]]) {
      const left = Math.round(margin+w*u);
      for(let i=0;i<13;i++) {
        sky.globalAlpha=.25+rand()*.62;
        sky.fillRect(left+Math.round(rand()*w*span*.76),
          Math.round(v*r+rand()**3*scale*6),1+Math.round(rand()*w*span*.26),1);
      }
    }
    sky.globalAlpha=1;
    sea.fillStyle=p.shade;
    sea.fillRect(0,0,w,1);
    const waves=[];
    for(let i=0;i<w*1.28;i++) {
      const d=rand()**1.6;
      waves.push({
        phase:rand()*6.28, rate:rand()*2+.7,
        x:rand()*(w*1.24)-w*.12, y:Math.round(d*h*.41),
        span:Math.floor(2+rand()*(6+d*24)), dark:rand()<.36, small:rand()<.45
      });
    }
    const gleams=[];
    for(let i=0;i<w*.51;i++) {
      const d=rand()**2;
      gleams.push({
        x:(rand()-rand())*(.065+d*.22)*w, y:Math.floor(d*h*.26),
        phase:rand()*6.28, rate:2+rand()*3, span:Math.floor(1+rand()*(5+d*11))
      });
    }
    const flecks=Array.from({length:Math.round(w*.071)},()=>({
      x:Math.round(rand()*w),y:Math.round((.028+rand()*.166)*h),
      phase:rand()*6.28, rate:1.45+rand()*1.25
    }));
    return {sky:sky.canvas, sea:sea.canvas, margin, waves, gleams, flecks};
  }

  function surface(ctx, w, r, p, t, dx) {
    for(const wave of cached.waves) {
      const s = Math.sin(wave.phase + t*wave.rate);
      const x = Math.round(wave.x+s*wave.span*.28-dx);
      const width = Math.ceil(wave.span*(.73+s*.27));
      ctx.fillStyle=wave.dark ? p.shade : p.wave;
      ctx.globalAlpha=wave.dark ? .17+.09*s : .27+.19*s;
      ctx.fillRect(x,r+wave.y,width,1);
      if(wave.small) ctx.fillRect(x-3,r+wave.y+1,width>>1,1);
    }
    ctx.fillStyle=p.glint;
    for (const glint of cached.gleams) {
      const s = Math.sin(glint.phase + t*glint.rate);
      if(s<-.15) continue;
      const x = Math.round(w*.342 + glint.x -dx+s*2);
      ctx.globalAlpha=.14+.81*s;
      ctx.fillRect(x,r+glint.y, Math.max(1,Math.round(glint.span*s)),1);
    }
    for(const fleck of cached.flecks) {
      const s = Math.sin(fleck.phase+t*fleck.rate);
      if(s<.58) continue;
      const x = fleck.x-dx;
      const y = r+fleck.y;
      const a = Math.round(1+(s-.58)*4);
      ctx.globalAlpha=(s-.58)*2.35;
      ctx.fillRect(x-a,y,a*2+1,1);
      if(a>1)ctx.fillRect(x,y-a,1,a*2+1);
    }
    ctx.globalAlpha=1;
  }

  function sailboat(ctx, p, cx, cy, size, t, dir) {
    ctx.save();
    ctx.translate(Math.round(cx),Math.round(cy+Math.sin(t*2)*.59));
    ctx.scale(dir,1);
    const q = size/32;
    function rect(color, x,y,w,h=1) {
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(x*q), Math.round(y*q),
        Math.max(1,Math.round((x+w)*q)-Math.round(x*q)),
        Math.max(1,Math.round((y+h)*q)-Math.round(y*q)));
    }
    // Broken reflection on the water.
    for(let i=1; i<11; i+=2) {
      const shift = Math.sin(i*6.7+t*3.7);
      ctx.globalAlpha=.58-i*.045;
      rect(i===1?p.boat:p.sail,shift*4-8+i/2,i,15-i+shift*5);
    }
    ctx.globalAlpha=1;
    rect(p.glint,-18,0,34);
    rect(p.glint,-25,1,9);
    rect(p.boat,-1,-32,1,31);
    rect(p.flag,-6,-32,6,2);
    rect(p.flag,-8,-31,4);
    for(let i=0;i<Math.ceil(23*q);i++) {
      const f = i/(23*q), belly = Math.sin(f*Math.PI);
      const wide = Math.round((f*11+belly*1.8)*q),y=i-Math.round(29*q);
      ctx.fillStyle=p.boat;
      ctx.fillRect(-wide-1,y,wide+1,1);
      ctx.fillStyle=p.sail;
      ctx.fillRect(-wide,y,wide,1);
      ctx.fillStyle=p.jib;
      if(f>.21)ctx.fillRect(1,y,Math.round((f-.21)*14*q),1);
      if(f>.62)ctx.fillRect(-wide,y,1,1);
    }
    rect(p.sail,-7,-5,11,2);
    rect(p.boat,-4,-5,4);
    rect(p.sail,-13,-4,28);
    rect(p.boat,-13,-3,27);
    rect(p.boat,-11,-2,24,2);
    rect(p.flag,-11,-2,12);
    rect(p.glint,-13,0,7);
    ctx.restore();
  }

  function flock(ctx,w,r,p,t,dx) {
    const size = Math.max(.67,Math.min(w/560,r/155));
    for(let i=0;i<4;i++) {
      const x=Math.round(w*(.466+i*.047+Math.sin(t*.14)*.043)-dx);
      const y=Math.round(r*(.397+Math.cos(i*2.9)*.054-i*.043+Math.sin(i+t*.47)*.034));
      const span = Math.round([8,5,6,4][i]*size);
      const flutter = Math.sin(t*(3.8+i*.38)+5*i);
      const lift = .33+.31*flutter;
      for(let d=-span;d<=span;d++) {
        const u = Math.abs(d)/span;
        const dy=Math.round(span*(u*lift+Math.sin(u*3.14)*.165+d/span*.06));
        ctx.fillStyle = p.bird;
        ctx.fillRect(x+d,y-dy,1, u<.64&&span>=6?2:1);
        if(u<.75 && span>=5) {
          ctx.fillStyle = p.sail;
          ctx.fillRect(x+d,y-dy-1,1,1);
        }
      }
    }
  }

  let cached;
  window.drawSkySea = function(ctx,w,h,horizon,time,yaw,theme='day',landscape) {
    const r = Math.round(horizon);
    const p = palettes[theme];
    const key = [w,h,r,theme].join('/');
    if(!cached || cached.key!==key) cached = {key,...atmosphere(w,h,r,theme,p)};
    const dx = Math.round(yaw*w*.055);
    ctx.drawImage(cached.sky,-cached.margin-dx,0);
    ctx.drawImage(cached.sea,0,r);
    surface(ctx,w,r,p,time,dx);
    landscape();
    const scale = Math.min(w/540,r/155);
    sailboat(ctx,p,w*(.237+.018*Math.sin(time*.12))-dx,r+9*scale,16*scale,time+2,-1);
    sailboat(ctx,p,w*(.113+.032*Math.sin(time*.09))-dx*1.23,r+17*scale,34*scale,time,1);
    flock(ctx,w,r,p,time,dx);
  };
})();
