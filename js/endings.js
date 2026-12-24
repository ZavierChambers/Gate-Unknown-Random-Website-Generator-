/* Group endings for galaxies that didn't answer a nearby scan. Each event takes
   some of them and moves them about until none are left. Events only run on
   galaxies whose check really failed. */
window.Endings = (() => {
  const { add, sub, len, unit, dot } = Flight;
  const part = (t, from, long) => Math.max(0, Math.min(1, (t - from) / long));
  const smooth = (t) => t * t * (3 - 2 * t);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function turn(v, axis, angle) { // rotate v around axis
    const c = Math.cos(angle), s = Math.sin(angle), x = cross(axis, v), k = dot(axis, v) * (1 - c);
    return v.map((n, i) => n * c + x[i] * s + axis[i] * k);
  }
  const middle = (list) => list.reduce((m, s) => add(m, s.home, 1 / list.length), [0, 0, 0]);
  const HOT = [1, .62, .3], COLD = [.5, .75, 1], VIOLET = [.8, .5, 1];

  function create({ vanish, touch, eye, sound }) {
    const events = [];
    const big = (pos, size) => Math.max(size, len(sub(pos, eye())) * .11); // far events still need to be seen
    const gone = (s) => { if (!s.gone) vanish(s); };

    /* Every event: seconds it lasts, how many it needs, and what happens at time t. */
    const KINDS = {
      // Two circle each other, faster and closer, then go off together.
      duel: { need: 2, take: () => 2, time: 5.6, step(e, t, out) {
        const near = smooth(part(t, 0, 1.5)), fall = part(t, 1.3, 2.3), spin = 2 * near + 26 * fall * fall;
        if (t < 3.6) e.list.forEach((s) => {
          const arm = sub(s.home, e.mid), reach = Math.min(1, e.size * .75 / len(arm));
          s.pos = add(e.mid, turn(arm, e.axis, spin), (1 + (reach - 1) * near) * (1 - .9 * fall ** 2));
        });
        if (t > 2.2 && t < 3.7) out.push({ pos: e.mid, radius: e.size * .8, kind: 2, t: part(t, 2.2, 1.4), tint: HOT });
        if (e.once("bang", t > 3.6)) { e.list.forEach(gone); sound(1); }
        if (t > 3.6) out.push({ pos: e.mid, radius: e.size * 2.6, kind: 1, t: part(t, 3.6, 2), tint: HOT }, { pos: e.mid, radius: e.size * 1.7, kind: 1, t: part(t, 3.75, 1.8), tint: COLD });
      } },
      // A black hole opens among them and swallows some, or all.
      devour: { need: 2, take: (n) => (Math.random() < .5 ? n : 2 + Math.floor(Math.random() * (n - 1))), time: 7, step(e, t, out) {
        e.list.forEach((s, i) => {
          const k = part(t, .9 + i * .22, 2.7), pull = k * k * k;
          s.pos = add(e.mid, turn(sub(s.home, e.mid), e.axis, pull * 5.5), 1 - pull);
          s.grow = 1 - .92 * pull;
          if (k >= 1) gone(s);
        });
        if (e.once("open", t > .1)) sound(0);
        out.push({ pos: e.mid, radius: e.size * 1.9, kind: 0, t: part(t, 0, 6.9), tint: HOT });
      } },
      // Two fly straight into each other.
      crash: { need: 2, take: () => 2, time: 4.2, step(e, t, out) {
        const k = part(t, .2, 1.8) ** 3;
        if (t < 2) e.list.forEach((s) => { s.pos = add(e.mid, sub(s.home, e.mid), 1 - k); });
        if (e.once("hit", t > 2)) sound(1);
        if (t >= 2) e.list.forEach((s, i) => { s.end = i ? 4 : 1; s.die = part(t, 2, 1.8); if (s.die >= 1) gone(s); });
        if (t > 2) out.push({ pos: e.mid, radius: e.size * 2.1, kind: 1, t: part(t, 2, 2.1), tint: VIOLET });
      } },
      // One goes supernova, and its shock wave takes the rest as it reaches them.
      wave: { need: 3, take: (n) => 3 + Math.floor(Math.random() * (n - 2)), time: 6.5, step(e, t, out) {
        const [first, ...rest] = e.list, reach = Math.max(...rest.map((s) => len(sub(s.home, first.home))));
        out.push({ pos: first.home, radius: e.size * .9, kind: 2, t: part(t, 0, 1) * (1 - part(t, 1.1, .6)), tint: COLD });
        if (e.once("nova", t > 1)) { gone(first); sound(1); }
        if (t > 1) out.push({ pos: first.home, radius: Math.max(reach * 1.15, e.size * 2), kind: 1, t: part(t, 1, 3.2), tint: COLD });
        for (const s of rest) { s.die = part(t, 1.2 + 1.8 * len(sub(s.home, first.home)) / reach, 2); if (s.die >= 1) gone(s); }
      } },
      // A string of explosions, one setting off the next.
      chain: { need: 3, take: (n) => Math.min(n, 3 + Math.floor(Math.random() * 5)), time: 7, step(e, t, out) {
        e.list.forEach((s, i) => {
          const at = .3 + i * .55;
          if (t < at) return;
          if (e.once("pop" + i, true)) sound(1);
          const next = e.list[i + 1], spark = part(t, at, .55);
          if (next && spark < 1) out.push({ pos: add(s.home, sub(next.home, s.home), spark), radius: big(s.home, 2) * .35, kind: 2, t: 1, tint: HOT });
          s.end = 1;
          s.die = part(t, at, 1.3);
          out.push({ pos: s.home, radius: big(s.home, s.size * 2.4), kind: 1, t: part(t, at, 1.5), tint: i % 2 ? VIOLET : HOT });
          if (s.die >= 1) gone(s);
        });
      } },
      // One very bright explosion.
      nova: { need: 1, take: () => 1, time: 3.4, step(e, t, out) {
        const [s] = e.list;
        s.grow = 1 - .55 * smooth(part(t, 0, 1));
        out.push({ pos: s.home, radius: e.size * 1.3, kind: 2, t: part(t, 0, 1) * (1 - part(t, 1.2, .9)) * 1.6, tint: [1, .95, .85] });
        if (e.once("bang", t > 1)) { gone(s); sound(1); }
        if (t > 1) out.push({ pos: s.home, radius: e.size * 2.6, kind: 1, t: part(t, 1, 2.3), tint: s.colour });
      } },
      // It ends its own way: any of the seven single endings.
      alone: { need: 1, take: () => 1, time: 3.6, step(e, t) {
        const [s] = e.list;
        s.die = part(t, 0, 3.4);
        if (s.die >= 1) gone(s);
      } }
    };

    function begin(kind, list, wait) {
      const fired = new Set();
      for (const s of list) s.home = s.pos;
      const mid = middle(list), size = big(mid, Math.max(...list.map((s) => s.size)) * 1.6);
      const view = unit(sub(mid, eye()));
      events.push({ kind, list, mid, size, t: -wait, axis: unit([view[0] + .25, view[1] + .35, view[2]]),
        once(name, when) { if (!when || fired.has(name)) return false; fired.add(name); return true; } });
    }
    return {
      /* Share the failed galaxies out between random events. */
      group(stars) {
        const left = [...stars].sort(() => Math.random() - .5);
        let wait = 0, last = "";
        while (left.length) {
          const fits = Object.keys(KINDS).filter((k) => KINDS[k].need <= left.length && k !== last && !(left.length > 5 && KINDS[k].need === 1));
          const kind = fits[Math.floor(Math.random() * fits.length)] || "nova", lead = left.shift();
          left.sort((a, b) => len(sub(a.pos, lead.pos)) - len(sub(b.pos, lead.pos))); // neighbours go together
          begin(kind, [lead, ...left.splice(0, KINDS[kind].take(left.length + 1) - 1)], wait);
          wait += .5 + Math.random() * .7;
          last = kind;
        }
      },
      update(dt) {
        const out = [];
        for (const e of [...events]) {
          if ((e.t += dt) < 0) continue;
          KINDS[e.kind].step(e, e.t, out);
          if (e.t >= KINDS[e.kind].time) { e.list.forEach(gone); events.splice(events.indexOf(e), 1); }
          touch();
        }
        return out;
      }
    };
  }
  return { create };
})();
