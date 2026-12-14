// Roadside sprites. Paint the silhouettes once, then swap indexed palettes at dusk.
(() => {
  'use strict';
  const colors = {
    day: [
      '', '09394b', '015453', '007862', '079953', '42bd38', '89d836', 'c6ed44', 'efff84',
      '3a233a', '713844', 'ac5339', 'dd7d39', 'f6b755', 'ffe599',
      'a81d50', 'f43b69', 'ff7c8a', 'fff1a2', 'ee422e', 'ff8634', 'ffd750',
    ],
    sunset: [
      '', '241743', '32204b', '413558', '585353', '908040', 'c89f39', 'f5bd40', 'ffe98b',
      '2b143b', '512042', '8d3542', 'd65a37', 'fb9742', 'ffd683',
      '78234e', 'd13057', 'ff715f', 'ffda83', 'd63837', 'ff672c', 'ffbd40',
    ],
    night: [
      '', '090d2b', '0b183b', '0d2551', '0a3864', '055175', '0b7084', '219c9f', '55c8ba',
      '0c0d29', '191736', '292648', '383357', '464d76', '6581a5',
      '36194a', '682d66', 'b44377', 'f4a88d', '79264b', 'b25357', 'e48160',
    ],
  };
  for (const theme in colors) {
    colors[theme] = colors[theme].map(c => parseInt(c, 16));
  }
  const plans = new Map();
  const sprites = new Map();
  const {sin, cos, PI, round, max, min, floor} = Math;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // Pixel scan conversion avoids antialiasing at diagonal edges.
  function paint(type, variant) {
    let state = (variant + 79) * 35297;
    function rng() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    const random = n => floor(rng() * n);
    const w = 246, h = 210, foot = 146;
    const data = new Uint8Array(w * h);
    function span(y, left, right, color) {
      const k = y * w;
      data.fill(color, k + round(left), k + round(right) + 1);
    }
    function poly(color, points) {
      let y1 = h, y2 = 0;
      for (const [, y] of points) {
        y1 = min(y1, round(y));
        y2 = max(y2, round(y));
      }
      const xs = [];
      for (let y = y1; y <= y2; y++) {
        xs.length = 0;
        let p = points[points.length - 1];
        for (const q of points) {
          if ((p[1] > y) !== (q[1] > y)) {
            xs.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]));
          }
          p = q;
        }
        xs.sort((a, b) => a - b);
        for (let i = 0; i < xs.length; i += 2) span(y, xs[i], xs[i + 1], color);
      }
    }
    function stamp(x, y, pattern, inks) {
      const first = round(x) + round(y) * w;
      pattern.forEach((line, j) => {
        for (let i = 0; i < line.length; i++) {
          if (line[i] !== ' ') data[first + j * w + i] = inks[+line[i]];
        }
      });
    }

    function palm() {
      const [lean, bow, length, spread] = [
        [36, 12, 124, 1.0], [15, 12, 141, 0.93], [52, 6, 112, 1.02],
        [30, -5, 130, 0.91], [20, 5, 109, 0.99], [47, 13, 128, 1.03],
      ][variant];
      const cx = foot - lean, cy = h - length;
      const tilt = [.05, -.09, -.15, .16, -.06, .08][variant];
      const axis = t => foot - t * lean + bow * sin(PI * t);
      const radius = t => 3.2 + 2.1 * (1 - t) + 2.8 * Math.exp(-t * 14);

      // Each growth ring has a darker lower lip and one broken strip of sunlight.
      for (let bottom = 0; bottom < length;) {
        const size = 6 + random(4) - floor(bottom / 31);
        const notch = 1 + random(3);
        for (let j = 0; j < size; j++) {
          const i = bottom + j;
          const t = i / length, r = radius(t), x = axis(t), y = h - 1 - i;
          const a = round(x - r - (j <= 1 ? .7 : 0));
          const b = round(x + r + (j === 0 ? .45 : 0));
          for (let k = a; k <= b; k++) {
            const s = (k - a) / (b - a);
            const bend = floor(sin(PI * s) * 1.5);
            let ink = s < .25 ? 13 : s < .52 ? 12 : s < .74 ? 11 : 10;
            if (k === b || k === a) ink = 9;
            else if (j === 1 - bend) ink = 10;
            else if (j === 2 - bend && s < .5) ink = 14;
            else if (j > 2 && j < size - 1 && k === a + notch) ink++;
            else if (j >= size - 1 && s > .5) ink--;
            data[y * w + k] = max(9, ink - (t > .83 ? 2 : t > .68 ? 1 : 0));
          }
        }
        bottom += size;
      }

      // A frond is a curved rachis with overlapping, split leaflets on each side.
      // Each row below describes a separate frond, back to front.
      function frond(reach, drop, rise, width, shade, strands) {
        const dir = Math.sign(reach);
        const dx = Math.abs(reach) * spread * (.90 + rng() * .16);
        drop += random(10) - 5 + tilt * reach;
        rise += random(5) - 2;
        const bulge = drop > 24 ? dx * .18 : dx * .035;
        function at(t, n, f = 0) {
          const wave = sin(PI * t);
          const x = dx * t + bulge * wave;
          const y = drop * t - rise * 4 * t * (1 - t);
          const vx = dx + PI * bulge * cos(PI * t), vy = drop - rise * 4 * (1 - 2 * t);
          const scale = width * (.24 + .76 * Math.pow(max(0, wave), .72)) / Math.hypot(vx, vy);
          return [cx + dir * (x + (vx * f - vy * n) * scale), cy + y + (vy * f + vx * n) * scale];
        }
        const upper = [], lower = [], mid = [], light = [];
        for (let j = 0; j <= 20; j++) {
          const t = j / 20, taper = j === 20 ? 0 : 1;
          upper.push(at(t, -.27 * taper));
          lower.push(at(t, .34 * taper));
          mid.push(at(t, 0));
          light.push(at(t, -.14 * taper));
        }
        poly(shade, upper.concat(lower.reverse()));
        const divisions = Array.from({length: strands + 1}, (_, i) =>
          i === 0 || i === strands ? i / strands : (i + rng() * .44 - .22) / strands);
        for (let i = strands - 1; i >= 0; i--) {
          const t = divisions[i];
          const u = divisions[i + 1];
          const r = (.74 + rng() * .39) * (i === strands - 1 ? .48 : 1);
          const tip = at(u, 1.04 * r, .67);
          const start = at(t, 0);
          const end = at(u, -.06);
          const edge = at(t, .50 * r, .15);
          const split = at(u, .26, .1);
          const shoulder = at(u, .68 * r, .53);
          poly(shade, [start, edge, tip, shoulder, split, end]);
          poly(shade + 1, [start, mix(edge, start, .36), mix(tip, start, .12), split, end]);
          if (i % 3 !== 0) poly(shade + 2, [start, mix(tip, start, .33 + rng() * .37), end]);
          if (rng() < .75) {
            const wing = at(u, -.41, .21);
            poly(shade + 1, [start, at(t, -.24), wing, end]);
          }
        }
        poly(shade + 2, upper.concat(mid.slice().reverse()));
        poly(shade + 3, light.slice(3, 17).concat(mid.slice(3, 17).reverse()));
      }
      frond( 57, 35, 18, 13, 1, 10);
      frond(-33, 45, 15, 12, 1, 9);
      frond( 14, 42, 11, 10, 1, 8);
      if (variant % 3 === 2) frond(-18, -29, 13, 8, 4, 6);
      if (variant % 3 === 1) frond(22, -33, 12, 8, 3, 6);
      frond(-29,-26, 17, 10, 3, 7);
      frond( 33,-26, 17, 10, 4, 7);
      frond( 65, -6, 23, 14, 2, 10);
      frond(-66, -5, 25, 14, 3, 10);
      frond(-77, 27, 24, 14, 2, 12);
      frond( 78, 20, 24, 14, 3, 12);
      for (const [dx, dy] of [[2, 5], [-5, 6], [-2, 1]]) {
        stamp(cx + dx, cy + dy, [
          '  000  ', ' 04430 ', '0433320', '0333220', '0322210', ' 02110 ', '  000  ',
        ], [9, 9, 10, 11, 13]);
      }
      frond( 39, 41, 19, 13, 2, 10);
      frond(-53, 26, 21, 14, 3, 10);
      frond( 29, 13, 20, 13, 4, 8);
      frond(-15, 20, 17, 9, 3, 7);
    }

    function shrub() {
      const sprig = [
        '      1 111    ', '   11222111211 ', '  1233222221111', '112222121111110',
        '122211111111000', ' 1111211111000 ', '  1100111000   ', '     0000      ',
      ];
      // Large scalloped masses, with individually lit leaf clusters on their rims.
      function tuft(x, y, r, ink) {
        const dome = [[x - r, h], [x - r, y + 5]];
        for (let j = 0; j < 6; j++) {
          const a = PI * j / 5;
          dome.push([x - cos(a) * r, y - sin(a) * r * .65]);
        }
        dome.push([x + r, h]);
        poly(1, dome);
        for (let layer = 0; layer < 3; layer++) {
          const k = ink + layer - 2;
          for (let i = -2; i <= 2; i++) {
            const dx = i * (r - 4) / 2;
            const dy = Math.abs(i) * 2 + random(3) + (2 - layer) * 5;
            stamp(x + dx - 7, y - r * .64 + dy - 2, sprig, [k, k + 1, k + 2, k + 3]);
          }
        }
      }
      tuft(foot + random(14) - 7, h - 31, 19, 4);
      tuft(foot + 23, h - 21 - random(6), 16, 3);
      tuft(foot - 23, h - 21 - random(6), 16, 4);
      tuft(foot + 35, h - 11, 12, 3);
      tuft(foot - 35, h - 10, 12, 3);
      tuft(foot + 3, h - 17, 17, 3);
      for (let i = 0; i < 12; i++) {
        stamp(foot - 44 + random(73), h - 9 - random(6), sprig, [1, 2, 3, 4]);
      }
      if (variant % 3 !== 2) {
        const inks = variant % 3 === 0 ? [15, 16, 17, 18] : [19, 20, 21, 18];
        for (let i = 0; i < 14; i++) {
          const dx = random(77) - 40;
          const dy = 8 + random(19 - floor(Math.abs(dx) * .32));
          stamp(foot + dx, h - dy, i % 3 ?
            [' 2 2 ', '21112', ' 131 ', '01010', ' 0 0 '] :
            [' 22  2 ', '2112112', ' 11111 ', '2113112', ' 01310 ', ' 01110 ', '  000  '], inks);
        }
      }
    }
    function agave() {
      function leaf(dx, dy, width, shade) {
        const x = foot, y = h, m = Math.sign(dx);
        const p = [x + dx, y - dy];
        const base = [x - m, y];
        const ridge = [x + dx * .45, y - dy * .69];
        const a = [ridge[0] - m * width, ridge[1] - width * .43];
        const b = [ridge[0] + m * width, ridge[1] + width * .75];
        poly(shade, [base, a, p, b, [x + m * width, y]]);
        poly(shade + 1, [base, ridge, p, b, [x + m * width * .56, y]]);
        poly(shade + 3, [mix(base, a, .32), a, p, ridge]);
        poly(shade + 4, [mix(base, a, .66), a, p]);
      }
      for (let i = 0; i < 4; i++) {
        for (const d of [-1, 1]) {
          leaf(d * (5 + i * 9 + random(8)), 49 - i * 9 - random(9), 5 + random(3), i % 2 ? 1 : 2);
        }
      }
      leaf(-2 - random(9), 34, 6, 3);
      leaf(16 + random(12), 22, 6, 2);
      leaf(-24 - random(10), 10, 5, 2);
      leaf(20 + random(10), 7, 4, 3);
    }
    if (type === 'palm') palm();
    else if (type === 'shrub') shrub();
    else agave();
    const top = floor(data.findIndex(Boolean) / w);
    let left = w, right = 0;
    for (let k = top * w; k < data.length; k++) {
      if (data[k]) {
        left = min(left, k % w);
        right = max(right, k % w);
      }
    }
    const width = right + 1 - left, height = h - top;
    const pixels = new Uint8Array(width * height);
    for (let i = 0; i < height; i++) {
      const start = (i + top) * w + left;
      pixels.set(data.subarray(start, start + width), width * i);
    }
    return {width, height, pixels, offset: foot - left};
  }

  function sprite(type, variant, theme, flip) {
    const key = type + variant;
    if (!plans.has(key)) plans.set(key, paint(type, variant));
    const {width, height, pixels, offset} = plans.get(key);
    const image = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
    image.width = width;
    image.height = height;
    const context = image.getContext('2d');
    const buffer = context.createImageData(width, height);
    const inks = colors[theme];
    for (let i = 0; i < pixels.length; i++) {
      if (!pixels[i]) continue;
      const j = 4 * (flip ? i + width - 1 - 2 * (i % width) : i);
      const ink = inks[pixels[i]];
      buffer.data[j] = ink >> 16;
      buffer.data[j + 1] = (ink >> 8) & 255;
      buffer.data[j + 2] = ink & 255;
      buffer.data[j + 3] = 255;
    }
    context.putImageData(buffer, 0, 0);
    return {image, offset: flip ? width - 1 - offset : offset};
  }

  window.drawPlant = function(ctx, type, x, y, height, seed = 0, theme = 'day', flip = false) {
    const size = round(height);
    if (size < 1) return;
    const variant = (seed >>> 0) % 6;
    const key = type + variant + theme + (flip ? '-' : '+');
    if (!sprites.has(key)) sprites.set(key, sprite(type, variant, theme, flip));
    const {image, offset} = sprites.get(key);
    const s = size / image.height;
    const smoothing = ctx.imageSmoothingEnabled;
    if (smoothing) ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, round(x - offset * s), round(y) - size, max(1, round(image.width * s)), size);
    if (smoothing) ctx.imageSmoothingEnabled = true;
  };
})();
