/* "Creating space". A small pretend universe, drawn on its own thread so it keeps
   moving while the real one is built. The bar follows the real work. */
window.Loading = (() => {
  const box = document.getElementById("loading"), bar = box.querySelector("i"), LEAST = 2600, began = performance.now();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Runs inside the worker, so it can't use anything from outside.
  function little(canvas, w, h, scale) {
    const c = canvas.getContext("2d"), TAU = Math.PI * 2, dots = [], COUNT = 2600, homes = [];
    canvas.width = w * scale;
    canvas.height = h * scale;
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = .16 + .36 * Math.sqrt(i / 13); homes.push({ x: Math.cos(a) * r * 1.25, y: Math.sin(a) * r * .85, size: .035 + (i * 7 % 5) * .013, tilt: .35 + (i * 3 % 7) / 11, lean: i * 1.3, hue: i * 137 % 360, spin: i % 2 ? 1 : -1 }); }
    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * TAU, r = Math.sqrt(Math.random());
      dots.push({ a, r, home: Math.random() < .8 ? homes[i % homes.length] : null, arm: Math.sqrt(Math.random()), side: i % 2, loose: (Math.random() - .5) * .7, late: Math.random() * .25, light: .35 + Math.random() * .65 });
    }
    const colours = homes.map((g) => `hsl(${g.hue} 90% 68%)`), smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    let goal = 0, now = 0, last = 0;
    const draw = (time) => {
      const t = time / 1000, dt = Math.min(.05, t - last || 0), unit = Math.max(w, h) * scale, cx = w * scale / 2, cy = h * scale / 2;
      last = t;
      now += (goal - now) * (1 - Math.exp(-dt * 2.5));
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "rgba(2,3,10,.32)"; // leaves short trails
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = "lighter";
      const birth = smooth(now * 3.2), flash = Math.max(0, 1 - now * 2.6), glow = unit * (.03 + .24 * birth);
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, glow);
      g.addColorStop(0, `rgba(255,240,220,${.5 * flash})`);
      g.addColorStop(.25, `rgba(150,110,255,${.25 * flash})`);
      g.addColorStop(1, "rgba(40,60,200,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, canvas.width, canvas.height);
      for (const d of dots) {
        const out = .012 + (.62 * birth) * d.r, turn = d.a + t * .12 + (1 - birth) * 5;
        let x = Math.cos(turn) * out, y = Math.sin(turn) * out * .75;
        if (d.home) { // gather into a little spiral
          const m = d.home, k = smooth((now - .3 - d.late) * 2.2), b = 2.6 * Math.log(d.arm + .08) + d.side * Math.PI + d.loose + t * .7 * m.spin, u = Math.cos(b) * d.arm * m.size, v = Math.sin(b) * d.arm * m.size * m.tilt;
          x += (m.x + u * Math.cos(m.lean) - v * Math.sin(m.lean) - x) * k;
          y += (m.y + u * Math.sin(m.lean) + v * Math.cos(m.lean) - y) * k;
          c.fillStyle = colours[homes.indexOf(m)];
        } else c.fillStyle = "#cfe0ff";
        const s = scale * (1 + d.light * 1.1);
        c.globalAlpha = d.light * .8;
        c.fillRect(cx + x * unit, cy + y * unit, s, s);
      }
      c.globalAlpha = 1;
    };
    let on = true;
    const next = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
    next(function loop(time) { if (!on) return; draw(time); next(loop); });
    return { set goal(v) { goal = v; }, stop() { on = false; } };
  }

  let tell = () => {}, stop = () => {}, shown = 0, real = 0;
  if (!calm) {
    const canvas = box.querySelector("canvas"), size = [innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 1.5)];
    try {
      const url = URL.createObjectURL(new Blob([`let sim;const little=${little};onmessage=(e)=>{if(e.data.canvas)sim=little(e.data.canvas,...e.data.size);else sim.goal=e.data.goal;}`], { type: "text/javascript" }));
      const worker = new Worker(url), off = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: off, size }, [off]);
      tell = (goal) => worker.postMessage({ goal });
      stop = () => { worker.terminate(); URL.revokeObjectURL(url); };
    } catch { // no worker drawing here: same picture, this thread
      try { const sim = little(canvas, ...size); tell = (goal) => { sim.goal = goal; }; stop = () => sim.stop(); } catch { /* the bar is enough */ }
    }
  }
  function show() {
    const p = Math.min(real, calm ? 1 : (performance.now() - began) / LEAST);
    if (p <= shown) return;
    shown = p;
    bar.style.transform = `scaleX(${p})`;
    box.setAttribute("aria-valuenow", Math.round(p * 100));
    tell(p);
  }
  const timer = setInterval(show, 60);
  return {
    progress(p) { real = Math.max(real, Math.min(1, p)); show(); },
    // Finish the bar, then melt into the real view.
    async done() {
      real = 1;
      while (shown < 1) await new Promise((r) => setTimeout(r, 40));
      clearInterval(timer);
      await new Promise((r) => setTimeout(r, calm ? 0 : 350));
      document.body.classList.remove("loading");
      setTimeout(() => { stop(); box.remove(); }, 1800);
    }
  };
})();
