/* The ship: where the camera is and how it moves. Three modes: drifting
   freely, circling a world, or following a planned route. */
window.Flight = (() => {
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = (a) => Math.hypot(...a);
  const unit = (a) => { const l = len(a) || 1; return a.map((x) => x / l); };
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  function axes(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return { forward: [sy * cp, sp, -cy * cp], right: [cy, 0, sy], up: [-sy * sp, cp, cy * sp] };
  }
  const angles = (d) => ({ yaw: Math.atan2(d[0], -d[2]), pitch: Math.asin(Math.max(-1, Math.min(1, d[1]))) });

  function create(pos, calm) {
    const ship = { pos, yaw: .5, pitch: .05, fov: 1.05, warp: 0, run: 0, route: null, orbit: null, keys: new Set() };
    let velocity = [0, 0, 0], turn = [0, 0];

    // Stand off from a world so it sits beside its caption, or above it when tall.
    function standOff(o, yaw, pitch) {
      const a = axes(yaw, pitch), aspect = innerWidth / innerHeight, tall = aspect < 1;
      const dist = tall ? o.dist * Math.max(1, Math.min(1.35, .64 / aspect)) : o.dist; // further off on a narrow screen, so it fits
      const p = add(o.centre, a.forward, -dist);
      return tall ? add(p, a.up, -dist * .22) : add(p, a.right, dist * .20);
    }
    Object.assign(ship, {
      axes: () => axes(ship.yaw, ship.pitch),
      look(dx, dy) {
        if (ship.route) return;
        const k = .0021 * ship.fov * (ship.orbit ? -1.6 : 1);
        turn = [-dx * k, dy * k];
        ship.yaw += turn[0];
        ship.pitch += turn[1];
      },
      thrust(dir, amount) {
        if (ship.route) return;
        if (ship.orbit) {
          ship.orbit.want = Math.max(ship.orbit.min, ship.orbit.want * Math.exp(-amount * .012));
          if (ship.orbit.want > ship.orbit.max) ship.onLeave();
        } else velocity = add(velocity, dir, amount);
      },
      // Pull back out of a galaxy until all of it is in view. view: direction to look.
      pull({ centre, dist, view, time = 3, done }) {
        const a = angles(unit(view || ship.axes().forward));
        a.pitch = Math.max(-1.2, Math.min(1.2, a.pitch));
        const end = add(centre, axes(a.yaw, a.pitch).forward, -dist);
        const near = ship.orbit ? ship.orbit.dist : dist * .05;
        velocity = [0, 0, 0];
        turn = [0, 0];
        ship.orbit = null;
        ship.route = { from: ship.pos, end, yaw0: ship.yaw, yaw1: ship.yaw + Math.atan2(Math.sin(a.yaw - ship.yaw), Math.cos(a.yaw - ship.yaw)), pitch0: ship.pitch, pitch1: a.pitch,
          t: 0, orbit: null, done, warp: false, out: true, ratio: Math.min(.5, near / dist), time: calm ? .01 : time };
      },
      // Drop into a world, faster and faster, and stay inside until exit() plays it backwards.
      enter({ centre, radius, time, done }) {
        const was = { pos: ship.pos, yaw: ship.yaw, pitch: ship.pitch, orbit: ship.orbit };
        const dir = unit(sub(centre, ship.pos)), a = angles(dir);
        velocity = [0, 0, 0];
        turn = [0, 0];
        ship.orbit = null;
        ship.route = { from: ship.pos, end: add(centre, dir, -radius * .4), yaw0: ship.yaw, yaw1: ship.yaw + Math.atan2(Math.sin(a.yaw - ship.yaw), Math.cos(a.yaw - ship.yaw)), pitch0: ship.pitch, pitch1: a.pitch,
          t: 0, orbit: null, enter: performance.now(), shrink: radius * .4 / len(sub(centre, ship.pos)), ratio: 0, time, was, inside: done };
      },
      exit(done, time) {
        const r = ship.route;
        if (r && r.held) Object.assign(r, { held: false, leaving: performance.now(), time, done });
      },
      // to: a point to look at. orbit: circle it on arrival, else stop short of it.
      fly({ to, orbit, stop = 60, warp = false, done }) {
        const dir = unit(sub(to, ship.pos)), a = angles(dir), dist = len(sub(to, ship.pos));
        a.pitch = Math.max(-1.2, Math.min(1.2, a.pitch));
        const o = orbit ? { centre: to, dist: orbit, want: orbit, min: orbit * .5, max: orbit * 2.6 } : null;
        const end = o ? standOff(o, a.yaw, a.pitch) : add(to, dir, -stop);
        const yaw = ship.yaw + Math.atan2(Math.sin(a.yaw - ship.yaw), Math.cos(a.yaw - ship.yaw));
        velocity = [0, 0, 0];
        turn = [0, 0];
        ship.orbit = null;
        ship.route = { from: ship.pos, end, yaw0: ship.yaw, yaw1: yaw, pitch0: ship.pitch, pitch1: a.pitch, t: 0, orbit: o, done, warp: warp && !calm, ratio: o ? Math.min(.5, orbit / dist) : 0,
          time: calm ? .01 : warp ? 3.3 : o ? 4.4 : Math.min(3, 1.3 + dist / 160) };
      },
      update(dt) {
        const r = ship.route;
        if (r && r.held) return;
        if (r) {
          r.t = r.leaving ? Math.max(0, 1 - (performance.now() - r.leaving) / 1000 / r.time) : Math.min(1, r.enter ? (performance.now() - r.enter) / 1000 / r.time : r.t + dt / r.time); // a site waits behind enter: keep real time
          const aim = smooth(Math.min(1, r.t / (r.enter ? .5 : r.warp ? .3 : r.ratio && !r.out ? .4 : .9)));
          ship.yaw = r.yaw0 + (r.yaw1 - r.yaw0) * aim;
          ship.pitch = r.pitch0 + (r.pitch1 - r.pitch0) * aim;
          // In a jump the ship turns first, then almost all the distance passes in the tunnel.
          const go = r.warp ? smooth(Math.max(0, Math.min(1, (r.t - .3) / .66))) : r.enter ? (1 - r.shrink ** (r.t ** 1.7)) / (1 - r.shrink) : smooth(r.t);
          // Diving into a galaxy shrinks the distance by the same factor each moment,
          // so the arms, the sun and the planet each get their turn on screen.
          if (r.ratio) {
            const s = (r.ratio ** (r.out ? 1 - go : go) - r.ratio) / (1 - r.ratio);
            ship.pos = r.out ? mix(r.from, r.end, s) : mix(r.end, r.from, s);
          } else ship.pos = mix(r.from, r.end, r.warp ? 1 - (1 - go) ** 2.2 : go);
          ship.warp = r.warp ? Math.min(smooth(Math.max(0, Math.min(1, (r.t - .2) / .22))), smooth(Math.max(0, Math.min(1, (.97 - r.t) / .16)))) : r.enter ? .6 * smooth(Math.max(0, r.t * 2 - 1)) : 0;
          if (r.leaving && r.t <= 0) { // out again, exactly where it started
            velocity = [0, 0, 0];
            turn = [0, 0];
            ship.route = null;
            ship.warp = 0;
            Object.assign(ship, r.was);
            r.done && r.done();
          } else if (r.enter && !r.leaving && r.t >= 1) {
            r.held = true;
            r.inside();
          } else if (r.t >= 1 && !r.leaving) {
            ship.pos = r.end;
            ship.route = null;
            ship.warp = 0;
            ship.orbit = r.orbit;
            r.done && r.done();
          }
        } else {
          const fade = Math.exp(-dt * 5);
          if (!ship.dragging) { turn = turn.map((v) => v * fade); ship.yaw += turn[0]; ship.pitch += turn[1]; }
          const a = ship.axes(), k = ship.keys, push = 95 * dt;
          let move = [0, 0, 0];
          if (k.has("KeyW") || k.has("ArrowUp")) move = add(move, a.forward);
          if (k.has("KeyS") || k.has("ArrowDown")) move = add(move, a.forward, -1);
          if (k.has("KeyD") || k.has("ArrowRight")) move = add(move, a.right);
          if (k.has("KeyA") || k.has("ArrowLeft")) move = add(move, a.right, -1);
          if (len(move)) { if (ship.orbit) ship.onLeave(); velocity = add(velocity, move, push); }
          if (ship.orbit) {
            if (!ship.dragging && !calm) ship.yaw += dt * .018;
            ship.orbit.dist += (ship.orbit.want - ship.orbit.dist) * (1 - Math.exp(-dt * 6));
          } else {
            ship.pos = add(ship.pos, velocity, dt);
            if (!calm) ship.pos = add(ship.pos, a.forward, dt * .7); // never quite still
            velocity = velocity.map((v) => v * Math.exp(-dt * 1.7));
          }
        }
        ship.pitch = Math.max(-1.45, Math.min(1.45, ship.pitch));
        if (ship.orbit) ship.pos = standOff(ship.orbit, ship.yaw, ship.pitch);
        ship.run += dt * (30 + ship.warp * 230);
        ship.fov = 1.05 + ship.warp * .75;
      }
    });
    return ship;
  }
  return { create, add, sub, dot, len, unit, axes };
})();
