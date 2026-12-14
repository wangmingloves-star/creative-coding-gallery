globalThis.skyArt=function skyArt(){
  const peach='#ffd899',lemon='#fff5bd',white='#fffde4';
  const sky=paint(p=>{
    const bands=[[0,'#447ddc'],[9,'#4f92eb'],[18,'#58aaf1'],[26,'#69c0f1'],[34,'#82d5f2'],[42,'#a0e3ed'],[49,'#bedfe1'],[56,'#e4d7d9'],
      [63,'#ffc5bf'],[69,'#ffb199'],[76,'#ffb27c'],[85,'#ffc176'],[94,'#ffdf89']];
    const rng=rand(987);
    for(const [y,c] of bands){
      p.rect(0,y,320,101-y,c);
      if(y>0){
        for(let i=0;i<17;i++)p.rect(rng(320),y-1-rng(2),rng(14)+3,1,c);
      }
    }
    p.oval(267,78,29,28,'#ffc16f');p.oval(267,78,25,24,'#ffd574');
    p.oval(267,78,22,22,lemon);p.oval(267,77,21,21,white);
    for(const [x,y,w,c] of [[226,69,29,peach],[245,71,6,peach],[282,77,27,peach],[244,85,50,'#ffcf82'],
      [245,90,44,'#ffbf74'],[239,94,53,'#ffbe75'],[250,96,41,'#ffd571'],[224,78,15,lemon],
      [303,79,13,lemon],[248,75,12,white],[226,71,4,lemon]])p.rect(x,y,w,1,c);
    p.rect(228,98,66,2,'#ffe584');p.rect(248,98,39,1,'#fff3b9');
    p.rect(0,100,320,1,'#fff3b4');
  });
  const clouds=paint(p=>{
    // Build overlapping cumulus banks from lit domes, then carve thin, flat
    // streamers along their bases. The lower clouds catch more reflected pink.
    function cloud(x,y,k,flip,warm){
      const u=a=>Math.round(x+flip*k*a),v=b=>Math.round(y+b*k);
      const bank=[[-32,-1,9,3],[-24,-4,9,6],[-18,-9,7,7],[-11,-11,9,11],[-3,-17,11,11],
        [7,-13,10,11],[15,-8,8,7],[24,-5,7,5],[28,-3,9,4],[39,-1,8,2]];
      const hi=warm?'#ffe699':'#fff6cf',mid=warm?'#ffb371':'#ffd5af',low=warm?'#ff927e':'#ffadb0',
        shade=warm?'#f28591':'#e58fb3',edge=warm?'#c279a0':'#998ace';
      const dome=(a,b,r,s,c)=>p.oval(u(a),v(b),Math.max(1,r*k),Math.max(1,s*k),c);
      function run(a,b,w,c,h=1){p.rect(Math.min(u(a),u(a+w)),v(b),Math.abs(u(a+w)-u(a))+1,Math.max(1,h*k),c)}
      for(const [a,b,r,s] of bank)dome(a,b,r,s,hi);
      for(const [a,b,r,s] of bank.slice(1,8))dome(a-flip*1.6,b+2.3,r-.3,s,mid);
      run(-36,0,72,mid,2);
      for(const [a,b,r,s] of [[-31,-2,9,2],[-22,-4,9,4],[-15,-8,6,6],[-6,-10,9,7],[1,-6,8,6],[9,-4,7,4],[17,-2,6,4],[25,-2,8,2]]){
        dome(a,b,r,s,low);
      }
      dome(-8,-10,5,3,mid);dome(-13,-9,4,2,low);
      for(const [a,b,r,s] of [[-22,-1,10,2],[-13,-3,7,3],[-5,-4,8,4],[8,-1,9,2],[19,-1,5,1]])dome(a,b,r,s,shade);
      run(-30,0,58,shade,2);run(-23,1,31,edge);
      for(const [a,b,w,c] of [[-41,0,15,low],[-37,2,19,mid],[-19,3,29,low],[-10,4,34,shade],[7,3,26,mid],[16,1,27,low],
        [24,0,6,mid],[35,2,17,mid],[50,0,6,hi],[29,-2,19,hi],[-19,-4,13,mid],[0,-7,6,mid],[10,-4,3,hi],[-3,-23,6,hi],[4,-20,4,hi]])run(a,b,w,c);
    }
    cloud(8,31,1.14,-1,false);cloud(68,22,.40,-1,false);
    cloud(324,42,1.4,1,false);cloud(259,32,.51,1,false);
    cloud(79,82,.75,-1,true);cloud(19,72,.51,1,true);
    cloud(205,83,.56,1,true);cloud(318,81,.65,-1,true);
    for(const [x,y,w,c] of [[44,31,36,'#ffdfc4'],[54,34,12,'#fff0cd'],[83,29,13,'#c1edff'],
      [0,41,23,'#ffc4b5'],[23,40,17,'#ffd9bb'],[30,43,20,'#ffdfae'],[183,21,19,'#b4e4ff'],
      [197,20,13,'#d1edfa'],[205,19,22,'#caf2ff'],[238,39,15,'#fff2cd'],[266,44,18,'#ffdabb'],
      [293,47,25,'#ffe1b3'],[282,49,13,'#ffe0ae'],[43,60,15,'#fff0b4'],[51,59,9,'#fff3be'],
      [59,63,7,peach],[217,64,19,peach],[225,63,13,lemon],[206,89,16,'#ed8495']])p.rect(x,y,w,1,c);
  });
  const mountains=paint(p=>{
    p.poly([[0,100],[0,88],[23,84],[50,89],[60,88],[70,90],[74,90],[80,95],[89,97],[105,100]],'#c083a1');
    p.poly([[39,100],[47,92],[57,91],[65,94],[71,94],[78,98],[94,99],[103,100]],'#9478ac');
    p.poly([[282,100],[291,98],[295,95],[300,95],[307,91],[311,91],[321,85],[325,100]],'#da8d91');
    p.poly([[296,100],[309,97],[315,93],[323,91],[324,100]],'#a178a4');
    p.rect(65,100,48,1,'#a7779c');p.rect(294,100,26,1,'#a7779c');
  });
  const gull=(x,y,k,o)=> moving(frames(8,1.5,(i,a)=>paint(p=>{
    const dy=Math.round(k*(Math.sin(a+o)*.8+1.05)),w=Math.round(k*3.4);
    for(const dir of [-1,1]){
      p.trace([[0,0],[dir*w,-dy],[dir*(w+2),-dy],[dir*(w+4),1-dy]],'#53517e');
      p.line(0,1,dir*w,1-dy,'#53517e');
      p.line(0,0,dir*w,-dy,white);
    }
  })),144,12,(_,a)=>[x+7*Math.sin(a+o),y+2*Math.sin(3*a+o)]);
  return sky+moving(clouds,144,12,(_,a)=>[5*Math.sin(a),0])+mountains+
    gull(205,27,2,.1)+gull(222,20,1.4,1)+gull(234,32,.9,.7);
};
