// Geometry is in the same 1600 x 900 viewBox as the rider and pedals.
globalThis.makeBike = function makeBike() {
  const pi = Math.PI, deg = 180 / pi;
  const n = x => +x.toFixed(3);
  const at = (x, y, r, a) => n(x + r * Math.cos(a)) + ' ' + n(y + r * Math.sin(a));
  const repeat = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
  const paint = c => c.startsWith('#') || c === 'none' ? c : 'url(#bike' + c + ')';
  const path = (d, c, w, attr = '') =>
    `<path d="${d}" fill="none" stroke="${paint(c)}" stroke-width="${w}" ${attr}/>`;
  const shape = (d, c, attr = '') => `<path d="${d}" fill="${paint(c)}" ${attr}/>`;
  const disc = (x, y, r, c, attr = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${paint(c)}" ${attr}/>`;
  const ring = (x, y, r, c, w, attr = '') =>
    disc(x, y, r, 'none', `stroke="${paint(c)}" stroke-width="${w}" ${attr}`);
  const group = (tx, items) => `<g transform="${tx}">${items}</g>`;
  const gradient = (id, colors, dir = 'x2="0" y2="1"', type = 'linearGradient') =>
    `<${type} id="bike${id}" ${dir}>` + colors.split(' ').map(stop => {
      const [offset, hex, opacity = 1] = stop.split(':');
      return `<stop offset="${offset}%" stop-color="#${hex}" stop-opacity="${opacity}"/>`;
    }).join('') + `</${type}>`;
  const sun = 'x1=".85" y1="0" x2=".18" y2="1"';
  const defs =
    gradient('Paint', '0:1e3538 4:42746d 10:a4c7af 14:5ea695 23:137e7d 47:07575c 66:073944 84:0c222d 93:275054 100:101e24') +
    gradient('Edge', '0:ffe4ad 9:61a294 18:105b59 41:094349 68:05232d 82:0d474a 100:537d6e', sun) +
    gradient('Metal', '0:2d3434 8:959084 17:fff1d1 25:fdf2d8 39:9aa09c 46:63747a 52:283640 64:4f5556 78:ae977e 87:d5b797 96:504b45 100:28292a') +
    gradient('Steel', '0:fff4d7 15:a7adb0 33:58676b 42:edf1dd 47:b5c8c6 49:645d56 57:31353a 73:b29f8c 86:f5d7a5 100:4d4842', sun) +
    gradient('Bolt', '0:ffffea 24:e0d3ae 48:8a9393 61:3e494d 94:1e2526 100:977e60', 'cx=".7" cy=".24" r=".8"', 'radialGradient') +
    gradient('Gold', '0:69432a 15:fffad3 31:f1bc66 62:874820 78:9d5925 94:f9ce89 100:68492c') +
    gradient('Saddle', '0:edaf70 10:cd7b42 21:a1522d 49:73331e 76:492219 91:341f18 100:663521') +
    gradient('Leather', '0:502e22 6:d58249 15:de9353 27:a9582c 54:783a1d 77:46241b 94:683b24 100:241b19') +
    gradient('Rubber', '0:645b4d 10:3d3935 32:292929 62:171b1e 88:222023 100:14191c', sun) +
    gradient('Wall', '0:fff2c8 26:f4d6a1 58:e2bf90 82:c29f74 100:b69673', sun) +
    gradient('Wire', '0:fff1cc 33:a3a9a4 54:4c5357 76:766e5d 100:bfb097', sun) +
    gradient('Amber', '0:884208 10:f69e21 25:ffe69c 39:f08513 78:ce560b 95:febe44 100:753a14') +
    gradient('Red', '0:ffcf7d 11:ff6555 35:c02b14 76:7c1009 100:3c120e') +
    gradient('Depth', '0:071319:.85 9:091318:.3 33:0c1318:0 73:0c1318:0 95:111217:.22 100:100e0c:.62', 'x2="1" y2="0"');

  function bolt(x, y, r) {
    return disc(x, y, r + 0.7, '#212522') + disc(x, y, r, 'Bolt') +
      disc(x, y, n(r * .32), '#373733');
  }

  // Each metal tube gets a highlight across its diameter and occlusion near the lugs.
  function tube(x, y, u, v, w, color = 'Paint', bands = false) {
    const len = n(Math.hypot(u - x, v - y)), a = n(deg * Math.atan2(v - y, u - x));
    const bar = (start, length, width, fill) =>
      `<rect x="${start}" y="${-width / 2}" width="${length}" height="${width}" fill="${paint(fill)}"/>`;
    let body = bar(0, len, w, color) + bar(0, len, w, 'Depth');
    if (bands) {
      body += path(`M20 ${-.23 * w}H${len - 20}`, '#e8bd76', .85, 'opacity=".78"');
      for (const i of [0, len - 18]) body += bar(i, 18, w + 2, color);
      for (const i of [16, 21, len - 18, len - 23]) body += bar(i, 2, w + 1, 'Gold');
    }
    return group(`translate(${x} ${y}) rotate(${a})`, body);
  }

  function wheel(x, name, angle) {
    const y = 655;
    const tyre =
      ring(x, y, 155.5, 'Rubber', 19) + ring(x, y, 164, '#1b1918', .9) +
      ring(x, y, 160, '#c6baa2', .6, 'opacity=".32"') +
      ring(x, y, 154.8, 'Wall', 6.2) + ring(x, y, 153, '#725336', .55) +
      ring(x, y, 148.3, 'Steel', 6.4) + ring(x, y, 150.5, '#f9e8c7', 1) +
      ring(x, y, 145.7, '#34383a', 1.5);
    let spokes = '', farSpokes = '', nipples = '';
    for (let i = 0; i < 32; i++) {
      const a = i * pi / 16;
      const ray = 'M' + at(x, y, 11, a + (i & 2 ? .94 : -.94)) + 'L' + at(x, y, 145, a);
      if (i & 1) spokes += ray;
      else farSpokes += ray;
      nipples += 'M' + at(x, y, 140.5, a) + 'L' + at(x, y, 145, a);
    }
    const rays = path(farSpokes, '#464949', 1, 'opacity=".78"') +
      path(spokes, '#272d2e', 1.25, 'opacity=".86"') +
      path(spokes, 'Wire', .85, 'transform="translate(.32 -.25)"');
    const turn = ring(x, y, 162.9, '#080b0b', 2.8, 'stroke-dasharray="1 3" opacity=".46"') +
      ring(x, y, 159, '#daba8f', 1, 'stroke-dasharray="12 9 2 1 2 416" opacity=".56"') +
      `<g opacity=".56">${rays}</g>` +
      [-.59,.59].map(a=>`<g transform="rotate(${a} ${x} ${y})" opacity=".21">${rays}</g>`).join('') +
      path(nipples, '#414041', 2.1) + path(nipples, 'Wire', 1) +
      tube(x, 510, x, 524, 3, 'Metal') + tube(x, 522, x, 528, 4, 'Rubber') +
      group(`translate(${x} 655) rotate(-62)`,
        shape('M-18 -123Q-24 -122 -22 -115L-20 -111Q-19 -109 -14 -109H14Q21 -109 22 -117Q23 -123 17 -123Z', 'Amber', 'stroke="#483e2e" stroke-width="1.4"') +
        path('M-17 -119L18 -119M-16 -115L17 -115M-15 -112H14', '#ffe8a0', 1.5, 'stroke-dasharray="1.4 2" opacity=".68"') +
        bolt(0, -116, 2.4));
    return tyre + `<g id="wheel${name}">${group(`rotate(${angle} ${x} ${y})`, turn)}</g>` +
      disc(x, y, 14, 'Steel') + ring(x, y, 10, '#484341', 2) + disc(x, y, 8, 'Metal');
  }

  function fender(x, start, end, stays) {
    const pos = (r, a) => at(x, 655, r, a / deg);
    const arc = r => `M${pos(r, start)}A${r} ${r} 0 ${end - start > 180 ? 1 : 0} 1 ${pos(r, end)}`;
    return stays.map(a => {
      const d = `M${x} 655L${pos(174, a)}`;
      const [u, v] = pos(174, a).split(' ').map(Number);
      return path(d, '#292c2c', 3.3) + path(d, 'Wire', 1.95) + bolt(u, v, 2.7);
    }).join('') + path(arc(175), '#1a2324', 11) + path(arc(176), 'Edge', 8) +
      path(arc(179.5), 'Steel', 1.65) + path(arc(176.3), '#e0b877', 1.1) +
      path(arc(171.4), 'Steel', 1.6);
  }

  const far = wheel(485, 'Rear', -21) + wheel(1055, 'Front', 114) +
    fender(485, 168, 341, [194, 220]) + fender(1055, 152, 334, [316]) +
    group('translate(311 626) rotate(10)',
      shape('M2 -14Q-13 -16 -13 -6V8Q-12 14 2 12L4 5Z', 'Metal') +
      shape('M-10 -11Q-18 -10 -16 9Q-15 12 -10 11L-8 8V-10Z', 'Red') +
      path('M-14 -4V6', '#ff9081', 1.25));

  function saddle() {
    const spring = x => group(`translate(${x} 458)`,
      path('M-8 0L-10 13Q0 20 9 13L8 0', '#322d2b', 3) +
      repeat(4, i => path(`M-10 ${i * 3.5}l20 3.4`, 'Metal', 3.3)));
    return tube(654, 454, 682, 526, 13.5, 'Metal') +
      path('M604 472Q649 490 699 455 M606 473L681 454', '#282522', 5) +
      path('M604 472Q649 490 699 455 M606 473L681 454', 'Steel', 3.1) +
      spring(607) + spring(631) +
      disc(661, 470, 8.5, 'Metal') + bolt(661, 470, 4) +
      shape('M591 444Q591 433 606 434C627 435 639 440 657 440C674 440 699 438 711 444Q721 449 713 455L671 455C653 456 647 466 624 464L604 462Q591 460 591 444Z', 'Saddle', 'stroke="#402319" stroke-width="1.4"') +
      path('M593 441C617 441 627 450 648 448S700 442 714 449', '#f0b878', 1.55) +
      path('M594 445Q630 456 653 451T713 452', '#ddb17c', 1, 'stroke-dasharray="2.5 2.2"') +
      [601, 615, 703].map((x, i) => disc(x, [454,457,451][i], 2.25, 'Gold')).join('');
  }

  // The pitch radii close the 98-link chain around a 40/16-tooth gear pair.
  function drive() {
    const R = 45.75049, r = R * .4, pitch = R * pi / 20;
    const tilt = Math.atan2(3, 250), delta = Math.acos((r - R) / Math.hypot(250, 3));
    const top = tilt - delta, bottom = tilt + delta;
    const rear = a => at(485, 655, r, a), crank = a => at(735, 658, R, a);
    const chain = `M${rear(top)}L${crank(top)}A${R} ${R} 0 1 1 ${crank(bottom)}L${rear(bottom)}A${r} ${r} 0 0 1 ${rear(top)}Z`;
    const teeth = repeat(40, i => {
      const a = i * pi / 20;
      return 'M' + at(735, 658, R - 4, a) + 'L' + crank(a);
    });
    const spider = group('translate(735 658)', repeat(5, i =>
      group('rotate(' + i * 72 + ')',
        shape('M-7 -4Q-3 -29 -14 -37L13 -37Q3 -29 6 -5Z', 'Steel') + bolt(0, -33, 2.9))));
    return disc(485, 655, 18, 'Steel') + ring(485, 655, 14, '#312f2b', 3.3) +
      disc(735, 658, 18, 'Metal') + ring(735, 658, R - 6, '#272828', 8) +
      ring(735, 658, R - 7, 'Steel', 7.5) + ring(735, 658, R - 9, '#fff1d2', 1.2) +
      '<g id="chainRing">' + path(teeth, 'Steel', 3.4) + spider + '</g>' +
      disc(735, 658, 13, 'Steel') + ring(735, 658, 10, '#2c2d2e', 1) +
      path(chain, '#242628', 5.9) + path(chain, 'Wire', 3.7) +
      path(chain, '#35312d', 2.6, `id="chainMotion" stroke-dasharray="1.25 ${pitch - 1.25}" stroke-linecap="round"`);
  }

  const frame = saddle() +
    tube(485, 655, 680, 516, 10) + tube(485, 655, 735, 658, 12.5) +
    tube(680, 516, 937, 464, 18, 'Paint', true) +
    tube(735, 658, 948, 498, 22, 'Paint', true) +
    tube(672, 497, 735, 658, 20, 'Paint', true) +
    tube(671, 494, 675, 504, 24, 'Metal') + bolt(668, 501, 3.8) +
    tube(927, 443, 953, 509, 26, 'Paint', true) +
    tube(925, 440, 929, 450, 29, 'Metal') +
    tube(950, 500, 955, 512, 30, 'Metal') +
    group('translate(841 579) rotate(-36.9)',
      shape('M-27 0Q-9 -1 0 7Q13 -1 27 0L10 3L0 10L-11 3Z', 'Gold')) +
    drive() + bolt(485, 655, 7.8);

  function fork() {
    return shape('M941 516L964 507L1009 614Q1022 640 1059 649L1051 662Q1015 649 995 620Z', 'Edge', 'stroke="#14262b" stroke-width="1.5"') +
      path('M961 510L1007 614Q1017 636 1055 652', '#81baa4', 3.4) +
      path('M956 523L999 614Q1013 642 1046 653', '#d7aa68', 1.1) +
      tube(954, 510, 960, 523, 26, 'Metal') + bolt(1055, 655, 8.4) +
      tube(945, 523, 968, 514, 8, 'Metal') + bolt(950, 522, 5);
  }

  function handlebar() {
    const cable = d => path(d, '#181c1f', 3.3) + path(d, '#777876', .95, 'transform="translate(0 -.75)"');
    const bar = 'M925 444L916 421Q912 408 926 405L972 397Q988 394 981 412';
    return cable('M973 429C1060 413 1097 499 959 517') +
      cable('M971 425C945 463 885 459 834 469L692 498Q655 501 629 546') +
      tube(622, 539, 635, 555, 10, 'Metal') + bolt(629, 546, 4) +
      tube(706, 507, 709, 518, 4, 'Gold') + tube(874, 472, 877, 482, 4, 'Gold') +
      path(bar, '#353531', 15) + path(bar, 'Steel', 13) +
      path('M914 419Q910 407 926 404L976 395', '#faecd1', 2) +
      tube(922, 434, 925, 442, 19, 'Metal') +
      shape('M972 412Q980 415 977 428Q977 434 954 444L931 452Q926 452 927 448Q971 430 969 419Z', 'Steel', 'stroke="#373637" stroke-width="1.25"') +
      bolt(973, 426, 4.3) +
      group('translate(951 417) rotate(-9)',
        '<rect x="-34" y="-10" width="63" height="20" rx="6" fill="url(#bikeLeather)" stroke="#3e261c" stroke-width="1.2"/>' +
        repeat(8, i => path(`M${-31 + i * 7} -8l6 16`, '#3a211b', .85, 'opacity=".65"')) +
        path('M-28 -6H18', '#ffc579', 1, 'opacity=".6"') +
        tube(-36, 0, -31, 0, 18, 'Metal') + tube(23, 0, 32, 0, 22, 'Metal')) +
      tube(983, 401, 993, 407, 7, 'Metal') +
      group('translate(993 395) rotate(7)',
        shape('M-14 2Q-13 -12 0 -12Q13 -12 14 2Z', 'Gold', 'stroke="#583e28" stroke-width="1"') +
        tube(-15, 2, 15, 2, 4, 'Metal') + disc(0, -12, 2.3, 'Metal') +
        path('M3 -10Q9 -8 10 -3', '#fff1b7', 2));
  }
  return {defs, far, frame, front: fork() + handlebar()};
};
