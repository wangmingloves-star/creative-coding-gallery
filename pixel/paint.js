// Integer canvas. Convert like-coloured horizontal runs to SVG subpaths,
// merging matching runs on adjacent scanlines to keep the artwork compact.
const round=Math.round, tau=2*Math.PI;
function paint(draw) {
  const rows = new Map();
  function dot(x,y,c) {
    y=round(y);x=round(x);
    let row=rows.get(y);
    if(!row) rows.set(y,row=new Map());
    row.set(x,c);
  }
  function rect(x,y,w,h,c){
    x=round(x);y=round(y);
    for(let j=0;j<round(h);j++)for(let i=0;i<round(w);i++)dot(x+i,y+j,c);
  }
  function line(x,y,a,b,c){
    x=round(x);y=round(y);a=round(a);b=round(b);
    const n=Math.max(Math.abs(x-a),Math.abs(y-b),1);
    for(let i=0;i<=n;i++) dot(x+(a-x)*i/n,y+(b-y)*i/n,c);
  }
  function trace(points,c) {
    for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],c);
  }
  function poly(pts,c){
    pts=pts.map(([x,y])=>[round(x),round(y)]);
    const ys=pts.map(([x,y])=>y);
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const stops=[];
      for(let i=0;i<pts.length;i++){
        const [x0,y0]=pts[i], [x1,y1]=pts[(i+1)%pts.length];
        if((y0<=y&&y1>y)||(y1<=y&&y0>y))stops.push(x0+(x1-x0)*(y-y0)/(y1-y0));
      }
      stops.sort((a,b)=>a-b);
      for(let i=1;i<stops.length;i+=2)line(stops[i-1],y,stops[i],y,c);
    }
    trace([...pts,pts[0]],c);
  }
  function oval(x,y,a,b,c){
    a=round(a);b=round(b);x=round(x);y=round(y);
    for(let i=-b;i<=b;i++){
      const dx=Math.floor((a+.35)*Math.sqrt(1-(i/(b+.35))**2));
      line(x-dx,y+i,x+dx,y+i,c);
    }
  }
  function rim(points,c,outline='#302343',width=1) {
    if(width>0){
      const closed=points.concat([points[0]]);
      for(let i=-width;i<=width;i++)for(let j=-width;j<=width;j++)
        if(i*i+j*j<=width*width+1)trace(closed.map(([x,y])=>[x+i,y+j]),outline);
    }
    poly(points,c);
  }
  function bead(x,y,a,b,c,r='#302343',w=1){
    oval(x,y,a+w,b+w,r);oval(x,y,a,b,c);
  }
  draw({dot,rect,line,poly,oval,trace,rim,bead});
  const runs=new Map(), blocks=[];
  for(const y of [...rows.keys()].sort((a,b)=>a-b)){
    const row=rows.get(y),xs=[...row.keys()].sort((a,b)=>a-b);
    for(let i=0;i<xs.length;){
      const x=xs[i++],c=row.get(x);
      while(i<xs.length&&xs[i]===xs[i-1]+1&&row.get(xs[i])===c)i++;
      if(!c)continue;
      const w=xs[i-1]-x+1;
      const key=[x,w,c].join('_'),prev=runs.get(key);
      if(prev&&prev.y+prev.h===y)prev.h++;
      else {const block={x,y,w,h:1,c};runs.set(key,block);blocks.push(block)}
    }
  }
  const colors=new Map();
  for(const {x,y,w,h,c} of blocks){
    colors.set(c,(colors.get(c)||'')+`M${x} ${y}h${w}v${h}h-${w}z`);
  }
  return [...colors].map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('');
}
function rand(seed){return n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n)}
function group(x,y,body){return `<g transform="translate(${round(x)} ${round(y)})">${body}</g>`}
function moving(body,n,seconds,pos){
  const values=Array.from({length:n},(_,i)=>pos(i,tau*i/n).map(round).join(' '));
  const keys=values.map((v,i)=>i/n);
  // Keep only the instants when a sprite actually changes pixels.
  const keep=values.map((v,i)=>i).filter(i=>!i||values[i]!==values[i-1]);
  return `<g transform="translate(${values[0]})">${body}<animateTransform attributeName="transform" type="translate" dur="${seconds}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${keep.map(i=>+keys[i].toFixed(7)).join(';')}" values="${keep.map(i=>values[i]).join(';')}"/></g>`;
}
function frames(n,seconds,draw){
  return Array.from({length:n},(_,i)=>{
    const first=i===0,last=i===n-1;
    const times=[0,...(first?[]:[+(i/n).toFixed(7)]),...(last?[]:[+((i+1)/n).toFixed(7)])];
    const values=[...(first?[]:['hidden']),'visible',...(last?[]:['hidden'])];
    return `<g visibility="${values[0]}">${draw(i,tau*i/n)}<animate attributeName="visibility" dur="${seconds}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${times.join(';')}" values="${values.join(';')}"/></g>`;
  }).join('');
}
function tile(art,id,width,seconds,n){
  return `<defs><g id="${id}">${art}</g></defs>`+
    moving(Array.from({length:1+Math.ceil(320/width)},(_,i)=>`<use x="${i*width}" href="#${id}"/>`).join(''),n,seconds,i=>[-width*i/n,0]);
}
Object.assign(globalThis,{paint,rand,group,moving,frames,tile,tau});
