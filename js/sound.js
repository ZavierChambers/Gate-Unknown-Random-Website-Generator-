/* Synthesised, no audio files, and silent until switched on. */
window.Sound = (() => {
  let ctx = null, out = null, on = false;
  function start() {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);
    const filter = ctx.createBiquadFilter(), slow = ctx.createOscillator(), depth = ctx.createGain();
    filter.frequency.value = 340;
    slow.frequency.value = .05;
    depth.gain.value = 170;
    slow.connect(depth).connect(filter.frequency);
    slow.start();
    filter.connect(out);
    for (const [pitch, level] of [[55, .12], [55.3, .12], [82.4, .07], [110.2, .05], [164.8, .025]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.value = pitch;
      g.gain.value = level;
      o.connect(g).connect(filter);
      o.start();
    }
  }
  function tone(from, to, time, level, delay = 0) {
    if (!on) return;
    const at = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + time);
    g.gain.setValueAtTime(.0001, at);
    g.gain.exponentialRampToValueAtTime(level, at + time * .15);
    g.gain.exponentialRampToValueAtTime(.0001, at + time);
    o.connect(g).connect(ctx.destination);
    o.start(at);
    o.stop(at + time);
  }
  function boom() {
    if (!on) return;
    const n = ctx.sampleRate * 2.6, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), at = ctx.currentTime;
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b;
    f.frequency.setValueAtTime(900, at);
    f.frequency.exponentialRampToValueAtTime(50, at + 2.4);
    g.gain.value = .7;
    s.connect(f).connect(g).connect(ctx.destination);
    s.start();
    tone(90, 28, 1.8, .35);
  }
  function rush() {
    if (!on) return;
    const n = ctx.sampleRate * 3.4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), at = ctx.currentTime;
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b;
    f.type = "bandpass";
    f.frequency.setValueAtTime(120, at);
    f.frequency.exponentialRampToValueAtTime(1500, at + 2);
    f.frequency.exponentialRampToValueAtTime(90, at + 3.4);
    g.gain.setValueAtTime(.0001, at);
    g.gain.exponentialRampToValueAtTime(.3, at + 1.6);
    g.gain.exponentialRampToValueAtTime(.0001, at + 3.4);
    s.connect(f).connect(g).connect(ctx.destination);
    s.start();
  }
  return {
    toggle() {
      on = !on;
      if (!ctx) start();
      ctx.resume();
      out.gain.setTargetAtTime(on ? .55 : 0, ctx.currentTime, .6);
      return on;
    },
    rush,
    boom,
    ending: (kind) => (kind === 0 ? tone(400, 24, 3.6, .2) : kind === 1 || kind === 5 ? boom() : kind === 3 ? tone(60, 900, 3.2, .1) : kind === 4 ? tone(110, 520, 3.4, .1) : kind === 6 ? tone(1800, 40, .9, .1, 1.6) : tone(130, 45, 3.4, .14)),
    scan: () => tone(420, 1250, .5, .05),
    found: () => { tone(660, 660, .9, .06); tone(990, 990, 1.2, .05, .13); },
    silent: () => tone(170, 85, .7, .08)
  };
})();
