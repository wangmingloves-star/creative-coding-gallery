// Reclaimed timber, in the plane of the boardwalk. Build once and repeat along x.
globalThis.makeDeckTexture = function makeDeckTexture() {
  const deck = document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
  const w = deck.width = 2400, h = deck.height = 256;
  const ctx = deck.getContext('2d');
  const pixels = ctx.createImageData(w, h);
  let state = 901794;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }

  // Bilinear noise sampled at successively finer, more elongated scales.
  const table = Float32Array.from({ length: 65536 + 257 }, () => random() * 2 - 1);
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const a = x - i, b = y - j, k = (i & 255) + (j & 255) * 256;
    return (table[k] * (1 - a) + table[k + 1] * a) * (1 - b)
         + (table[k + 256] * (1 - a) + table[k + 257] * a) * b;
  }

  const boards = [];
  let start = 0;
  for (let n = 1; n <= 17; n++) {
    const end = n === 17 ? w : Math.round(w * n / 17 + random() * 10 - 5);
    const width = end - start;
    const base = 142 + (random() - .5) * 17;
    const warm = 20 + (random() - .5) * 10;
    const gap = 1.2 + random() * .8;
    const key = random() * 170, tilt = (random() - .5) * .1;
    const knot = random() < .62;
    const knotX = start + 16 + (width - 32) * random();
    const knotY = 16 + 224 * random(), radius = 3.5 + 7 * random();
    const ringWidth = .45 + random() * .7;
    const offset = random() * 200;
    boards.push({ start, end });
    for (let y = 0; y < h; y++) {
      const v = y + offset;
      const left = start + gap + noise(key, v / 31) * .8;
      const right = end - gap + noise(key + 2, v / 40) * .9;
      const dy = (y - knotY) * .61;
      const drift = tilt * y + noise(key, v / 97) * 3;
      for (let x = start; x < end; x++) {
        const grit = random() - .5;
        const cloud = noise(x / 14, v / 23);
        const weather = noise(x / 3, v / 5);
        let u = x + drift + noise(x / 33, v / 100) * 6
                + noise(x / 11, v / 42) + weather * .24;
        let core = 0, ring = 0;
        if (knot) {
          const dx = x - knotX + dy * tilt * 2 + .9 * cloud;
          const r2 = (dx * dx + dy * dy) / (radius * radius);
          // Bend neighbouring fibres around the harder, irregular knot.
          u -= dx * 1.7 / (r2 + 1);
          if (r2 < 10) {
            const r = Math.sqrt(r2) + .05 * weather + .09 * cloud;
            core = Math.max(0, Math.min(1, (1 - r) * 2));
            ring = (Math.sin(16 * r) * 13 - 10) * Math.max(0, 1 - .34 * r);
          }
        }
        const streak = noise(u / 13, v / 175);
        const fibre = noise(u / 2, v / 39);
        const pore = noise(u * .87, v / 8);
        const growth = Math.sin(u * ringWidth + 2 * streak + fibre * .54);
        const worn = noise(x / 66, v / 63) * .65 + cloud * .35;
        const grain = fibre * 13 + pore * 13 - Math.max(0, growth - .51) * 17;
        let light = base + 18 * streak + grain + 14 * worn + 9 * weather + 23 * grit
                    + ring - core * (52 + 21 * pore);
        const edge = Math.min(x - left, right - x) + .55 * weather + grit * .72;
        if (edge < 0) light = 32 + 14 * grit + cloud * 8;
        else if (edge < 3.5) {
          const bevel = (1 - edge / 3.5) ** 2;
          light += bevel * (x - left < right - x ? -64 : 56) - 9;
        }
        const tint = (warm - worn * 6 + streak * 2) * Math.min(1, light / 93);
        const p = (y * w + x) * 4;
        pixels.data[p] = light + tint;
        pixels.data[p + 1] = light;
        pixels.data[p + 2] = light - tint * .93;
        pixels.data[p + 3] = 255;
      }
    }
    start = end;
  }
  ctx.putImageData(pixels, 0, 0);

  function screw(x, y) {
    ctx.save();
    ctx.translate(x, y);
    const metal = ctx.createRadialGradient(1.2, -1, .1, 0, 0, 5.1);
    metal.addColorStop(0, '#ece0c9');
    metal.addColorStop(.55, '#8e8377');
    metal.addColorStop(.7, '#46392d');
    metal.addColorStop(.82, '#32261ebb');
    metal.addColorStop(1, '#45251300');
    ctx.fillStyle = metal;
    ctx.fillRect(-6, -6, 12, 12);
    ctx.strokeStyle = '#ffdfa9a8';
    ctx.beginPath();
    ctx.arc(0, 0, 4.6, .33, Math.PI * .88);
    ctx.stroke();
    ctx.rotate(random() * Math.PI);
    ctx.fillStyle = '#35291dec';
    ctx.fillRect(-1.9, -.61, 3.8, 1.22);
    ctx.fillRect(-.61, -1.9, 1.22, 3.8);
    ctx.restore();
  }

  for (const { start, end } of boards) {
    // Narrow drying checks: tapered splits and a sunlit lip.
    for (let i = 0; i < 16; i++) {
      const x = start + 11 + random() * (end - start - 22);
      const y = random() * 350 - 88, length = 10 + random() ** 2 * 117;
      const dx = random() * 7 - 3.5;
      const split = new Path2D();
      split.moveTo(x, y);
      for (let j = 1; j < 14; j++) {
        split.lineTo(x + j * dx / 14 + random() * .86, y + j * length / 14);
      }
      split.lineTo(x + dx, y + length);
      ctx.lineWidth = .42 + random() ** 3 * 1.7;
      ctx.globalAlpha = .13 + random() * .38;
      ctx.strokeStyle = '#3b2116';
      ctx.stroke(split);
      ctx.translate(-1, 0);
      ctx.strokeStyle = '#f4d8a95c';
      ctx.stroke(split);
      ctx.translate(1, 0);
    }
    ctx.globalAlpha = 1;
    for (const y of [28, h - 28]) {
      screw(start + 22 + random() * 5, y + random() * 4 - 2);
      screw(end - 22 - random() * 5, y + random() * 4 - 2);
    }
  }
  return deck;
};
