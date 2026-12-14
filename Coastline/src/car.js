// Project coloured strips on the coupe's surfaces. Coordinates in the artwork
// are defined in the straight-ahead view, with depth measured from the rear axle.
(() => {
  'use strict';
  const frames = new Map();
  const paint = {
    day:    ['#510f34','#991238','#d1112a','#f62026','#ff4634','#ff8b61','#fff1b8','#eefaff'],
    sunset: ['#451338','#8e1231','#c81529','#f32b21','#ff5931','#ffa245','#fff18c','#ffca9c'],
    night:  ['#271038','#581038','#8a1042','#bf1541','#ec3852','#fa766b','#ffc8a6','#9cf5ff']
  };
  const glass = {
    day:    ['#1d3260','#23548b','#3183b6','#60c7f4','#b0edff'],
    sunset: ['#382e61','#635187','#ba688a','#ff996f','#ffe481'],
    night:  ['#151b45','#212b5a','#344386','#3575ac','#6ec9e6']
  };
  const plate = [
    '1110111011101110111',
    '1000101010101000010',
    '1000101011101110010',
    '1000101010100010010',
    '1110111010101110010'
  ];
  function build(turn, brake, theme) {
    const canvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
    canvas.width = 181;
    canvas.height = 71;
    const ctx = canvas.getContext('2d');
    const [wine, ruby, deep, red, scarlet, coral, gold, glint] = paint[theme];
    const [blue, mid, sky, light, white] = glass[theme];
    const ink = '#100e23', dark = '#20172e', steel = '#434464';
    const night = theme === 'night';
    const focal = 485, horizon = -65, angle = turn * .0135;
    const co = Math.cos(angle), si = Math.sin(angle);
    let z, scale;
    function depth(d) {
      z = 132 * d;
      scale = 1 + z / focal;
    }
    // Undo the rest projection, rotate about the vertical axis and reproject.
    // Heights and widths change with depth. Cache the raster for each pose.
    function projectX(u) {
      const x = u * scale;
      return Math.round(90 + (co * x + si * z) * focal / (focal + co * z - si * x));
    }
    function line(a, b, y, color, h = 1) {
      if (b < a) return;
      ctx.fillStyle = color;
      const left = projectX(a), end = Math.max(left + 1, projectX(b+1));
      for (let i = left; i < end; i++) {
        const u = (i - 90) / focal;
        const x = (u * (focal + co * z) - si * z) / (co + si * u);
        const k = scale * focal / (focal + co * z - si * x);
        const top = Math.round(3 + horizon + (y - horizon) * k);
        const bottom = Math.round(3 + horizon + (y + h - horizon) * k);
        ctx.fillRect(i,top,1,Math.max(1,bottom-top));
      }
    }
    function pair(a, b, y, color, h) {
      line(a, b, y, color, h);
      line(-b, -a, y, color, h);
    }
    function span(w, y, color, h) { line(-w, w, y, color, h); }

    // Underpainting bridges the seams between separately projected pieces.
    depth(.3);
    span(46,17,ink,18);
    span(53,21,ink,18);
    depth(.04);
    span(57,24,ink,25);
    // Mirrors and the receding side of the cabin.
    depth(1);
    pair(43, 57, 16, ink, 4);
    pair(56, 64, 11, ink);
    pair(54, 65, 12, ink, 6);
    pair(55, 65, 13, red, 3);
    pair(55, 64, 12, coral);
    pair(56, 61, 12, gold);
    pair(66, 66, 13, ink, 3);
    pair(56, 63, 14, wine, 3);
    pair(57, 62, 14, light);
    pair(57, 62, 15, blue);
    pair(52, 55, 17, ruby);
    depth(0.74);
    for (let i = 0; i < 15; ++i) {
      const w = 32 + Math.round(i * 1.58);
      span(w, 6 + i, ink);
      span(w - 2, 6 + i, blue);
      pair(w - 2, w - 2, 6 + i, light);
    }
    // The roofline, pillars, rear glass and reflected sky.
    for (let y = 0; y < 20; ++y) {
      depth(.91 - .029 * y);
      const w = [21, 26, 29, 31, 32, 33][y] || 33 + Math.round((y - 5) * 1.13);
      span(w, y, ink);
      if (y === 0) continue;
      span(w - 2, y, deep);
      span(w - 3, y, red);
      span(w - 4, y, y < 3 ? coral : scarlet);
      if (y < 5) continue;
      const u = y + 20;
      pair(u + 2, w - 4, y, coral);
      pair(u + 2, u + 2, y, gold);
      span(u + 1, y, ruby);
      span(u, y, ink);
      if (y === 5 || y >= 18) continue;
      span(u - 2, y, y < 8 ? mid : blue);
      const cut = 5 - y * 2 - Math.round(turn * .22);
      line(-u + 2, cut, y, sky);
      line(-u + 2, cut - 4, y, light);
      if (y < 14) line(cut - 9, cut - 6, y, white);
      line(cut + 3, cut + 5, y, mid);
      line(23 - y, 25 - y, y, mid);
      line(u - 7, u - 2, y, mid);
      line(u - 4, u - 2, y, sky);
      if (y > 10) {
        const corner = 20 + 2 * (y - 11);
        pair(12, Math.min(corner, 24), y, blue);
        if (y > 11) pair(13, Math.min(corner - 1, 23), y, ink);
      }
      if (y >= 16) span(u - 4, y, dark);
    }
    depth(.85);
    line(-20, 19, 1, gold);
    line(-24, 6, 2, gold);
    line(-21, -8, 2, glint);
    line(11, 18, 2, glint);
    depth(.45);
    span(9, 17, brake ? '#fff8a5' : ruby);
    span(9, 18, brake ? '#ff331d' : wine);

    // Tyres and the side exposed as the nose rotates away from the camera.
    depth(.04);
    pair(43, 60, 42, ink, 22);
    pair(44, 59, 64, ink);
    pair(46, 57, 60, dark, 3);
    pair(48, 49, 60, ink, 3);
    pair(54, 55, 60, ink, 3);
    if (turn) {
      depth(.42);
      const x = Math.sign(turn);
      function flank(a, b, y, c, h) {
        line(x > 0 ? a : -b, x > 0 ? b : -a, y, c, h);
      }
      flank(48, 58, 22, ink, 32);
      flank(48, 59, 24, ink, 32);
      flank(49, 61, 27, ink, 19);
      flank(52, 60, 28, deep, 15);
      flank(54, 59, 30, red, 8);
      flank(56, 60, 35, wine, 2);
      flank(56, 59, 44, dark, 9);
    }

    // Raised rear arches, engine cover and the four cooling louvres.
    for (let i = 0; i < 14; i++) {
      depth(.33 - i * .036);
      const y = 17 + i;
      const w = [51, 54, 56, 58, 59, 60, 61, 62, 62, 63, 63, 64, 64, 64][i];
      pair(39, w, y, ink);
      pair(41, w - 2, y, scarlet);
      pair(43, w - 4, y, i < 3 ? coral : red);
      if (i < 2) continue;
      span(43, y, deep);
      const u = 34 + Math.floor(i / 2);
      pair(u, 46, y, scarlet);
      pair(43, 45, y, coral);
      pair(47, 50, y, deep);
      pair(w - 6, w - 4, y, coral);
      if (i < 10) {
        span(u, y, i % 2 ? ruby : ink);
        pair(14, 15, y, deep);
      }
    }
    depth(.27);
    pair(46, 52, 18, gold);
    pair(49, 54, 19, coral);
    // Sculpt the rear valance and wraparound bumper.
    depth(-.27);
    for (let y = 30; y < 61; ++y) {
      const w = y < 46 ? 64 : y < 54 ? 63 : [62, 62, 61, 60, 59, 57, 54][y - 54];
      span(w, y, ink);
      if (y < 58) {
        span(w - 2, y, y > 54 ? wine : ruby);
        span(w - 4, y, y > 53 ? deep : red);
      }
    }
    // Low spoiler and its shadow.
    span(53, 30, wine, 2);
    span(47, 30, ink, 1);
    pair(37, 42, 27, dark, 4);
    pair(39, 41, 27, ruby, 4);
    pair(50, 58, 23, ink, 3);
    pair(55, 59, 24, ink, 6);
    span(57, 25, wine, 4);
    span(57, 25, scarlet);
    span(55, 25, coral);
    span(57, 26, red);
    span(56, 27, deep);
    line(-51, -25, 25, gold);
    line(39, 48, 25, gold);
    pair(55, 57, 24, coral);
    pair(57, 58, 27, red, 2);
    pair(54, 60, 30, coral);
    pair(55, 60, 31, gold);
    span(57, 32, scarlet);
    span(49, 32, coral);
    line(-35, -12, 32, gold);
    pair(60, 61, 33, scarlet, 9);
    // Black tail panel and deep circular lenses.
    span(54, 34, ruby);
    span(56, 35, wine, 12);
    span(55, 36, ink, 11);
    span(53, 35, ink);
    span(53, 47, ink);
    for (let y = 37; y < 47; y += 2) span(53, y, dark);
    function lamp(x) {
      function disc(r, color) {
        for (let j = -r; j <= r; j++) {
          const dx = Math.floor(Math.sqrt((r + .35) ** 2 - j * j));
          line(x - dx, x + dx, 41 + j, color);
        }
      }
      disc(6, ink);
      disc(5, brake || night ? '#ff3022' : ruby);
      disc(4, brake ? '#ffb82b' : '#ff4321');
      disc(3, brake ? '#fffdb4' : night ? '#ffb527' : '#ff811f');
      if (!brake) disc(2, night ? '#ff4817' : '#f12620');
      line(x - 2, x + 1, 37, '#ffbd68');
      line(x - 3, x - 1, 38, '#fff2ba');
      line(x - 4, x - 4, 39, '#ffbc5e', 2);
      line(x - 2, x + 2, 45, brake ? '#ffde68' : '#ff3619');
    }
    [-46, -32, 32, 46].forEach(lamp);
    // A small chromed chevron.
    pair(3, 6, 40, white);
    pair(2, 4, 41, light);
    span(2, 42, white);
    span(0, 43, light);
    // Bumper lip, plate recess and lettering.
    span(54, 48, ruby);
    span(56, 49, scarlet);
    pair(19, 54, 49, coral);
    pair(34, 53, 50, scarlet);
    pair(46, 51, 49, gold);
    pair(56, 60, 48, scarlet);
    pair(57, 59, 49, deep, 2);
    pair(54, 59, 52, ruby, 3);
    pair(40, 51, 52, wine, 3);
    pair(41, 50, 53, brake ? '#ff9a12' : deep);
    span(50, 56, ruby);
    span(52, 57, wine);
    span(54, 58, ink, 2);
    span(47, 60, ink);
    span(39, 61, ink);
    span(16, 49, ruby, 8);
    span(15, 50, wine, 8);
    span(13, 50, ink, 9);
    span(11, 51, '#fff0ae', 7);
    span(11, 57, '#ffbb55');
    plate.forEach((row, y) => {
      for (let x = 0; x < row.length; ++x)
        if (row[x] === '1') line(x - 9, x - 9, y + 52, ink);
    });
    // Diffuser, chrome exhausts.
    for (let i = 3; i < 28; i += 5) pair(i, i + 1, 59, steel, 2);
    pair(31, 40, 56, ink, 6);
    pair(32, 39, 57, steel, 4);
    pair(33, 38, 57, white);
    pair(33, 38, 58, ink, 2);
    pair(33, 38, 60, mid);
    pair(32, 32, 58, light, 2);
    return canvas;
  }

  window.drawCoupe = (ctx, x, y, width, steer, brake, time, theme = 'day') => {
    const turn = Math.round(Math.max(-1, Math.min(1, steer)) * 10);
    const key = theme + ':' + turn + ':' + Number(!!brake);
    if (!frames.has(key)) frames.set(key, build(turn, brake, theme));
    const car = frames.get(key);
    const w = Math.round(width * car.width / 133);
    const h = Math.round(width * car.height / 133);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(car, Math.round(x - w / 2), Math.round(y - h + width*3/133), w, h);
    ctx.restore();
  };
})();
