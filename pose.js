// Joint positions in the side elevation. Clockwise is positive in SVG.
globalThis.ridePose = function ridePose(t) {
  const {sin,cos,atan2,hypot,acos,PI} = Math;
  const deg = 180 / PI, turn = 2 * PI;
  const rot = (r,x=0,y=0) => 'rotate('+[r*deg,x,y].join(' ')+')';
  const move = (x,y) => 'translate('+x+' '+y+')';
  const pulse = (x,c,s) => Math.exp(-(((x-c)/s)**2));
  // Pedal stroke and forward distance share the same integral. Slower at the dead points.
  const cycle = turn * (.53*t + .034*sin(t*1.31) + .053*sin(.57*t)) + .55;
  const a = cycle + .036*sin(2*cycle);
  const wheel = a * 2.5;
  const distance = wheel * 165;
  const x = 3 + 14*sin(.88*t)+20*sin(.38*t);
  const sway = .0067*sin(2*a-.72)+.003*sin(a)+.0018*sin(9.2*t);
  const dip = .074*pulse(t%9.7,4.15,.43)-.033*pulse(t%9.7,4.95,.6);
  const look = .019*sin(.95*t) + .015*sin(a-.54) + dip - sway*.8;
  const blink = Math.max(...[2.1,4.24,7.82,8.15,11.3].map(c=>pulse(t%13.8,c,.062)));
  const tx = {
    cyclist:move(x,0),
    body:rot(sway,1356,873),
    head:rot(look,950,365),
    eyelid:move(989,134)+' scale(1 '+(.01+blink)+')',
    wheelRear:rot(wheel,485,655), wheelFront:rot(wheel,1055,655),
    chainRing:rot(a,735,658)
  };

  // In birds the knee is high inside the plumage, and the conspicuous joint
  // farther down is the backward-bending ankle (hock). Solve two triangles
  // to keep all three bones rigid while placing the web exactly on the pedal.
  const feathers = {};
  function leg(id,phase,offset) {
    const px = 735+75*cos(phase), py = 658+75*sin(phase);
    const angle = .068+.18*sin(phase-1.1);
    const fx = px-27*cos(angle)+22*sin(angle), fy = py-22*cos(angle)-27*sin(angle);
    const hx = 683+offset, hy = 386-284*sway;
    const lineAngle = (x,y,u,v) => atan2(v-y,u-x);
    const corner = (b,c,d) => acos(Math.max(-1,Math.min(1,(b*b+c*c-d*d)/(2*b*c))));
    const span = hypot(fx-hx,fy-hy);
    const distal = Math.min(258,162+.59*(span-170));
    const thigh = lineAngle(hx,hy,fx,fy) - corner(82,span,distal);
    const kx = hx+82*cos(thigh), ky = hy+82*sin(thigh);
    const shank = lineAngle(kx,ky,fx,fy) + corner(128,distal,132);
    const ax = kx+128*cos(shank), ay = ky+128*sin(shank);
    const tarsus = lineAngle(ax,ay,fx,fy);
    tx[id+'Arm'] = move(735,658)+rot(phase);
    tx[id+'Pedal'] = move(px,py)+rot(angle);
    tx[id+'Low'] = move(ax,ay)+rot(tarsus-PI/2);
    tx[id+'Mid'] = move(kx,ky)+rot(shank-PI/2);
    tx[id+'High'] = move(hx,hy);
    const x=kx-hx, y=ky-hy, u=cos(shank), v=sin(shank);
    const edge = (d,w) => [x+d*u+w*v, y+d*v-w*u].join(' ');
    // One soft, continuous contour from the belly over the folded knee.
    feathers[id] = `M-44 -10 Q-12 -53 ${x+13} ${y-29}
      C${x+52} ${y-11} ${edge(48,36)} ${edge(75,19)}
      L${edge(82,15)} ${edge(79,13)} ${edge(85,10)} ${edge(81,9)}
       ${edge(86,6)} ${edge(83,3)} ${edge(87,1)} ${edge(82,1)}
       ${edge(89,-5)} ${edge(83,-4)} ${edge(86,-11)} ${edge(80,-9)}
       ${edge(85,-15)} ${edge(78,-16)} ${edge(76,-20)}
      Q${edge(49,-33)} ${x-36} ${y-7} Q-16 45 -44 -10Z`;
  }
  leg('far',a+PI,-8);
  leg('near',a,4);
  return {tx,feathers,distance,chain:-(45.75049*a)%(45.75049*PI/20),scroll:distance-x};
};
