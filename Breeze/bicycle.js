// The tyres touch the carrier at (-137, 0) and (137, 0).
function drawBicycle(c, t, wind = 0) {
  const ink = '#182f41', red = '#f33c26', dark = '#a62029', light = '#ffac6e';
  const ivory = '#fff2c8', silver = '#a2c1c8', steel = '#5d7b8a', brass = '#f9b442';
  const TAU = Math.PI * 2, phase = t * TAU / 24;
  const shapes = drawBicycle.shapes || (drawBicycle.shapes = new Map());
  function paint(d, fill, stroke = ink, w = 2.2) {
    if (typeof d === 'string') {
      if (!shapes.has(d)) shapes.set(d, new Path2D(d));
      d = shapes.get(d);
    }
    if (fill) { c.fillStyle = fill; c.fill(d); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(d); }
  }
  function line(d, color, w) { paint(d, null, color, w); }
  function disk(x,y,r,fill,stroke = null,w = 1.5) {
    c.beginPath(); c.arc(x,y,r,0,TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
  }
  function arc(r, start, end, color, w) {
    c.beginPath(); c.arc(0,0,r,start*TAU/360,end*TAU/360);
    c.lineWidth = w; c.strokeStyle = color; c.stroke();
  }
  function bolt(x,y,r) {
    disk(x,y,r,silver,ink,1.65);
    disk(x,y,r*.5,ink);
    disk(x+r*.23,y-r*.45,r*.26,'#fffdf0');
  }
  function wire(d, w = 3) {
    line(d, ink, w);
    line(d, silver, w * .44);
  }
  function tube(x,y,u,v,width,trim = false) {
    const length = Math.hypot(u-x,v-y), r = width/2;
    c.save(); c.translate(x,y); c.rotate(Math.atan2(v-y,u-x));
    const d = 'M0 0H'+length;
    line(d, ink, width+4);
    line(d, dark, width);
    line('M0 -1H'+length, red, width-2);
    line('M3 '+(-r+1.4)+'H'+(length-3), light, 1.2);
    if (trim) {
      for (const a of [11,length-22]) {
        c.fillStyle = ivory; c.fillRect(a,-r,5,width);
        c.fillRect(a+7,-r,1.6,width);
      }
    }
    c.restore();
  }
  function wheel(x, rear) {
    c.save(); c.translate(x,-79);
    // The steel rim and whitewall stay lit from above as the wheel freewheels.
    disk(0,0,72.5,null,ink,13);
    disk(0,0,72.7,null,'#e4cc9e',5.2);
    arc(72.7,211,385,ivory,5.2);
    arc(76.5,273,352,'#607580',1.25);
    disk(0,0,67.8,null,silver,1.8);
    arc(67.8,289,367,'#fffce0',2);
    arc(67.8,115,158,'#fffce0',1.5);
    c.save();
    const angle = rear ? 2*phase + 1.07 : 3*phase - .86;
    c.rotate(angle + (.1 + .13*wind) * Math.sin(3*phase + (rear ? .7 : 0)));
    if (!drawBicycle.lacing) {
      const spokes = new Path2D(), tips = new Path2D();
      for (let i=0; i<24; i++) {
        const a = i*TAU/24, b = a+(i%2 ? 1.12 : -1.12);
        const x = Math.cos(a), y = Math.sin(a);
        spokes.moveTo(6*Math.cos(b),6*Math.sin(b)); spokes.lineTo(x*66.5, y*66.5);
        tips.moveTo(x*64,y*64); tips.lineTo(x*66, y*66);
      }
      drawBicycle.lacing = [spokes,tips];
    }
    const [spokes,tips] = drawBicycle.lacing;
    line(spokes,'rgba(31,56,77,.76)',1.12);
    c.save(); c.translate(.52,-.42); line(spokes,'rgba(255,252,218,.82)',.64); c.restore();
    line(tips,ink,1.45);
    wire('M65.8 8.65L57 7.48',2.2);
    disk(56.7,7.48,1.55,ink);
    paint('M-9 49Q-11 48 -11 52L-10 55Q0 58 10 55L11 51Q11 48 8 49Q0 51 -9 49Z',brass,ink,1.45);
    line('M-7 51Q0 52.7 7 51',ivory,1.1);
    disk(0,53,1.37,'#9c4823');
    arc(72.7,154,167,'#c79561',2.25);
    arc(72.7,148,150,'#c79561',2.25);
    c.restore();
    disk(0,0,9,silver,ink,2);
    disk(0,0,6,steel,ink,1.3);
    c.restore();
  }
  function mudguard(x, rear) {
    c.save(); c.translate(x,-79);
    const start = rear ? 185 : 153, end = rear ? 339 : 320;
    wire(rear ? 'M0 0L-76 -35' : 'M0 0L-72 42M0 0L61 -57',2.25);
    arc(83.7,start,end,ink,8.7);
    arc(83.7,start,end,dark,5.1);
    arc(84.4,start,end,red,4.1);
    arc(85.6,start+1,end-1,light,1.4);
    arc(85.6,274,end-6,ivory,1.8);
    if (rear) {
      paint('M-81 -25L-87 -29Q-88 -39 -81 -42L-73 -38Z',steel,ink,1.7);
      paint('M-86 -29Q-94 -31 -88 -42L-81 -42Z','#ff4326',ink,1.7);
      line('M-87 -36L-86 -39','#ffd38b',1.5);
    }
    c.restore();
  }
  function saddle() {
    wire('M-64 -209L-50 -169',9);
    wire('M-87 -203C-69 -192 -45 -207 -38 -214M-86 -204L-54 -210',3.8);
    bolt(-62,-205,4.4);
    for (const x of [-88,-76]) {
      c.save(); c.translate(x,-213);
      line('M-3 0V9H3V0',ink,2.6);
      wire('M-4 2L4 4L-4 6L4 8',2.45); c.restore();
    }
    paint('M-98 -218Q-98 -226 -87 -225C-73 -224 -68 -220 -55 -221Q-26 -224 -26 -216C-26 -211 -42 -216 -58 -211Q-68 -207 -87 -210Q-98 -211 -98 -218Z','#713726');
    paint('M-96 -219Q-96 -224 -87 -224C-70 -221 -70 -219 -54 -220Q-32 -223 -28 -217C-40 -219 -63 -215 -70 -215Q-90 -216 -96 -219Z','#c77037',null);
    line('M-91 -222C-78 -223 -73 -217 -54 -219Q-36 -222 -32 -219','#ffd188',1.45);
    for (const x of [-91,-81,-42]) disk(x,x===-42?-216:-214.1,1.38,brass);
    wire('M-62 -180L-50 -184',5.5);
    bolt(-62,-180,2.5);
  }
  function pedal(x,y) {
    c.save(); c.translate(x,y);
    paint('M-12 -4H11L13 3H-11Z',steel,ink,1.85);
    line('M-8 -1H8',brass,2.7);
    bolt(0,-.5,2.32); c.restore();
  }
  function transmission() {
    disk(-137,-79,10.5,steel,ink,2.2);
    const chain = 'M-138 -89.5L-22 -101A23 23 0 1 1 -22 -55L-138 -68.5A10.55 10.55 0 0 1 -138 -89.5Z';
    line(chain,ink,4);
    c.save(); c.setLineDash([.85,3.3]); line(chain,silver,1.45); c.restore();
    c.save(); c.translate(-20,-78);
    disk(0,0,19.8,null,ink,6.5); disk(0,0,19.8,null,silver,3.5);
    for (let i=0;i<5;i++) {
      paint('M-2 -3Q-1 -16 -6 -18H6Q1 -16 2 -3Z',silver,ink,1.45);
      disk(0,-17.4,1.23,ink); c.rotate(TAU/5);
    }
    disk(0,0,8,steel,ink,1.8);
    paint('M-4 3L-24 27L-18 31L4 3Z',silver,ink,2);
    line('M-4 6L-21 26',ivory,1.3); bolt(0,0,5.7); c.restore();
    pedal(-41,-49); bolt(-137,-79,5.7);
  }
  function steering() {
    // Bowed fork blades lead the steering axis just ahead of the axle.
    paint('M89 -165L101 -168L120 -109Q126 -90 140 -82L135 -75Q118 -82 111 -103Z',red);
    paint('M91 -164L94 -165L116 -105Q121 -88 136 -79Q121 -84 112 -104Z',dark,null);
    line('M100 -164L118 -109Q123 -91 136 -83',light,1.9);
    wire('M89 -155L104 -160',6);
    bolt(137,-79,5.6);
    wire('M84 -197L76 -222Q72 -228 81 -229L104 -232',9);
    line('M77 -221Q73 -229 81 -231L105 -234',ivory,1.4);
    tube(80,-204,95,-165,13);
    wire('M71 -201L88 -207M87 -162L103 -168',5.8);
    paint('M85 -194L92 -193L92 -185L90 -180L85 -184Z',brass,ink,1.1);
    line('M94 -236C148 -234 163 -198 99 -164M89 -231C62 -183 27 -198 -44 -178Q-64 -173 -81 -149',ink,1.85);
    wire('M-86 -154L-76 -144',5);
    bolt(-81,-148,3.5);
    wire('M104 -232Q121 -234 112 -241L88 -245',8);
    paint('M100 -242Q100 -235 93 -234L63 -229Q59 -228 59 -231L88 -239L92 -244Z',silver,ink,1.7);
    bolt(95,-238,2.9);
    paint('M58 -251Q52 -251 53 -242L55 -240L88 -238L89 -249Z','#974625');
    line('M57 -248L85 -246','#f6a75c',2);
    line('M61 -249L65 -241M68 -248L72 -241M75 -248L79 -240','#5c3126',1);
    wire('M87 -249L86 -238',5.1);
    // Brass bell and a bullet headlight with a sunlit opal lens.
    paint('M97 -244C98 -258 116 -258 116 -242Z',brass);
    line('M97 -244L117 -242',ink,3.1); disk(107,-255,2.2,ink);
    line('M107 -252Q112 -251 113 -247',ivory,2.8);
    wire('M101 -164L121 -177L122 -185',4.6);
    paint('M108 -190Q109 -181 131 -181L132 -201Q114 -201 108 -190Z','#b85b23');
    paint('M110 -190Q116 -199 131 -200L130 -190Q121 -186 110 -190Z',brass,null);
    line('M118 -195L129 -198',ivory,2.3);
    paint('M130 -201C142 -202 141 -179 130 -181Z','#fffcc9');
    line('M130 -201V-181',ink,4.8); line('M130 -200V-182',brass,1.9);
    line('M136 -195V-190','#fff',2.35);
  }
  c.save();
  c.lineJoin = c.lineCap = 'round';
  wheel(-137,true); wheel(137,false);
  mudguard(-137,true); mudguard(137,false);
  wire('M-20 -78L1 -107',7); pedal(1,-107);
  saddle();
  tube(-137,-79,-53,-175,5.5);
  tube(-137,-79,-20,-78,6.7);
  tube(-53,-175,84,-192,9.4,true);
  tube(-20,-78,93,-170,11.7,true);
  tube(-20,-78,-55,-180,10.4,true);
  // Winged enamel badge on the down tube.
  c.save(); c.translate(39,-126); c.rotate(-.684);
  paint('M-18 -2L-5 -2L0 0L5 -2L18 -2L6 1L0 4L-6 1Z',ivory,null);
  disk(0,-.6,2.1,brass); c.restore();
  steering();
  transmission();
  c.restore();
}
