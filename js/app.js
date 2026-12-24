/* Joins the parts: domain generator -> cosmos -> renderer, visitor -> flight,
   and galaxy -> verify. Each galaxy is one address, and only a real check that
   gets no answer can destroy it. */
(async () => {
  const $ = (id) => document.getElementById(id), canvas = $("space");
  const { STATE, LOOKS, FAR } = Cosmos, { add, sub, dot, len, unit } = Flight;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let gfx = null;
  try { gfx = await Renderer.create(canvas, (p) => Loading.progress(p * .7)); } catch (e) { console.error(e); }
  if (!gfx) { $("broken").hidden = false; $("title").hidden = true; Loading.done(); return; }

  /* ---- universe, ship, scouts ---- */
  const cosmos = Cosmos.create({ Domains });
  const home = cosmos.clustersNear([200, 200, 200])[0].cluster.pos;
  const ship = Flight.create(add(home, [30, 12, 110]), calm);
  ship.yaw = -.25;
  let endings = Domains.TLDS, focus = null, hover = null, pendingJump = false, started = false;
  const allowed = (trip) => endings.some((t) => t.tld === trip.tld);
  const scouts = Verify.createScouts({ make: () => (endings.length ? Domains.make(endings) : null), allowed, onChange: scoutsChanged });
  const log = Panels.discoveries({
    travel: (d) => jumpTo(d),
    opened: (d) => { const s = cosmos.place(d, ship.pos); s.state = STATE.visited; s.alive = true; cosmos.touch(); log.add(s, true); if (s === focus) describe(); }
  });
  Panels.filter({ TLDS: Domains.TLDS, change(list, first) { endings = list; if (!first || list.length !== Domains.TLDS.length) cosmos.setEndings(list); if (started) scouts.refilter(); } });

  let noteTimer;
  function note(text, stay = 5000) {
    $("note").textContent = text;
    $("note").classList.add("on");
    clearTimeout(noteTimer);
    if (stay) noteTimer = setTimeout(() => $("note").classList.remove("on"), stay);
  }

  /* ---- scanning ---- */
  async function scan(star, urgent = true, held = false) { // held: a group event will deal with it
    if (star.state === STATE.scanning) return star.alive;
    if (!navigator.onLine) { note("You're offline, so nothing can be scanned."); return null; }
    const visited = star.state === STATE.visited;
    star.state = STATE.scanning;
    star.kept = true;
    cosmos.touch();
    if (star === focus) { describe(); Sound.scan(); }
    const [alive] = await Promise.all([Verify.check(star.domain, { urgent }), star === focus && !calm ? new Promise((r) => setTimeout(r, 1100)) : null]);
    star.alive = alive;
    star.state = alive ? (visited || log.wasOpened(star.domain) ? STATE.visited : STATE.answered) : STATE.silent;
    cosmos.touch();
    if (alive) log.add(star, false);
    if (star === focus) { describe(); Sound[alive ? "found" : "silent"](); }
    if (!alive && !(held && star !== focus)) doom(star);
    return alive;
  }

  let pulse = -1, sweeping = false;
  async function sweep() {
    if (sweeping || ship.route) return;
    const { forward } = ship.axes();
    const found = cosmos.stars.filter((s) => s.state === STATE.unscanned)
      .map((s) => { const d = sub(s.pos, ship.pos), l = len(d); return { s, l, front: dot(d, forward) / l }; })
      .filter((x) => x.l < 150 && x.front > .72).sort((a, b) => a.l - b.l).slice(0, Verify.LIMIT);
    if (!found.length) return note("No unscanned galaxies ahead. Look around or fly further.");
    if (!navigator.onLine) return note("You're offline, so nothing can be scanned.");
    sweeping = true;
    pulse = 0;
    Sound.scan();
    note(`Scanning ${found.length} galaxies…`, 0);
    const results = await Promise.all(found.map(async ({ s, l }) => { await new Promise((r) => setTimeout(r, calm ? 0 : l * 11)); return scan(s, true, !calm); }));
    if (!calm) events.group(found.map((x) => x.s).filter((s) => s.state === STATE.silent && s !== focus && !s.gone && !dying.has(s)));
    const alive = results.filter(Boolean).length;
    note(alive ? `${alive} of ${found.length} answered. Look for the green ${alive === 1 ? "ring" : "rings"}. The rest are collapsing.` : `None of those ${found.length} answered, so they're collapsing. Most addresses don't exist.`, 7000);
    if (alive) Sound.found();
    sweeping = false;
  }

  /* ---- travelling ---- */
  const hashOf = (text) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  function visit(star, warp = false) {
    if (ship.route) return;
    if (focus && focus !== star) abandon(focus);
    $("world").hidden = true;
    focus = star;
    hover = null;
    star.kept = true;
    if (warp) { // drop out of hyperspace just outside, then dive
      document.body.classList.add("warping");
      Sound.rush();
      ship.fly({ to: star.pos, stop: star.size * 7, warp, done() { document.body.classList.remove("warping"); dive(star); } });
    } else dive(star);
  }
  /* Each galaxy holds one sun and one planet, tiny next to it. */
  function dive(star) {
    const seed = hashOf(star.domain), k = star.size * .015, spin = seed * 6.283;
    const sun = add(add(add(star.pos, star.tangent, Math.cos(spin) * star.size * .42), star.bitangent, Math.sin(spin) * star.size * .42), star.normal, star.size * .012);
    const away = unit(sub(ship.pos, star.pos)), flat = unit([away[2], 0, -away[0]]); // to the right as you arrive
    const centre = add(add(add(sun, flat, 4.9 * k), away, -.2 * k), [0, -1.1 * k, 0]);
    star.world = { k, sun, pos: centre, radius: (1.25 + seed * .55) * k, seed, light: unit(sub(sun, centre)), ...Planets.make(seed), fate: Math.floor(Math.random() * 7), reveal: star.alive ? 1 : 0, show: 0, boom: 0 };
    star.world.ring ||= 9; // 9: moons only. 0 clears both once it starts dying
    gfx.prepare(star.world);
    fillSwarm(star);
    ship.fly({ to: centre, orbit: 6.4 * k, done() { if (star.state === STATE.silent) star.doomed = 0; describe(); } });
  }
  function leave() {
    if (!focus || ship.route) return;
    const star = focus;
    $("world").hidden = true;
    ship.pull({ centre: star.pos, dist: star.size * 5, time: 2.4, done() { abandon(star); if (focus === star) focus = null; } });
  }
  ship.onLeave = leave;

  /* ---- endings: a planet blows up, then its galaxy goes ---- */
  const dying = new Set(); // galaxies ending somewhere out in the field
  const FAREWELL = ["fell into a black hole", "blew apart", "crumbled away", "burned out in two great jets", "spun itself to pieces", "popped, star by star", "switched off"];
  const events = Endings.create({ vanish: (s) => vanish(s), touch: () => cosmos.touch(), eye: () => ship.pos, sound: (kind) => Sound.ending(kind) });
  function doom(star) {
    if (star !== focus || calm) dying.add(star);
    else if (!ship.route) star.doomed = 0; // still arriving? then it starts on arrival
  }
  // Leaving in the middle of it: the rest happens behind you.
  function abandon(star) { if (star.state === STATE.silent && !star.gone) { star.doomed = undefined; star.hidden = false; dying.add(star); } }
  function vanish(star) {
    star.gone = true;
    dying.delete(star);
    cosmos.remove(star);
    if (star !== focus) return;
    $("world").hidden = true;
    focus = null;
    note(`${star.domain} ${FAREWELL[star.end]}. Nothing answered there.`, 6000);
  }
  function fieldEndings(dt) {
    for (const star of dying) {
      if (star === focus && ship.route) continue;
      star.die += dt / (calm ? .4 : 3.2);
      if (star.die < 1) { cosmos.touch(); continue; }
      if (star === focus) { ship.pull({ centre: star.pos, dist: star.size * 5 }); }
      vanish(star);
    }
  }
  /* Planet endings: 0 explodes, 1 implodes, 2 splits in half, 3 freezes and shatters,
     4 burns away, 5 falls into a black hole, 6 is hit by a meteor. */
  const METEOR = 1.1;
  function planetEnding(w, t, base, blasts) {
    const f = w.fate, k = w.k, after = part(t, BURST, 3.4), bang = t > BURST && after < 1;
    const flash = (radius, tint, pos = w.pos) => blasts.push({ pos, radius: w.radius * radius, kind: 1, t: after, tint });
    const glow = (pos, radius, t, tint) => blasts.push({ pos, radius, kind: 2, t, tint });
    const out = { planets: [], debris: null };
    const show = (more) => out.planets.push({ ...base, hit: w.hit, ...more });
    const rubble = (hot, at = after) => { out.debris = { pos: w.pos, radius: w.radius, t: at, hot }; };
    const FIRE = [1, .42, .1], ICE = [.35, .7, 1];
    if (f === 2) {
      const gap = part(t, 1.2, 4) ** .8 * 2.6;
      if (t < 1.2) show({}); else for (const side of [1, -1]) show({ ring: 0, pos: add(w.pos, w.away, side * gap * w.radius), cut: w.away.map((v) => v * side) });
      if (t > 1.1) glow(w.pos, w.radius * 3.2, part(t, 1.1, .3) * (1 - part(t, 2, 2)) * 1.1, FIRE);
    } else if (f === 4) {
      if (w.boom < 1) show({ ring: t > 1.6 ? 0 : w.ring });
      if (t > 1.2 && t < 4.4) rubble([1, .3, .05], part(t, 1.2, 3.2));
    } else if (f === 5) {
      const fall = part(t, .8, 2) ** 2, arm = sub(w.pos, w.hole), a = fall * 4, { right, up } = ship.axes(), x = dot(arm, right), y = dot(arm, up);
      const spun = add(add(w.hole, right, (x * Math.cos(a) - y * Math.sin(a)) * (1 - fall)), up, (x * Math.sin(a) + y * Math.cos(a)) * (1 - fall));
      if (fall < 1) show({ ring: 0, boom: 0, pos: spun, radius: w.radius * Math.max(.01, 1 - fall) });
      if (t < 4) blasts.push({ pos: w.hole, radius: 4.6 * k, kind: 0, t: part(t, .1, 3.8), tint: FIRE });
    } else {
      if (t < BURST) show({ ring: f === 1 && t > 1 ? 0 : w.ring, radius: w.radius * (f === 1 ? 1 - .97 * w.boom ** 3 : 1) });
      if (f === 1 && t < BURST) glow(w.pos, w.radius * 3, w.boom ** 2, [.7, .5, 1]);
      if (f === 6 && t < METEOR + .25) {
        const at = (n) => add(w.pos, w.hit, w.radius + 15 * k * (1 - Math.min(1, n / METEOR)));
        for (let i = 0; i < 9; i++) if (t - i * .035 > 0) glow(at(t - i * .035), k * (1.5 - i * .13), 1.1 - i * .11, i ? FIRE : [1, .9, .7]);
      }
      if (bang) {
        if (f === 1) { flash(11, [.65, .5, 1]); flash(5, [.9, .9, 1]); } else flash(f === 3 ? 5 : 7, f === 3 ? [.3, .6, 1] : [1, .5, .2]);
        if (f !== 1) rubble(f === 3 ? ICE : FIRE);
      }
    }
    return out;
  }
  const BURST = 2.1, PULL = 3, FALL = 5.4, LENGTH = 3.8;
  const part = (t, from, long) => Math.max(0, Math.min(1, (t - from) / long));
  function closeEnding(star, dt) {
    const before = star.doomed, t = star.doomed += dt, passed = (at) => before < at && t >= at;
    const w = star.world;
    w.boom = w.fate === 2 ? part(t, .4, .9) * .8 : w.fate === 4 ? part(t, .5, 2.6) : w.fate === 6 ? part(t, METEOR, BURST - METEOR) : part(t, .7, BURST - .7);
    if (!w.away) { // directions for this ending, fixed as it starts
      const a = ship.axes();
      w.away = unit(add(add(a.right, a.up, .55), a.forward, -.45));                         // the halves part along this
      w.hit = unit(add(add(a.forward.map((v) => v * -.75), a.right, -.45), a.up, .6));        // the meteor comes from here
      w.hole = add(add(w.pos, a.up, 2.3 * w.k), a.right, -2.4 * w.k);
    }
    if (passed(w.fate === 6 ? METEOR : w.fate === 2 ? 1.2 : w.fate === 4 ? .6 : BURST)) { if (w.fate === 5) Sound.ending(0); else Sound.boom(); Phone.buzz([60, 40, 120]); }
    if (passed(PULL)) {
      const { forward } = ship.axes(), side = dot(forward, star.normal) >= 0 ? .8 : -.8; // look down on the disc, not along it
      ship.pull({ centre: star.pos, dist: star.size * 3.1, view: add(forward.map((v) => v * .7), star.normal, side), time: 2.6 });
      $("world").hidden = true;
    }
    if (passed(FALL)) {
      Sound.ending(star.end);
      star.hidden = true; // the close-up stars take over from the far view
      cosmos.touch();
    }
    star.die = part(t, FALL, LENGTH);
    if (t > FALL + LENGTH) vanish(star);
  }

  /* The galaxy as separate stars, laid out along the same arms the far view draws. */
  const SWARM = 15000, swarm = new Float32Array(SWARM * 8);
  function colourAt({ colours: [a, b, c], style, turn }, x, y) { // the same spread of colour the far view draws
    const spin = turn * 6.283, r = Math.hypot(x, y), at = Math.atan2(y, x) + spin;
    if (style === 6) return [0, .33, .67].map((v) => .5 + .5 * Math.cos(6.283 * (r * .8 + v) + at));
    const t = Math.max(0, Math.min(1, [0, r * 1.35 - .08, .5 + .8 * (x * Math.cos(spin) + y * Math.sin(spin)), .5 + .5 * Math.cos(at),
      .5 + .5 * Math.cos(at - 2.3 * Math.log(r + .06)), .5 + .6 * Math.sin(x * 7 + spin) * Math.cos(y * 7 - spin * 2)][style]));
    return a.map((v, i) => (t < .5 ? v + (b[i] - v) * t * 2 : b[i] + (c[i] - b[i]) * (t * 2 - 1)));
  }
  function fillSwarm(star) {
    for (let i = 0; i < SWARM; i++) {
      const cloud = i < 420, [x, y, h] = Galaxies.place(star);
      const mid = Math.exp(-Math.hypot(x, y) * 6) * Math.min(1, star.core * 1.4), white = Math.random() * .5, l = (cloud ? .10 : .2 + Math.random() ** 4 * 1.1) * (1 - mid * .72);
      const c = colourAt(star, x, y), warm = [1, .84, .62].map((v, j) => v * .5 + c[j] * .5);
      swarm.set([x, y, h, cloud ? .10 + Math.random() * .16 : .0016 + Math.random() ** 6 * .006, ...c.map((v, j) => ((v + (1 - v) * (cloud ? 0 : white)) * (1 - mid) + warm[j] * mid) * l), Math.random()], i * 8);
    }
    gfx.layers.swarm.set(swarm);
  }

  function jumpTo(trip) {
    if (ship.route) return;
    const star = cosmos.place(trip, ship.pos);
    if (log.wasOpened(star.domain) && star.state === STATE.unscanned) { star.state = STATE.visited; star.alive = true; }
    visit(star, true);
    return star;
  }
  // A random jump only goes to a site that has answered, and checks it again on the way.
  function jump() {
    if (ship.route) return;
    if (!endings.length) return note("No endings are switched on. Open Endings and pick some.");
    if (!navigator.onLine) return note("You're offline, so there's nowhere to jump.");
    const trip = scouts.take();
    if (!trip) {
      pendingJump = true;
      $("jump").setAttribute("aria-disabled", "true");
      return note("Listening for a site that answers…", 0);
    }
    const star = jumpTo(trip);
    if (star) scan(star);
  }
  /* Search: always a fresh galaxy in a new part of space, however often the same
     site is asked for. The flight there covers the time it takes to build. */
  let wanted = 0;
  function search(domain) {
    const mine = ++wanted, tld = domain.split(".").pop(), known = Domains.TLDS.find((t) => t.tld === tld);
    pendingJump = false;
    $("jump").removeAttribute("aria-disabled");
    canvas.focus({ preventScroll: true });
    note(`Setting course for ${domain}…`, 4000);
    (function go() {
      if (mine !== wanted) return; // something newer was asked for
      if (ship.route) return setTimeout(go, 80); // finish the current move first
      const old = cosmos.find(domain), star = cosmos.place({ domain, tld, place: known ? known.place : "Anywhere" }, ship.pos, true);
      star.searched = true;
      visit(star, true);
      if (old) setTimeout(() => { dying.delete(old); cosmos.remove(old); }, 1700); // out of sight by now
    })();
  }
  Panels.search({ go: search });
  function scoutsChanged() {
    if (!pendingJump) return;
    if (scouts.ready && !ship.route) {
      pendingJump = false;
      $("jump").removeAttribute("aria-disabled");
      $("note").classList.remove("on");
      jump();
    } else if (scouts.stuck) {
      pendingJump = false;
      $("jump").removeAttribute("aria-disabled");
      note("Nothing is answering. Check your connection or switch on more endings, then jump again.", 9000);
    }
  }

  /* ---- the caption beside a world ---- */
  const TELL = {
    [STATE.unscanned]: ["Unscanned. This address was made up, so there may be nothing here.", "Scan"],
    [STATE.scanning]: ["Listening for an answer…", "Scanning…"],
    [STATE.answered]: ["Something answered. There's a server here.", "Open website"],
    [STATE.silent]: ["No answer. Nobody lives here, so it's coming apart.", "Jump somewhere else"],
    [STATE.visited]: ["You've been here before.", "Open again"]
  };
  const canOpen = (s) => s.state === STATE.answered || s.state === STATE.visited;
  function describe() {
    if (!focus || ship.route) return;
    const [text, act] = TELL[focus.state];
    $("name").textContent = focus.domain;
    if (canOpen(focus)) $("name").href = "http://" + focus.domain; else $("name").removeAttribute("href");
    $("where").textContent = focus.place === "Anywhere" ? `${focus.region} cluster` : `${focus.place}, ${focus.region} cluster`;
    $("state").textContent = focus.searched && focus.state === STATE.unscanned ? "You asked for this one. Scan it to see if anyone's home." : focus.searched && focus.state === STATE.silent ? "No answer, so it's coming apart." : text;
    $("act").textContent = act;
    $("act").setAttribute("aria-disabled", String(focus.state === STATE.scanning));
    $("world").dataset.state = focus.state;
    $("world").hidden = false;
  }
  function markOpened(star) {
    star.state = STATE.visited;
    cosmos.touch();
    log.add(star, true);
    describe();
  }
  /* Opening a site: fall into its planet, and the site opens as you go through.
     You stay inside while you're away; coming back plays the fall in reverse. */
  // Seconds. Browsers only allow a new tab for a short while after the click, and Apple's for under one second.
  const FALL_BACK = 2.2, ENTER = /^Apple/.test(navigator.vendor) ? .9 : FALL_BACK;
  let direct = null; // a site whose tab was blocked: its next click opens it straight away
  function enter(star) {
    const w = star.world, veil = $("entry"), css = (c, k) => `rgb(${c.map((v) => Math.round(v * k * 255))})`;
    ["--a", "--b", "--c"].forEach((name, i) => veil.style.setProperty(name, css(w.paint[i], [.35, .75, 1][i])));
    veil.style.setProperty("--time", ENTER + "s");
    veil.className = "in";
    $("world").hidden = true;
    document.body.classList.add("entering");
    Sound.rush();
    const sharp = gfx.scale;
    gfx.scale = Math.min(sharp, .65); // the planet is about to fill the screen, and it's moving
    ship.enter({ centre: w.pos, radius: w.radius, time: ENTER, done() {
      const tab = window.open("about:blank", "_blank");
      if (tab) {
        tab.opener = null;
        tab.location.replace("http://" + star.domain);
        markOpened(star);
      } else direct = star;
      const signs = ["visibilitychange", "focus", "pointerdown", "keydown"];
      const here = () => !document.hidden && (Phone.touch || document.hasFocus());
      const back = () => {
        if (!here()) return;
        for (const sign of signs) removeEventListener(sign, back, true);
        clearTimeout(stayed);
        veil.className = "";
        void veil.offsetWidth; // lets the same animation start again, backwards
        veil.style.setProperty("--time", FALL_BACK + "s");
        veil.className = "back";
        Sound.rush();
        ship.exit(() => {
          veil.className = "";
          document.body.classList.remove("entering");
          gfx.scale = sharp;
          slow = frames = 0;
          describe();
          if (!tab) note("Your browser blocked the new tab. Press Open website again.", 9000);
        }, FALL_BACK);
      };
      for (const sign of signs) addEventListener(sign, back, true);
      const stayed = setTimeout(back, tab ? 1500 : 0); // blocked, or opened behind this page: you never left
    } });
  }
  $("name").addEventListener("click", (e) => {
    if (!focus || !canOpen(focus)) return;
    if (calm || direct === focus || e.ctrlKey || e.metaKey || e.shiftKey || !focus.world) { direct = null; return markOpened(focus); } // the plain link
    e.preventDefault();
    if (!ship.route) enter(focus);
  });
  $("act").addEventListener("click", () => {
    if (!focus || focus.state === STATE.scanning) return;
    if (canOpen(focus)) $("name").click(); else if (focus.state === STATE.silent) jump(); else scan(focus);
  });
  $("leave").addEventListener("click", leave);
  $("jump").addEventListener("click", jump);
  $("sweep").addEventListener("click", () => { leave(); sweep(); });
  $("sound").addEventListener("click", () => { const on = Sound.toggle(); $("sound").textContent = on ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(on)); });
  $("begin").addEventListener("click", () => {
    started = true;
    document.body.classList.remove("intro");
    canvas.focus({ preventScroll: true });
    scouts.start();
    Sound.rush();
    ship.fly({ to: home, stop: 34, done: () => tour.first() || note(Phone.touch ? "Drag to look around, pinch to fly, tap a galaxy to dive in." : "Drag to look around, scroll to fly, click a galaxy to dive in.", 9000) });
  });
  // The menu wraps on small screens: everything above it needs to know how tall it is.
  const measure = () => document.documentElement.style.setProperty("--menu", innerHeight - $("bar").getBoundingClientRect().top + "px");
  new ResizeObserver(measure).observe($("bar"));
  addEventListener("resize", measure);
  Phone.backButton(() => { if (!focus) return false; leave(); return true; });
  const tour = Tour.create({
    busy: () => Boolean(ship.route || focus || sweeping || pendingJump || ship.dragging || document.querySelector("dialog[open]")),
    planet: () => (focus && !ship.route && !$("world").hidden ? focus.state : null)
  });
  $("help").addEventListener("click", () => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); leave(); tour.again(); });

  /* ---- input ---- */
  const fingers = new Map();
  let mouse = [innerWidth / 2, innerHeight / 2], moved = 0, pinch = 0;
  function ray(x, y) {
    const a = ship.axes(), t = Math.tan(ship.fov / 2);
    return unit(add(add(a.forward, a.right, (x / innerWidth * 2 - 1) * t * innerWidth / innerHeight), a.up, (1 - y / innerHeight * 2) * t));
  }
  canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; mouse = [e.clientX, e.clientY]; });
  canvas.addEventListener("pointermove", (e) => {
    mouse = [e.clientX, e.clientY];
    const last = fingers.get(e.pointerId);
    if (!last || !started) return;
    fingers.set(e.pointerId, mouse);
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) ship.thrust(ship.axes().forward, (d - pinch) * .5);
      pinch = d;
      moved = 99;
      return;
    }
    moved += Math.abs(mouse[0] - last[0]) + Math.abs(mouse[1] - last[1]);
    if (moved > 5) { ship.dragging = true; canvas.classList.add("dragging"); ship.look(mouse[0] - last[0], mouse[1] - last[1]); }
  });
  const lift = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    ship.dragging = false;
    canvas.classList.remove("dragging");
    if (e.type === "pointerup" && moved <= 5 && started) { pick(); if (hover && hover !== focus) visit(hover); }
  };
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", lift);
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (!started) return;
    const lines = e.deltaMode ? 30 : 1;
    ship.thrust(ray(...mouse), Math.max(-60, Math.min(60, -e.deltaY * lines * .3)));
  }, { passive: false });
  addEventListener("keydown", (e) => {
    if (!started || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") && e.key !== "Escape") return;
    if (e.key === "Escape") { const d = document.querySelector("dialog[open]"); if (d) d.close(); else leave(); return; }
    if (e.code === "KeyJ") jump();
    else if (e.code === "KeyE") { leave(); sweep(); }
    else ship.keys.add(e.code);
  });
  addEventListener("keyup", (e) => ship.keys.delete(e.code));
  addEventListener("blur", () => ship.keys.clear());

  /* ---- what is under the pointer, and floating names ---- */
  function project(pos) {
    const a = ship.axes(), d = sub(pos, ship.pos), z = dot(d, a.forward);
    if (z < .1) return null;
    const k = innerHeight / 2 / Math.tan(ship.fov / 2) / z;
    return { x: innerWidth / 2 + dot(d, a.right) * k, y: innerHeight / 2 - dot(d, a.up) * k, z };
  }
  function pick() {
    hover = null;
    if (ship.route || ship.dragging) return;
    let best = 1;
    const r = ray(...mouse);
    for (const s of cosmos.stars) {
      const d = sub(s.pos, ship.pos), z = dot(d, r);
      if (z < 1 || z > FAR * .8) continue;
      if (s.state === STATE.silent || len(d) < s.size * 1.5) continue;
      const miss = Math.sqrt(Math.max(0, dot(d, d) - z * z)) * innerHeight / 2 / Math.tan(ship.fov / 2) / z / Math.max(Phone.touch ? 32 : 18, sizeOnScreen(s, z) * .85) + z * .0004;
      if (miss < best) { best = miss; hover = s; }
    }
  }
  const sizeOnScreen = (s, z) => s.size * innerHeight / 2 / Math.tan(ship.fov / 2) / z;
  const pool = Array.from({ length: 18 }, () => {
    const b = document.createElement("button");
    b.type = "button";
    b.hidden = true;
    b.addEventListener("click", () => b.go && b.go());
    $("labels").append(b);
    return b;
  });
  function names() {
    const show = [], put = (pos, text, kind, go, dx = 14) => {
      const p = project(pos);
      if (p && p.x > 0 && p.x < innerWidth - 60 && p.y > 20 && p.y < innerHeight - 110) show.push({ ...p, text, kind, go, dx });
    };
    if (started && !ship.route && !focus) {
      if (hover) put(hover.pos, hover.domain, "hover s" + hover.state, null, 12 + sizeOnScreen(hover, len(sub(hover.pos, ship.pos))));
      cosmos.stars.filter((s) => s !== hover && canOpen(s)).map((s) => [len(sub(s.pos, ship.pos)), s]).filter((x) => x[0] < 160)
        .sort((a, b) => a[0] - b[0]).slice(0, 13).forEach(([, s]) => put(s.pos, s.domain, "s" + s.state, () => visit(s), 12 + Math.max(16, sizeOnScreen(s, len(sub(s.pos, ship.pos))) * 1.1)));
      cosmos.clustersNear(ship.pos).filter((c) => c.dist > 230).slice(0, 4)
        .forEach(({ cluster: c }) => put(c.pos, c.region, "cluster", () => ship.fly({ to: c.pos, stop: 70, warp: true }), 0));
    }
    pool.forEach((b, i) => {
      const s = show[i];
      b.hidden = !s;
      if (!s) return;
      if (b.textContent !== s.text) b.textContent = s.text;
      if (b.className !== s.kind) b.className = s.kind;
      b.tabIndex = s.go ? 0 : -1;
      b.go = s.go;
      b.style.transform = `translate(${s.x + s.dx}px,${s.y}px) translate(${s.dx ? 0 : -50}%,-50%)`;
    });
  }

  /* ---- hand the cosmos to the renderer ---- */
  let rows = new Float32Array(24 * 4096), uploaded = -1, puffKey = "", colours = LOOKS.Worldwide.slice(1).map((c) => [...c]);
  function uploadStars() {
    if (uploaded === cosmos.version) return;
    uploaded = cosmos.version;
    const list = cosmos.stars;
    if (rows.length < list.length * 24) rows = new Float32Array(list.length * 30);
    list.forEach((s, i) => {
      const at = i * 24;
      rows.set(s.pos, at);
      rows[at + 3] = s.hidden ? 0 : s.size * (s.grow ?? 1);
      rows.set(s.colours[0], at + 4);
      rows[at + 7] = s.state + s.seed * .98;
      rows.set(s.normal, at + 8);
      rows[at + 11] = s.shape + s.end * 32 + Math.min(.99, s.die);
      rows.set(s.colours[1], at + 12);
      rows[at + 15] = s.style + s.turn;
      rows.set(s.colours[2], at + 16);
      rows[at + 20] = s.arms + s.core;
      rows[at + 21] = s.wind;
      rows[at + 22] = s.k;
      rows[at + 23] = s.pattern + s.extra * 8;
    });
    gfx.layers.stars.set(rows, list.length);
  }
  const sunRow = new Float32Array(8);
  function uploadSun() {
    const w = focus && focus.world;
    const far = w ? len(sub(w.sun, ship.pos)) / w.k : 1e9;
    if (far > 400 || focus.die > 0) return gfx.layers.suns.set(sunRow, 0);
    sunRow.set([...sub(w.sun, ship.pos), 1.5 * w.k * Math.min(1, (400 - far) / 200), ...focus.colours[1].map((v) => v * .85 + .12), focus.seed]);
    gfx.layers.suns.set(sunRow, 1);
  }
  function uploadClouds(dt) {
    const near = cosmos.clustersNear(ship.pos, 2), key = near.map((n) => n.cluster.key).sort().join();
    const want = LOOKS[near.length ? near[0].cluster.region : "Worldwide"];
    colours = colours.map((c, i) => c.map((v, j) => v + (want[i + 1][j] - v) * Math.min(1, dt * 1.1)));
    if (key === puffKey) return;
    puffKey = key;
    const data = near.flatMap(({ cluster: c }) => c.puffs.map((p, i) => [c.pos[0] + p[0], c.pos[1] + p[1], c.pos[2] + p[2], p[3], ...LOOKS[c.region][1 + i % 2].map((v) => v * .75), p[4]])).flat();
    gfx.layers.puffs.set(Float32Array.from(data));
  }

  /* ---- every frame ---- */
  let last = performance.now(), slow = 0, frames = 0, most = 1, warmUp = 0; // warmUp: first real frames, drawn behind the loading screen
  function frame(now) {
    requestAnimationFrame(frame);
    if (warmUp >= 0 && ++warmUp > 2) {
      most = Math.max(most, cosmos.loading);
      Loading.progress(.7 + .3 * (1 - cosmos.loading / most));
      if (!cosmos.loading && warmUp > 12) { warmUp = -1; Loading.done(); }
    }
    const dt = Math.min(.05, (now - last) / 1000);
    // Too slow for this machine? Draw fewer pixels rather than fewer stars.
    slow += now - last > 26 && now - last < 300 ? 1 : 0;
    if (++frames === 90) { if (slow > 55 && gfx.scale > .6) gfx.scale = Math.max(.6, gfx.scale * .8); slow = frames = 0; }
    last = now;
    ship.update(dt);
    const r = ship.route;
    if (r && r.held) return; // inside a planet, waiting for you: nothing to draw
    cosmos.update(r && r.warp && r.t > .4 ? r.end : ship.pos, r && r.warp ? 14 : 8);
    if (pulse >= 0 && (pulse += dt * 90) > 230) pulse = -1;
    if (fingers.size === 0) { if (Phone.touch) hover = null; else pick(); } // a finger that has lifted points at nothing
    canvas.classList.toggle("over", Boolean(hover));
    fieldEndings(dt);
    const groupBlasts = events.update(dt);
    if (focus && focus.doomed !== undefined) closeEnding(focus, dt);
    uploadStars();
    uploadSun();
    uploadClouds(dt);
    names();

    let planets = [], cloud = null, debris = null, inside = 0;
    const blasts = groupBlasts;
    if (focus) {
      const s = focus, off = len(sub(s.pos, ship.pos)) / s.size;
      const show = Math.max(0, Math.min(1, (7 - off) / 3.5));
      if (s.world) {
        const w = s.world, near = len(sub(w.pos, ship.pos)) / w.k, ease = 1 - Math.exp(-dt * 1.5);
        const known = s.alive !== null && s.state !== STATE.scanning && !r;
        if (known) { w.reveal += (1 - w.reveal) * (calm ? 1 : ease * (s.alive ? 1 : 2)); w.alive = s.alive ? 1 : 0; }
        w.scan = (w.scan || 0) + ((s.state === STATE.scanning ? 1 : 0) - (w.scan || 0)) * (1 - Math.exp(-dt * 5));
        w.show = Math.max(0, Math.min(1, (90 - near) / 50));
        const t = s.doomed;
        const base = { ...w, alive: w.alive || 0, tint: s.colours[1], hit: [0, 1, 0], cut: [0, 0, 0] };
        if (t !== undefined && w.away) ({ planets, debris } = planetEnding(w, t, base, blasts));
        else planets = [base];
        if (!(w.show > 0)) planets = [];
        inside = w.show; // other galaxies step back while you are in one
        if (show > 0) cloud = { pos: s.pos, radius: s.size, normal: s.normal, tangent: s.tangent, bitangent: s.bitangent, show, die: t === undefined ? 0 : s.die, end: s.end };
        if (t !== undefined && s.die > 0 && s.end < 2) blasts.push({ pos: s.pos, radius: s.size * (s.end ? 3.2 : 1.6), kind: s.end, t: s.die, tint: s.colour });
      }
    }
    const a = ship.axes();
    gfx.render({ ...a, pos: ship.pos, fov: ship.fov, time: now / 1000 % 3600, warp: ship.warp, run: ship.run, colours, pulse, far: FAR, planets, swarm: cloud, debris, blasts, inside });
  }
  requestAnimationFrame(frame);
  window.GateUnknown = { ship, cosmos, scouts, visit, scan, gfx, get focus() { return focus; } }; // for testing
})().catch((e) => {
  console.error(e);
  document.getElementById("broken").hidden = false;
  document.getElementById("title").hidden = true;
  Loading.done();
});
