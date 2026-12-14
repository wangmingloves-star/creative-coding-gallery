// "Window Seat" — an original 32-bar loop for the coastal drive.
// All patches and drums are synthesized locally on the first radio gesture.
(() => {
  'use strict';
  const step = 60 / 110 / 4;
  const tau = Math.PI * 2;
  const {sin, exp, pow} = Math;

  // Bass root followed by a close four-note voicing for the electric piano.
  const D = [38,61,64,66,69], Csm = [37,59,61,64,68], Bm = [35,57,61,62,66];
  const E = [40,56,61,62,66], A = [33,56,59,61,64], Fsm = [42,57,61,64,68];
  const G = [43,59,62,66,69], Em = [40,55,59,62,66], A7 = [33,55,59,61,66];
  const chorus = [D, Csm, Bm, E, A, Fsm, Bm, E];
  const chords = [...chorus, ...chorus, G, Fsm, Em, A7, D, Csm, Bm, E, ...chorus];
  // Sixteenth-note position, MIDI note, duration in sixteenths.
  const hook = [
    [[2,76,1],[4,78,3],[8,73,2],[11,69,1],[12,71,3]],
    [[0,73,5],[6,71,2],[9,68,1],[10,69,1],[12,71,2]],
    [[0,69,3],[4,66,2],[6,73,3],[10,71,4]],
    [[2,68,5],[9,66,2],[11,68,1],[12,71,1],[14,73,2]],
    [[0,76,5],[6,73,2],[8,71,1],[10,73,2],[12,69,3]],
    [[0,68,2],[2,69,2],[4,73,5],[10,76,2],[12,73,2]],
    [[0,71,5],[6,66,2],[8,69,5]],
    [[0,68,5],[8,64,4]]
  ];
  const reply = [
    hook[0], [[0,73,4],[5,71,1],[6,73,2],[8,76,4],[13,73,1]],
    [[0,71,5],[6,69,2],[8,66,3],[12,64,2]],
    [[2,68,3],[6,71,5]], hook[4],
    [[0,73,4],[6,76,2],[8,78,3],[12,76,2],[14,73,2]],
    [[0,71,4],[6,69,2],[8,66,4],[13,69,2]],
    [[0,68,4],[6,66,1],[7,68,1],[8,69,6]]
  ];
  const bridge = [
    [[0,71,3],[4,74,2],[6,78,5],[12,74,2]],
    [[0,73,3],[4,69,2],[6,76,6]],
    [[0,71,3],[4,74,2],[6,78,3],[10,79,2],[12,78,2]],
    [[0,76,4],[6,73,4],[12,71,2]],
    [[0,69,4],[6,73,2],[10,66,3]],
    [[0,68,4],[6,71,2],[10,64,3]],
    [[0,66,3],[4,69,2],[6,73,2],[8,71,4]],
    [[0,68,6],[10,71,2],[12,73,2],[14,76,2]]
  ];
  const lead = [...hook, ...reply, ...bridge, ...hook.slice(0,4), ...reply.slice(4)];

  let ac, master, bass, keys, bell, solo, kick, snare, hat, wind, engine;
  let enabled = false, paused = false, playing = false, speed = 0;
  let tick = 0, next = 0, timer, sleepTimer;

  function createPatches() {
    const rate = 24000;
    let seed = 19;
    function noise() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    }
    function sample(length, hz, fn) {
      const b = ac.createBuffer(1, Math.ceil(rate * length), rate);
      const data = b.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / rate;
        data[i] = fn(t, tau * t * hz) * Math.min(1, (data.length - i) / 200);
      }
      return b;
    }
    // A single filtered dotted-eighth echo leaves air between the phrases.
    const delay = ac.createDelay(1), filter = ac.createBiquadFilter(), wet = ac.createGain();
    delay.delayTime.value = 3 * step;
    filter.frequency.value = 2300;
    wet.gain.value = .21;
    delay.connect(filter).connect(wet).connect(master);
    function patch(buffer, base, pan = 0, echo = false) {
      const bus = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
      if (bus.pan) bus.pan.value = pan;
      bus.connect(master);
      if (echo) bus.connect(delay);
      return (at, gain, note = base, length) => {
        const src = ac.createBufferSource(), env = ac.createGain();
        src.buffer = buffer;
        src.playbackRate.value = pow(2, (note - base) / 12);
        src.connect(env).connect(bus);
        env.gain.value = gain;
        src.start(at);
        if (length) {
          const end = at + length * step;
          env.gain.setValueAtTime(gain, end - .025);
          env.gain.linearRampToValueAtTime(0, end + .04);
          src.stop(end + .05);
        }
      };
    }
    bass = patch(sample(1.5, 65.4064, (t, a) =>
      Math.min(1, t * 150) * exp(-2.1 * t) *
      (.72 * sin(a + .9 * exp(-25 * t) * sin(2 * a)) + .24 * sin(2 * a) + .11 * sin(3 * a))), 36);
    keys = patch(sample(2, 329.628, (t, a) =>
      Math.min(1, t * 180) * exp(-2.4 * t) *
      (.75 * sin(a + 1.35 * exp(-9 * t) * sin(2 * a)) + .23 * sin(a * 1.004))), 64, -.26);
    bell = patch(sample(2.3, 523.251, (t, a) =>
      Math.min(1, t * 180) * exp(-4.5 * t) *
      (.78 * sin(a + .6 * exp(-22 * t) * sin(3 * a)) + .18 * sin(2 * a))), 72, .32, true);
    solo = patch(sample(2.3, 440, (t, a) => {
      const v = a + .25 * sin(tau * 5 * t) * Math.min(1, t * 3) + .6 * exp(-34 * t);
      return Math.min(1, t * 80) * exp(-1.4 * t) *
        (.73 * sin(v) + .15 * sin(v * 2) + .12 * sin(v * 3) + .08 * sin(v * 5));
    }), 69, .08, true);
    kick = patch(sample(.38, 53, (t, a) =>
      sin(a + 12 * (1 - exp(-44 * t))) * exp(-13 * t) + .1 * noise() * exp(-220 * t)), 36);
    let tap = 0;
    snare = patch(sample(.32, 178, (t, a) => {
      tap += .78 * (noise() - tap);
      return .52 * sin(a + 2.8 * (1 - exp(-47 * t))) * exp(-31 * t) + tap * exp(-16 * t);
    }), 38, -.08);
    hat = patch(sample(.2, 0, t => {
      const n = noise(), v = (n - tap) * .6;
      tap = n;
      return v * exp(-37 * t);
    }), 42, .21);

    function loop(buffer) {
      const src = ac.createBufferSource(), gain = ac.createGain();
      src.buffer = buffer;
      src.loop = true;
      gain.gain.value = 0;
      src.connect(gain).connect(master);
      src.start();
      return {rate: src.playbackRate, gain: gain.gain};
    }
    engine = loop(sample(2, 62, (t, a) =>
      .53 * sin(a) + .22 * sin(2 * a) + .15 * sin(3 * a) + .09 * sin(.5 * a) +
      .12 * noise() * (1 + sin(a))));
    let air = 0;
    wind = loop(sample(3, 0, () => (air += .28 * (noise() - air))));
  }

  function roadSound() {
    const v = Math.min(260, Math.max(0, speed));
    const gear = [48, 85, 123, 164, 210].filter(s => v > s).length;
    const now = ac.currentTime;
    engine.rate.setTargetAtTime(.63 + .015 * v - .49 * gear, now, .16);
    engine.gain.setTargetAtTime(.014 + .00013 * v, now, .12);
    wind.gain.setTargetAtTime(.00027 * v, now, .22);
  }

  function playStep(at, bar, n) {
    const [root, ...notes] = chords[bar];
    const bridgeBar = bar >= 16 && bar < 24;
    const fill = bar % 8 === 7;
    const rest = fill && n >= 12;
    if (n === 0 || (!rest && (n === 6 || (n === 10 && !bridgeBar)))) kick(at, .32);
    if (n === 4 || n === 12) snare(at, .155);
    if (n % 2 === 0 && !rest) hat(at, n % 4 ? .062 : .034);
    if (fill && (n === 14 || n === 15)) snare(at, n === 14 ? .052 : .08, 40);
    if (!rest) {
      if (n === 0) bass(at, .23, root, 3.2);
      if (n === 3 && !bridgeBar) bass(at, .12, root + 12, 1.35);
      if (n === 6) bass(at, .17, root + 7, 1.75);
      if (n === 8) bass(at, .2, root, 2.8);
      if (n === 11 && bar % 2 === 0) bass(at, .13, root + 12, 1.5);
      if (n === 14) bass(at, .16, chords[(bar + 1) % 32][0] - 1, 1.6);
      if (n === 0 || n === 6 || n === (bar % 2 ? 10 : 12)) {
        notes.forEach((note, i) => keys(at + i * .008, n === 0 ? .067 : .048, note, n === 0 ? 4 : 1.6));
      }
      if (!bridgeBar && (n === 3 || n === 10 || (bar % 2 && n === 14))) {
        bell(at, .054, notes[n === 3 ? 2 : 1] + 12, 1.6);
      }
    }
    for (const [pos, note, length] of lead[bar]) {
      if (pos === n) (bridgeBar ? bell : solo)(at, bridgeBar ? .16 : .117, note, length);
    }
  }

  // Schedule against the audio clock, independent of the graphics frame rate.
  function schedule() {
    const now = ac.currentTime;
    if (next < now) next = now + .018;
    while (next < now + .36) {
      playStep(next + (tick % 2) * .012, tick >> 4, tick % 16);
      tick = (tick + 1) % 512;
      next += step;
    }
  }

  function sync() {
    const on = enabled && !paused && !document.hidden;
    if (on === playing) return;
    playing = on;
    clearTimeout(sleepTimer);
    clearInterval(timer);
    const gain = master.gain, now = ac.currentTime;
    // End each fade at true silence before suspending the audio clock.
    const level = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(level, now);
    gain.linearRampToValueAtTime(on ? .85 : 0, now + .035);
    if (on) {
      ac.resume();
      roadSound();
      schedule();
      timer = setInterval(schedule, 100);
    } else {
      sleepTimer = setTimeout(() => ac.suspend(), 120);
    }
  }
  document.addEventListener('visibilitychange', sync);
  window.radio = {
    toggle() {
      if (!ac) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        ac = new Audio();
        master = ac.createGain();
        master.gain.value = 0;
        master.connect(ac.destination);
        createPatches();
      }
      enabled = !enabled;
      sync();
      return enabled;
    },
    update(kmh, frozen) {
      if (Math.abs(kmh - speed) > .25) {
        speed = kmh;
        if (playing) roadSound();
      }
      if (paused !== !!frozen) {
        paused = !!frozen;
        sync();
      }
    }
  };
})();
