globalThis.cycleArt = function cycleArt(){
  const I='#2c2142',steel='#64749e',light='#bde9f2',mint='#79ffe7',teal='#0cc8b7',blue='#10758b',cream='#fff7d6',tire='#474569',
    amber='#ffb137',gold='#ffe270',brown='#783744',rust='#c45932';
  const xs=[98,205], cy=134, hub=146,by=135;
  const wheels=paint(({oval,trace,line,rect,bead})=>{
    for(const x of xs){
      for(const [r,c] of [[31,I],[30,tire],[29,I],[28,cream],[27,amber],[26,steel],[25,I],[24,null]])oval(x,cy,r,r,c);
      line(x-2,105,x+3,105,steel);line(x+30,132,x+30,136,steel);
      line(x-7,162,x+7,162,'#ae6a52');line(x-4,160,x+4,160,steel);
    }
  });
  const spinning=frames(18, .75,(i,a)=>paint(({line,dot,rect,bead})=>{
    for(const x of xs){
      for(let j=0;j<12;j++){
        const t=a+j*tau/12+(x===205?.41:0);
        const u=Math.cos(t),v=Math.sin(t);
        line(x,cy,x+25*u,cy+25*v,j%2?'#8694b2':'#d2f2ef');
        if(j%6===0){
          const X=x+21*u,Y=cy+21*v;
          line(X-2*v,Y+2*u,X+2*v,Y-2*u,I);
          line(X-1.7*v+u,Y+1.7*u+v,X+1.7*v+u,Y-1.7*u+v,amber);
          dot(X,Y,cream);
        }
      }
      bead(x,cy,3,3,steel,I);rect(x-1,cy-1,3,3,light);
    }
  }));
  const frame=paint(({dot,line,trace,bead,rect,rim,poly,oval})=>{
    const pipe=(x,y,u,v,c=teal,w=1)=>{
      for(let i=0;i<3;i++){
        const color=[I,c,c===teal?mint:cream][i];
        const r=[w+1,w,0][i];
        let n=Math.max(Math.abs(x-u),Math.abs(y-v));
        for(let k=0;k<=n;k++){
          const px=x+(u-x)*k/n, py=y+(v-y)*k/n;
          if(i===2)dot(px,py-1,color);
          else oval(px,py,r,r,color);
        }
      }
    };
    for(const x of xs){
      const fender=[];
      const stop=x===98?-.17:-.6;
      for(let a=-3.32;a<stop;a+=.025)fender.push([x+33*Math.cos(a),cy+33*Math.sin(a)]);
      for(const [o,c] of [[-2,I],[2,I],[-1,mint],[1,blue],[0,teal]])trace(fender.map(([x,y])=>[x,y+o]),c);
      line(x-9,101,x-4,100,cream);
    }
    // Seat, red tail reflector and the articulated fork.
    line(66,128,98,134,steel);line(217,103,205,134,steel);
    bead(65,124,2,2,'#dd3545');dot(64,123,cream);
    pipe(126,92,133,107,steel);
    pipe(98,134,132,106);pipe(98,134,146,135);
    pipe(133,106,185,100);pipe(146,135,188,105,teal,2);
    pipe(132,104,146,135,teal,2);
    pipe(184,98,204,134,teal,2);
    pipe(182,94,188,108,blue,2);
    pipe(181,90,184,97,steel);
    pipe(177,91,190,90,brown);
    rect(180,92,8,1,I);
    rect(177,99,2,4,amber);rect(175,100,1,3,cream);
    trace([[173,112],[176,115]],gold);
    line(120,98,128,101,I);line(120,98,122,102,steel);
    rim([[114,93],[132,93],[139,95],[137,96],[129,96],[125,98],[116,97]],brown);
    rect(116,94,18,1,'#eb8851');rect(118,95,4,1,'#b8573f');
    trace([[186,92],[193,93],[196,97],[196,104],[190,110]],I);
    line(190,105,209,99,steel);line(207,103,205,134,I);
    bead(186,90,2,2,amber);rect(185,89,2,1,cream);
    // Chaincase and fixed sprocket.
    rim([[98,130],[145,126],[148,127],[152,133],[150,140],[145,143],[98,138],[94,136],[94,133]],blue);
    poly([[95,133],[98,131],[143,127],[145,136],[99,137],[95,135]],teal);
    line(100,132,140,129,mint);line(104,135,135,134,blue);
    line(103,136,127,136,'#489598');
    for(const x of xs){bead(x,cy,2,2,steel);dot(x,cy,cream)}
    bead(146,135,8,8,steel);oval(146,135,7,7,light);oval(146,135,6,6,I);
  });
  const gear=frames(9,.375,(i,a)=>paint(({line,bead})=>{
    for(let j=0;j<4;j++){
      const t=a/4+j*tau/4;
      line(hub,by,hub+6*Math.cos(t),by+6*Math.sin(t),steel);
    }
    bead(hub,by,3,3,steel);
  }));
  function leg(near){
    return frames(36,1.5,(i,a)=>paint(({rim,rect,dot,bead,trace,oval,line,poly})=>{
      a+=near?0:Math.PI;
      // Two-link cartoon leg, pinned to a level pedal. The hip rides the same
      // two bob cycles per revolution as the body.
      const x=hub+14*Math.cos(a),y=by+14*Math.sin(a);
      const hx=132+(near?0:-3),hy=90+Math.sin(2*a+.5);
      const fx=Math.round(x)-5,fy=Math.round(y)-5;
      const d=Math.hypot(fx-hx,fy-hy), t=Math.atan2(fy-hy,fx-hx)-Math.acos(d/62);
      const kx=hx+31*Math.cos(t),ky=hy+31*Math.sin(t);
      const skin=near?'#ff9633':'#d26130', hot=near?'#ffdf65':'#ff9e37';
      function bar(x1,y1,x2,y2,r,c){
        const n=Math.ceil(Math.hypot(x1-x2,y1-y2));
        for(let j=0;j<=n;j++)oval(x1+(x2-x1)*j/n,y1+(y2-y1)*j/n,r,r,c);
      }
      bar(hub,by,x,y,2,I);bar(hub,by,x,y,1,steel);
      line(hub,by-1,x,y-1,light);
      bead(hub,by,2,2,steel);dot(hub,by,cream);
      rect(x-6,y-1,14,4,I);rect(x-5,y,11,1,amber);dot(x,y,cream);
      bar(hx,hy,kx,ky,4,I);bar(kx,ky,fx,fy,3,I);
      bar(hx,hy,kx,ky,3,skin);bar(kx,ky,fx,fy,2,skin);
      line(kx+1,ky,fx+1,fy,hot);line(hx,hy-2,kx,ky-2,hot);
      const ux=(kx-hx)/31,uy=(ky-hy)/31;
      for(let pass=0;pass<2;pass++){
        for(let j=0;j<23;j++){
          const r=Math.round(7-j*.14)-pass;
          oval(hx+j*ux,hy+j*uy,r,r,pass?(near?'#d0eafb':'#91a5d2'):I);
        }
      }
      if(near)bar(hx,hy-2,hx+21*ux,hy-2+21*uy,3,cream);
      const X=Math.round(x),Y=Math.round(y);
      rim([[-7,-6],[-4,-7],[0,-5],[8,-5],[12,-3],[12,-2],[-7,-2]].map(([a,b])=>[X+a,Y+b]),skin);
      line(X-4,Y-5,X+7,Y-4,hot);
      line(X+6,Y-3,X+8,Y-2,rust);
      line(X+2,Y-3,X+4,Y-2,rust);
      rect(X-6,Y-7,3,2,skin);
    }));
  }
  const basket=paint(({rim,poly,rect,trace,line,bead,oval,dot})=>{
    // Wicker basket and three daisies cut from the same palette as the sunset.
    for(const [x,y,k] of [[201,85,-1],[205,81,-1],[213,84,1],[218,81,1],[220,89,1],[198,90,-1]]){
      line(208,94,x,y,'#215253');
      rim([[x,y],[x+4*k,y-5],[x+7*k,y-6],[x+6*k,y-2],[x+3*k,y]],'#268578','#263855');
      line(x+2*k,y-1,x+5*k,y-4,'#98d660');
    }
    for(const [x,y,c] of [[201,83,'#fffce4'],[212,79,'#ff8068'],[218,86,'#ffdd41'],[208,86,'#fff7db']]){
      for(const [r,shade] of [[3,brown],[2,c]]){
        for(let i=0;i<5;i++)oval(x+3*Math.sin(tau*i/5),y+3*Math.cos(tau*i/5),r,r,shade);
      }
      oval(x,y,2,2,amber);rect(x-1,y-1,2,2,gold);dot(x+1,y+1,rust);
    }
    rim([[195,88],[222,88],[220,100],[198,100]],'#c16a40',I);
    poly([[203,89],[222,89],[219,99],[205,99]],'#e69646');
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const x=198+i*5+j%2;
      rect(x,91+3*j,4,1,i?'#ffd676':'#f2a34a');
      rect(x+1,92+3*j,4,1,i?'#a9543b':brown);
    }
    rim([[194,88],[223,88],[223,90],[194,90]],'#f6953e',I);
    rect(195,88,28,1,gold);rect(199,89,2,2,brown);rect(216,89,2,2,brown);
    line(198,98,198,95,brown);line(220,92,219,98,gold);
  });
  return wheels+spinning+leg(false)+frame+gear+leg(true)+basket;
};
