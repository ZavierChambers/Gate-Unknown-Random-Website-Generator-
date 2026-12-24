/* The map. Space is an endless grid of cells, built around the camera and
   dropped behind it. Every star is an address from the domain generator.
   Clusters belong to one group of endings, so where you fly decides what
   kind of address you find. No drawing happens here. */
(function (root) {
  const CELL = 40, REACH = 5, CLUSTER = 600, FAR = CELL * REACH;
  const STATE = { unscanned: 0, scanning: 1, answered: 2, silent: 3, visited: 4 };
  const LOOKS = { // star tint, then two nebula colours
    "Worldwide": [[.42, .66, 1], [.05, .16, .52], [.30, .10, .55]],
    "Europe": [[.70, .55, 1], [.24, .08, .58], [.03, .28, .55]],
    "Americas": [[.35, .92, .88], [.02, .34, .42], [.12, .12, .55]],
    "Asia and Pacific": [[1, .52, .82], [.50, .06, .42], [.12, .10, .56]],
    "Africa and Middle East": [[1, .66, .42], [.52, .17, .10], [.28, .06, .42]],
    "Unusual endings": [[.55, 1, .70], [.03, .38, .30], [.20, .08, .50]],
    "Cities and regions": [[1, .56, .60], [.48, .08, .24], [.05, .20, .52]]
  };

  function hash(x, y, z, seed) {
    let h = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function random(a) { // mulberry32
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* The look of a galaxy, fixed by its seed: shape, tilt, colours, and how it
     would end. The formulas for shapes and patterns are in galaxies.js. */
  const SHAPES = 23, PATTERNS = 8, EXTRAS = 8;
  function form(r) {
    const shape = r() < .4 ? [0, 0, 0, 1, 2, 2, 3, 4, 5][Math.floor(r() * 9)] : 6 + Math.floor(r() * (SHAPES - 6));
    return { shape, arms: 1 + Math.floor(r() * 6), wind: (r() < .5 ? -1 : 1) * (.9 + r() * 2.7), k: r(),
      core: shape < 4 ? .55 + r() * .4 : .1 + r() * .5, // how bright the middle is
      pattern: r() < .4 ? 0 : 1 + Math.floor(r() * (PATTERNS - 1)),
      extra: r() < .45 ? 0 : 1 + Math.floor(r() * (EXTRAS - 1)) }; // 1 jets, 2 outer ring, 3 companions, 4 twin cores, 5 dark band, 6 flare, 7 bubble
  }
  function anyColour(r) { // the whole colour wheel, from neon to nearly white
    const hue = r() * 6, strong = r() < .12 ? r() * .3 : .5 + r() * .5, light = .78 + r() * .22;
    return [5, 3, 1].map((n) => { const k = (n + hue) % 6; return light * (1 - strong * Math.max(0, Math.min(1, k, 4 - k))); });
  }
  /* How the colours are spread: 0 one colour, 1 centre to edge, 2 side to side,
     3 around, 4 arm by arm, 5 patches, 6 the whole rainbow. */
  const mixed = (a, b) => { const m = a.map((v, i) => (v + b[i]) / 2), top = Math.max(...m); return m.map((v) => v / top * .95); };
  function paint(r) {
    const a = anyColour(r), pick = r();
    if (pick < .2) return { colours: [a, a, a], style: 0 };
    if (pick > .9) return { colours: [a, anyColour(r), anyColour(r)], style: 6 };
    const last = anyColour(r);
    return { colours: [a, pick < .5 ? mixed(a, last) : anyColour(r), last], style: 1 + Math.floor(r() * 5) };
  }
  function galaxy(seed) {
    const r = random((seed * 2 ** 31) | 0), a = r() * 6.283, y = r() * 1.7 - .85, h = Math.sqrt(1 - y * y);
    const n = [h * Math.cos(a), y, h * Math.sin(a)];
    const side = Math.abs(n[1]) > .8 ? [1, 0, 0] : [0, 1, 0];
    let t = [side[1] * n[2] - side[2] * n[1], side[2] * n[0] - side[0] * n[2], side[0] * n[1] - side[1] * n[0]];
    const l = Math.hypot(...t);
    t = t.map((v) => v / l);
    const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
    return { ...form(r), end: Math.floor(r() * 7), normal: n, tangent: t, bitangent: b, turn: r() * .98,
      ...paint(r), get colour() { return this.colours[0]; } };
  }

  function create({ Domains, seed = (Math.random() * 2 ** 31) | 0 }) {
    const regions = [...new Set(Domains.TLDS.map((t) => t.region))];
    const regionOf = new Map(Domains.TLDS.map((t) => [t.tld, t.region]));
    const clusters = new Map(), cells = new Map(), byDomain = new Map();
    let endings = Domains.TLDS, pools = {}, stars = [], loaded = new Set(), queue = [], centre = "", version = 0;

    function setEndings(list) {
      endings = list;
      pools = {};
      for (const r of regions) {
        const own = list.filter((t) => t.region === r);
        pools[r] = own.length ? own : list;
      }
      for (const [key, cell] of cells) { // keep what has been looked at
        cell.stars = cell.stars.filter((s) => s.state !== STATE.unscanned || s.kept || byRemove(s));
        cell.stale = true;
        if (!cell.stars.length) cells.delete(key);
      }
      centre = "";
    }
    const byRemove = (s) => { byDomain.delete(s.domain); return false; };

    function cluster(x, y, z) {
      const key = x + "," + y + "," + z;
      if (clusters.has(key)) return clusters.get(key);
      const r = random(hash(x, y, z, seed)), home = !x && !y && !z;
      const c = !home && r() > .6 ? null : {
        key, region: home ? "Worldwide" : regions[Math.floor(r() * regions.length)],
        pos: [(x + .2 + r() * .6) * CLUSTER, (y + .2 + r() * .6) * CLUSTER, (z + .2 + r() * .6) * CLUSTER],
        puffs: Array.from({ length: 5 }, () => [(r() - .5) * 260, (r() - .5) * 160, (r() - .5) * 260, 110 + r() * 150, r()])
      };
      clusters.set(key, c);
      return c;
    }
    function clustersNear(pos, ring = 1) {
      const [x, y, z] = pos.map((v) => Math.floor(v / CLUSTER)), found = [];
      for (let i = -ring; i <= ring; i++) for (let j = -ring; j <= ring; j++) for (let k = -ring; k <= ring; k++) {
        const c = cluster(x + i, y + j, z + k);
        if (c) found.push({ cluster: c, dist: Math.hypot(c.pos[0] - pos[0], c.pos[1] - pos[1], c.pos[2] - pos[2]) });
      }
      return found.sort((a, b) => a.dist - b.dist);
    }

    function addStar(cell, trip, pos, size, tint) {
      const region = regionOf.get(trip.tld) || "Worldwide";
      const star = { ...trip, region, pos, size, seed: tint, state: STATE.unscanned, kept: false, alive: null, die: 0, cell, ...galaxy(tint) };
      cell.stars.push(star);
      byDomain.set(star.domain, star);
      return star;
    }
    function build(key) {
      const old = cells.get(key);
      if (old && !old.stale) return old;
      const [x, y, z] = key.split(",").map(Number), r = random(hash(x, y, z, seed + 7));
      const mid = [(x + .5) * CELL, (y + .5) * CELL, (z + .5) * CELL];
      const near = clustersNear(mid)[0], region = near ? near.cluster.region : "Worldwide";
      const count = 4 + Math.floor((near ? Math.exp(-((near.dist / 190) ** 2)) : 0) * 22 * (.6 + r() * .8));
      const cell = { key, stars: old ? old.stars : [], stale: false };
      if (endings.length) for (let i = 0; i < count; i++) {
        const trip = Domains.make(pools[region]);
        if (byDomain.has(trip.domain)) continue; // one star per address
        addStar(cell, trip, [(x + r()) * CELL, (y + r()) * CELL, (z + r()) * CELL], 1 + r() ** 3 * 2.6 + (r() < .05 ? 3 : 0), r());
      }
      cells.set(key, cell);
      return cell;
    }

    /* Load what is near, a few cells per frame, nearest first. */
    function update(focus, budget = 8) {
      const at = focus.map((v) => Math.floor(v / CELL)), key = at.join();
      if (key !== centre) {
        centre = key;
        const want = [];
        for (let i = -REACH; i <= REACH; i++) for (let j = -REACH; j <= REACH; j++) for (let k = -REACH; k <= REACH; k++) {
          const d = i * i + j * j + k * k;
          if (d <= REACH * REACH) want.push([d, `${at[0] + i},${at[1] + j},${at[2] + k}`]);
        }
        want.sort((a, b) => a[0] - b[0]);
        const keys = new Set(want.map((w) => w[1]));
        loaded = new Set([...loaded].filter((k) => keys.has(k) && cells.has(k) && !cells.get(k).stale));
        queue = want.map((w) => w[1]).filter((k) => !loaded.has(k));
        for (const [k, cell] of cells) { // forget far cells nobody looked at
          if (cells.size < 2500) break;
          if (keys.has(k) || cell.stars.some((s) => s.kept || s.state)) continue;
          cell.stars.forEach(byRemove);
          cells.delete(k);
        }
        collect();
      }
      if (!queue.length) return;
      for (const k of queue.splice(0, budget)) { build(k); loaded.add(k); }
      collect();
    }
    function collect() {
      stars = [];
      for (const k of loaded) { const c = cells.get(k); if (c) stars.push(...c.stars); }
      version++;
    }

    /* Give a known address a star of its own, in a cluster that suits it. */
    // fresh: a new galaxy somewhere else, even if this address already has one.
    function place(trip, from, fresh = false) {
      const known = byDomain.get(trip.domain);
      if (known && !fresh) { known.kept = true; return known; }
      const region = regionOf.get(trip.tld) || "Worldwide";
      let spot = null;
      for (let tries = 0; tries < 60; tries++) {
        const far = 1500 + Math.random() * 2500, a = Math.random() * 6.283, y = (Math.random() - .5) * .8;
        const at = [from[0] + Math.cos(a) * far, from[1] + y * far, from[2] + Math.sin(a) * far];
        const c = clustersNear(at).find((n) => n.cluster.region === region);
        if (c) { spot = c.cluster.pos; break; }
        spot ??= at;
      }
      const pos = spot.map((v) => v + (Math.random() - .5) * 110);
      const cell = build(pos.map((v) => Math.floor(v / CELL)).join());
      const star = addStar(cell, trip, pos, 2.6 + Math.random() * 2, Math.random());
      star.kept = true;
      if (loaded.has(cell.key)) collect();
      return star;
    }

    function remove(star) {
      star.cell.stars = star.cell.stars.filter((s) => s !== star);
      if (byDomain.get(star.domain) === star) byDomain.delete(star.domain); // it may have a newer galaxy by now
      collect();
    }

    setEndings(endings);
    return {
      update, place, remove, find: (domain) => byDomain.get(domain), setEndings, clustersNear, touch: () => { version++; },
      get stars() { return stars; }, get version() { return version; }, get loading() { return queue.length; }
    };
  }
  root.Cosmos = { create, random, anyColour, STATE, LOOKS, FAR, CELL };
})(typeof window === "undefined" ? globalThis : window);
