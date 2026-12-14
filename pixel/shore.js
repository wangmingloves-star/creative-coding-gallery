globalThis.shoreArt=function shoreArt(){
  const deep='#3464aa',blue='#2286c6',lime='#84f2df',foam='#efffee',cyan='#34cadd',teal='#1693ba';
  const band=paint(p=>{
    for(const [y,c] of [[101,deep],[104,'#3874bf'],[109,blue],[115,'#149ed1'],[123,'#08b9d0'],[130,cyan],[137,'#5ae5df']])p.rect(0,y,320,146-y,c);
    const r=rand(703);
    for(let i=0;i<210;i++){
      const x=r(320),y=102+r(40),w=2+r(10);
      const c=y<117?[deep,'#498bcd','#6bbbd8']:y<133?[teal,'#40deeb','#8be9ed']:['#36bed1',cyan,lime];
      p.rect(x,y,w,1,c[r(3)]);
    }
  });
  const reflection=frames(12,2,(_,a)=>paint(p=>{
    const r=rand(431);
    for(let y=101;y<=142;y++){
      const z=y-101;
      const w=12+.26*z+7*Math.sin(z*8+a)+2*Math.cos(z*7-2*a);
      const x=267+Math.sin(5*z+2*a)*5;
      if(y%5===3) continue;
      const c=['#fc967b','#feaf72','#ffc370','#ffe885'][y%4];
      p.rect(x-w,y,w*2,1,c);
      p.rect(x-w*.53+Math.cos(a+z)*5,y,w,1,y%3?'#ffe899':'#fff9cc');
      const offset=Math.sin(a+13*z)*4;
      for(let j=0;j<2;j++)p.rect(x+offset+(j?1:-1)*(w+r(20)),y,1+r(8),1,c);
    }
  }));
  const sparkles=frames(10,2,(_,a)=>paint(p=>{
    const r=rand(21011);
    for(let i=0;i<85;i++){
      const x=r(320),y=101+r(37),glint=Math.sin(i+2*a);
      if(glint>.23)p.rect(x,y,1+glint*3,1,y>115?'#aefff2':'#ffeec8');
    }
    for(const [x,y] of [[42,116],[11,128],[75,111],[235,115],[304,110],[290,132],[254,121],[266,108]]){
      const d=Math.round(2*Math.sin(x+a)+.3);
      if(d>=0){p.rect(x-d,y,1+2*d,1,'#fffedb');p.rect(x,y-d,1,2*d+1,'#fffedb')}
    }
  }));
  const ripples=paint(p=>{
    const r=rand(831);
    for(let i=0;i<45;i++){
      const x=r(190),y=106+r(25),w=2+r(11);
      p.rect(x,y,w,1,y>119?lime:'#90dfe7');
      p.rect(x+2,y-1,2,1,'#d8fddd');
    }
  });
  const surf=paint(p=>{
    for(let x=0;x<144;x++){
      const y=Math.round(134+1.5*Math.sin(x*tau/72)+1.2*Math.cos(x*tau/36));
      p.rect(x,y-2,1,6,'#289fbe');p.rect(x,y-2,1,2,'#88f8e4');
      p.rect(x,y,1,3,'#45dadd');p.rect(x,y+3,1,3,'#b4f5df');p.rect(x,y+4,1,1,foam);
    }
    for(const [x,y] of [[10,131],[49,129],[65,131],[85,132],[121,130]]){
      p.poly([[x-5,y+2],[x,y-1],[x+5,y-1],[x+8,y+1],[x+5,y+1],[x+4,y+3],[x+10,y+5],[x-6,y+4]],'#b2ffee');
      p.trace([[x-6,y+2],[x,y-1],[x+5,y-1],[x+8,y+1]],foam);
      p.rect(x+9,y-2,2,1,foam);p.dot(x+5,y-4,foam);p.rect(x+4,y+4,8,1,foam);
    }
  });
  const boat=paint(p=>{
    p.poly([[0,0],[16,0],[13,2],[4,2]],'#5b4782');p.line(7,-13,7,0,'#5b4782');
    p.poly([[5,-10],[5,-2],[0,-2]],'#ffeeb5');p.poly([[8,-16],[8,-2],[15,-2]],'#fffddb');
    p.poly([[8,-11],[9,-3],[13,-3]],'#ffbf80');
    p.rect(1,3,16,1,'#85dada');p.rect(4,5,7,1,'#76c1d7');
  });
  return band+tile(ripples,'ripple',192,12,144)+reflection+
    moving(boat,144,12,(_,a)=>[292+5*Math.sin(a),109+Math.sin(a*5)])+
    tile(surf,'surf',144,3,72)+sparkles+paint(island);
};
globalThis.pierArt=function pierArt(){
  const edge=paint(p=>{
    p.rect(0,142,320,38,'#ce785b');
    for(const [y,c,h] of [[142,'#553655',2],[144,'#ffce7b',2],[146,'#a95454',1],[147,'#ef975e',7],
       [154,'#aa5050',1],[155,'#ffd780',1],[156,'#ffb666',9],[165,'#ae5050',2],[167,'#ffc16b',1],[168,'#ed9253',11]])p.rect(0,y,320,h,c);
  });
  const planks=paint(p=>{
    const r=rand(414);
    for(const [y,x,len] of [[147,6,6],[156,58,8],[168,27,11]]){
      for(let j=0;j<2;j++){
        const u=x+j*96;
        p.line(u,y,u-1,y+len,'#8b4243');p.line(u+1,y,u,y+len,'#ffdb87');
        for(const i of [-4,4]){
          p.rect(u+i,y+3,2,2,'#995051');p.dot(u+i+1,y+4,'#ffcc75');
        }
      }
      for(let i=0;i<25;i++){
        const xx=r(173),yy=y+1+r(len-1);
        p.rect(xx,yy,2+r(15),1,i%3===0?'#ffd27b':y===156?'#ee9556':'#d87850');
      }
    }
  });
  const hedge=paint(p=>{
    const r=rand(4864),night='#2c3358',dark='#145775',green='#1d9486',lime='#8acf6c';
    for(const cx of [21,53,289,319,469,511,551,659,741]){
      const y=188-r(6);
      p.oval(cx,y,26,8,night);
      for(let i=0;i<18;i++){
        const x=cx+r(39)-20,h=4+r(15),d=r(20)-10;
        const tip=[x+d,y-h];
        p.rim([[x-3,y],[x+Math.min(-1,d),y-h*.72],tip,[x+Math.max(2,d),y-h*.57],[x+3,y]],
          i%2?green:dark,night);
        p.line(x,y-1,...tip,i%3?dark:lime);
      }
      for(let j=0;j<4;j++){
        const x=cx+r(35)-18,yy=y-4-r(11);
        p.line(x,yy,x-4,180,green);
        p.oval(x,yy,3,2,night);p.oval(x,yy,2,3,night);
        const c=j%2?'#ff6a56':'#ffdf58';
        p.oval(x,yy,2,1,c);p.oval(x,yy,1,2,c);p.dot(x,yy,'#fff4bc');
      }
    }
  });
  return {floor:edge+tile(planks,'planks',192,.75,36),
    flowers:tile(hedge,'plants',960,3,144)};
};
