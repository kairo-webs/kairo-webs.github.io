// Sound: a temple bell, and either the song from config.js or a soft built-in tanpura and flute piece in Raag Durga.
export function createMusic(songUrl) {
  let ctx, out, timer, audio, on = false, wasOn = false;

  function wake() {
    if (ctx) { ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const n = ctx.sampleRate * 3, ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
    const rev = ctx.createConvolver(), wet = ctx.createGain(); rev.buffer = ir; wet.gain.value = .5;
    out = ctx.createGain(); out.connect(ctx.destination); out.connect(rev).connect(wet).connect(ctx.destination);
  }
  function tone(to, f, t, len, gain, attack, type = 'sine') {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(to); o.start(t); o.stop(t + len + .05); return o;
  }
  // partials of a cast bell: hum, prime, minor third, fifth, octave and the bright strike
  function bell(power = 1, pitch = 1) {
    wake(); const t = ctx.currentTime + .02, f = 415 * pitch;
    [[.5, .16, 7], [1, .2, 5.5], [1.004, .12, 5], [1.19, .1, 4], [1.5, .07, 3], [2, .12, 3.2], [2.74, .06, 1.8], [3.76, .04, 1.1], [5.4, .03, .5]]
      .forEach(([m, g, len]) => tone(out, f * m, t, len, g * .55 * power, .003));
  }

  const SA = 146.83, SCALE = [0, 2, 5, 7, 9, 12, 14, 17], DRONE = [.75, 1, 1, .5];
  const LINES = [[0, 1, 2, 3, null, 2, 1, null], [2, 3, 4, 5, null, null, 4, 3], [5, 4, 3, 2, null, 3, 2, 1], [3, 4, 3, 2, 1, null, 0, null], [5, 6, 7, 6, 5, null, 4, null], [2, null, 1, null, 0, null, null, null]];
  function flute(f, t, len) {
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.055, t + .12); g.gain.setValueAtTime(.05, t + len * .6); g.gain.linearRampToValueAtTime(0, t + len);
    const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .007, t + len * .7); v.connect(vg); v.start(t); v.stop(t + len);
    [[1, 1, 'sine'], [2, .22, 'sine'], [1, .16, 'triangle']].forEach(([m, a, type]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f * m * .985, t); o.frequency.linearRampToValueAtTime(f * m, t + .1); og.gain.value = a; vg.connect(o.frequency); o.connect(og).connect(lp); o.start(t); o.stop(t + len); });
    lp.connect(g).connect(bus);
  }
  let bus;
  function play() {
    bus = ctx.createGain(); bus.gain.value = 0; bus.connect(out);
    const step = .52; let t = ctx.currentTime + .2, i = 0, line = 0;
    timer = setInterval(() => {
      if (!on) return; if (t < ctx.currentTime) t = ctx.currentTime + .1;
      while (t < ctx.currentTime + 1.4) {
        const d = SA * DRONE[i % 4]; tone(bus, d, t, 3.8, .05, .01, 'triangle'); tone(bus, d * 2.002, t, 3, .018, .01); tone(bus, d * 3.003, t, 2.2, .010, .01);
        if (i > 7) { if (i % 8 === 0) line = (line + 1 + Math.floor(Math.random() * (LINES.length - 1))) % LINES.length; const n = LINES[line][i % 8]; if (n !== null) flute(SA * 2 * Math.pow(2, SCALE[n] / 12), t, step * (LINES[line][(i + 1) % 8] === null ? 2.1 : 1.15)); }
        if (i % 32 === 16) tone(bus, 1174.7, t, 3, .02, .003);
        t += step; i++;
      }
    }, 300);
  }
  function set(v) {
    on = v;
    if (songUrl) { if (!audio) { audio = new Audio(songUrl); audio.loop = true; audio.volume = .7; } v ? audio.play().catch(() => {}) : audio.pause(); return; }
    if (v) { wake(); if (!timer) play(); }
    if (bus) { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, v ? 1.4 : .15); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { wasOn = on; if (on) set(false); } else if (wasOn) set(true); });
  return { set, bell, get on() { return on; } };
}
