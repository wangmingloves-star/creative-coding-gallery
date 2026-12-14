// “A bell above the bay” — 32 bars in F, three turns of the 24 s flight.
// The audio clock owns the beat, even on displays with a low refresh rate.
function createBreezeSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return { setActive() {}, bell() {}, flap() {} };
  const ac = new Audio();
  const out = ac.createGain(), mix = ac.createGain();
  out.gain.value = 0;
  mix.connect(out);
  out.connect(ac.destination);

  let seed = 7411;
  const noise = () => (seed = Math.imul(seed, 1664525) + 1013904223 | 0) / 2147483648;
  const { sin, cos, exp, PI, max, min } = Math;
  const sr = 32000, tau = 2 * PI, hz = n => 440 * 2 ** ((n - 69) / 12);
  function buffer(seconds, channels = 1) {
    return ac.createBuffer(channels, Math.round(sr * seconds), sr);
  }

  // Build one sample per instrument from freely decaying modes. Reuse it
  // at different rates so that higher strings naturally ring for less time.
  function timbre(f, seconds, attack, modes, grain = 0) {
    const b = buffer(seconds), a = b.getChannelData(0);
    for (const [ratio, level, decay] of modes) {
      const w = tau * f * ratio / sr, r = exp(-1 / (sr * decay));
      const u = r * cos(w), v = r * sin(w);
      let x = level, y = 0;
      for (let i = 0; i < a.length; i++) {
        a[i] += y;
        const next = u * x - v * y;
        y = v * x + u * y;
        x = next;
      }
    }
    let pick = 0;
    for (let i = 0; i < a.length; i++) {
      pick += .32 * (noise() - pick);
      const t = i / sr;
      a[i] = (a[i] + pick * grain * max(0, 1 - 38 * t)) *
        min(1, t / attack, (a.length - i) / (sr * .028));
    }
    return b;
  }
  const nylon = timbre(hz(60), 1.35, .003, [
    [1,.72,.39],[1.004,.22,.24],[2,.49,.21],[3.001,.27,.16],
    [4.003,.12,.12],[5.01,.06,.081],[7.02,.052,.051],[9.03,.03,.026]
  ], .19);
  const bass = timbre(hz(41), 1.45, .009, [
    [1,.89,.49],[2,.48,.34],[3,.23,.22],[4,.075,.09],[6,.034,.06]
  ], .1);
  const vibes = timbre(hz(74), 2.5, .005, [
    [1,.76,.54],[1.0025,.24,.35],[2,.078,.22],[4.01,.135,.099],
    [4.04,.035,.13],[9.85,.04,.045]
  ], .1);
  const ding = timbre(1070, 1.88, .0017, [
    [1,.56,.36],[1.004,.32,.32],[1.568,.28,.25],[2.68,.23,.14],
    [2.704,.12,.24],[3.66,.06,.1],[5.21,.055,.03]
  ], .32);
  const rim = timbre(490,.115,.001,[[1,.78,.018],[1.73,.59,.011],[3.81,.28,.009]],.8);

  // Two bands of filtered noise for the wash and the trailing foam.
  // Each swell starts and ends at silence. The second layer drifts past
  // the first at a different rate, spreading the breakers across the bay.
  function air(seconds, kind) {
    const b = buffer(seconds), a = b.getChannelData(0);
    let low = 0, mid = 0, high = 0;
    for (let i = 0; i < a.length; i++) {
      const n = noise(), t = i / a.length;
      low += .012 * (n - low);
      mid += .069 * (n - mid);
      high += .42 * (n - high);
      if (kind === 'surf') {
        const swell = sin(PI * t) ** 2;
        const foam = sin(PI * min(1, t * 1.55)) ** 2;
        a[i] = (mid - low) * swell + .19 * (high - mid) * foam;
      } else if (kind === 'wing') {
        a[i] = ((mid - low) * .95 + (high - mid) * .048) *
          sin(PI * t) ** 2 * (1.18 - .62 * t + .085 * sin(44 * t));
      } else {
        a[i] = (n - high) * min(1, 9 * t) * (1 - t) ** 3;
      }
    }
    return b;
  }
  const surf = air(6.7, 'surf'), wing = air(.38, 'wing'), sand = air(.103, 'shaker');
  // Convolvers require an impulse recorded at the exact output sample rate.
  const reverb = ac.createConvolver(), rate = ac.sampleRate;
  const ir = ac.createBuffer(2, Math.round(rate * 1.18), rate);
  for (let k = 0; k < 2; k++) {
    const a = ir.getChannelData(k);
    let x = 0;
    for (let i = Math.round(.0195 * rate); i < a.length; i++) {
      x += .44 * (noise() - x);
      a[i] = x * exp(-6.2 * i / rate);
    }
  }
  reverb.buffer = ir;
  reverb.connect(mix);
  function channel(position, wet) {
    const pan = ac.createStereoPanner(), send = ac.createGain();
    pan.pan.value = position;
    pan.connect(mix);
    send.gain.value = wet;
    pan.connect(send);
    send.connect(reverb);
    return pan;
  }
  const strings = channel(-.31,.24), lead = channel(.15,.38), rhythm = channel(.37,.13);
  const fx = channel(.06,.22), shoreL = channel(-.82,0), shoreR = channel(.82,0);
  function play(b, bus, at, gain, speed = 1, gate = 0, offset = 0) {
    const source = ac.createBufferSource(), v = ac.createGain();
    source.buffer = b;
    source.playbackRate.value = speed;
    v.gain.value = gain;
    if (gate) {
      v.gain.setValueAtTime(gain, at + gate);
      v.gain.exponentialRampToValueAtTime(.00001, at + gate + .105);
    }
    source.connect(v);
    v.connect(bus);
    source.loop = b === surf;
    source.start(at, offset);
    if (gate) source.stop(at + gate + .11);
  }
  play(surf, shoreL, ac.currentTime, .105, 1);
  play(surf, shoreR, ac.currentTime, .113, .806, 3.1);

  // Bass pitch and four guitar strings, with the ninth or sixth on top.
  const F = [41,52,57,60,67], F6 = [41,53,57,62,67], Gm = [43,53,58,62,69];
  const C7 = [36,52,58,62,69], Am = [45,55,60,64,69], D7 = [38,54,60,64,69];
  const Dm = [38,53,60,64,69], Cm = [36,51,58,62,67], F7 = [41,51,57,62,67];
  const Bb = [34,50,57,60,65], Bbm = [34,49,55,58,65], Eb = [39,55,61,65,70];
  // Melody written as [eighth-note position, MIDI pitch, ...].
  const first = [
    [F,null, 0,69, 1.5,72, 3,74, 5,72, 6,69],
    [Gm,C7, 0,67, 2,65, 3,67, 5,70],
    [Am,null, 0,69, 1.5,72, 3,76, 5,74, 6,72],
    [D7,null, 0,69, 4,66, 6,69]
  ];
  const answer = [
    [Gm,null, 0,70, 1.5,74, 3,77, 6,76],
    [C7,null, 0,74, 2,70, 3,67, 5.5,64, 7,67]
  ];
  const song = [
    ...first, ...answer,
    [F6,Dm, 0,65, 4,69, 6,72], [Gm,C7, 0,70, 3,67, 6,64],
    ...first,
    [Gm,null, 0,70, 2,69, 3,67, 5,74, 7,72],
    [C7,null, 0,70, 3,67, 5,64, 6,67],
    [F,null, 0,65], [Cm,F7, 3,67, 5,69, 6,72, 7,75],
    [Bb,null, 0,74, 3,72, 5,70], [Bbm,Eb, 0,73, 3,72, 5,70],
    [Am,null, 0,69, 2,67, 3,64, 5,60, 7,64], [D7,null, 0,66, 4,69],
    [Gm,null, 0,67, 3,70, 5,74], [C7,null, 0,76, 3,74, 5,70, 7,67],
    [Am,D7, 0,69, 2,72, 3,76, 5,74, 6,72], [Gm,C7, 0,70, 3,69, 5,67],
    ...first, ...answer,
    [F6,null, 0,65, 2,69, 3,72, 5,74], [Gm,C7, 0,70, 3,67]
  ];
  const eighth = 72 / (song.length * 8);
  function bar(i, time) {
    const [a,b,...notes] = song[i], sparse = i >= 14 && i < 20;
    const hit = n => time + eighth * n + (n % 2 ? .012 : 0) + noise() * .005;
    const rate = n => 2 ** (n / 12);
    for (let j = 0; j < notes.length; j += 2) {
      const n = notes[j], pitch = notes[j + 1];
      const d = min(3.9, (notes[j + 2] ?? 8) - n) * eighth;
      const at = hit(n);
      play(vibes,lead,at,.141 + noise() * .011,rate(pitch-74),d);
      if (!sparse && (n === 0 || i >= 24))
        play(nylon,strings,at + .014,.052,rate(pitch-60),d);
    }
    for (const n of [0,4]) {
      const root = n ? (b ? b[0] : a[0] + (a[0] > 40 ? -5 : 7)) : a[0];
      play(bass,mix,hit(n),n ? .121 : .147,rate(root-41),sparse ? .9 : .68);
    }
    const pattern = sparse ? [0,3,5] : i % 2 ? [0,2,5,7] : [0,3,4.5,6];
    for (const n of pattern) {
      const chord = n >= 4 && b ? b : a;
      const at = hit(n), down = n % 2 === 0;
      for (let j = 1; j <= 4; j++) {
        play(nylon,strings,at + (down ? j : 5-j) * .007,
          (.053 + noise() * .006) * (down ? 1 : .78),rate(chord[j]-60),
          sparse ? .56 : down ? .303 : .173);
      }
    }
    if (sparse) return;
    for (let n = 0; n < 8; n++) {
      play(sand,rhythm,hit(n),n % 2 ? .041 : .023,.84 + noise() * .105);
    }
    for (const n of (i % 2 ? [2,5] : [3,6])) {
      play(rim,rhythm,hit(n),.031,.8 + noise() * .03);
    }
  }

  let active = false, timer, sleep, step = 0, next = 0, lastBell = -1;
  function schedule() {
    const now = ac.currentTime;
    if (next <= now) next = now + .04;
    while (next < now + 1.2) {
      bar(step, next);
      step = (step + 1) % song.length;
      next += eighth * 8;
    }
  }
  function setActive(value) {
    value = !!value;
    if (value === active) return;
    active = value;
    clearTimeout(sleep);
    clearInterval(timer);
    const now = ac.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setTargetAtTime(active ? .9 : 0, now, active ? .017 : .005);
    if (active) {
      ac.resume().catch(e => { console.error(e); setActive(false); });
      schedule();
      timer = setInterval(schedule, 175);
    } else {
      sleep = setTimeout(() => { if (!active) ac.suspend().catch(console.error); }, 60);
    }
  }
  function bell() {
    const now = ac.currentTime;
    if (!active || now - lastBell < .31) return;
    lastBell = now;
    play(ding,fx,now,.185);
    play(ding,fx,now + .123,.139,1.036);
  }
  function flap(strength = .5) {
    if (!active) return;
    play(wing,fx,ac.currentTime,.05 + .14 * max(0,min(1,strength)),.96 + noise() * .09);
  }
  return { setActive, bell, flap };
}
