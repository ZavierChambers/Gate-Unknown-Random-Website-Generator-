/* Draws the scene. Knows nothing about websites: it is handed a view each frame.
   One draw call per layer, instanced wherever a layer has many of something. */
window.Renderer = (() => {
  async function create(canvas, progress) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) return null;

    /* Hand every shader to the browser first, then wait without blocking the page. */
    const background = gl.getExtension("KHR_parallel_shader_compile"), programs = {}, waiting = new Set();
    for (const [name, sources] of Object.entries(Shaders)) {
      const p = gl.createProgram();
      const parts = sources.map((src, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
      gl.linkProgram(p);
      const at = {};
      programs[name] = { p, parts, at: (u) => (u in at ? at[u] : (at[u] = gl.getUniformLocation(p, u))) };
      waiting.add(name);
    }
    const total = waiting.size;
    while (waiting.size) {
      await new Promise((r) => setTimeout(r, 10));
      for (const name of [...waiting]) {
        const { p, parts } = programs[name];
        if (background && !gl.getProgramParameter(p, background.COMPLETION_STATUS_KHR)) continue;
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${name}: ${gl.getProgramInfoLog(p)} ${parts.map((s) => gl.getShaderInfoLog(s))}`);
        waiting.delete(name);
        progress(1 - waiting.size / total);
        if (!background) break; // without help each one blocks, so breathe in between
      }
    }
    /* Planets are built one recipe at a time, in the background, while you fly to them. */
    const worlds = new Map();
    gl.activeTexture(gl.TEXTURE1); // stays on its own unit
    gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 64, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, Planets.noiseBlock());
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.activeTexture(gl.TEXTURE0);
    function prepare(planet) {
      const key = Planets.key(planet);
      let w = worlds.get(key);
      if (w) return w;
      const p = gl.createProgram();
      Planets.source(planet).forEach((src, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p);
      const at = {};
      w = { p, at: (u) => (u in at ? at[u] : (at[u] = gl.getUniformLocation(p, u))), since: 0, failed: false };
      worlds.set(key, w);
      if (worlds.size > 16) { const [old, gone] = worlds.entries().next().value; gl.deleteProgram(gone.p); worlds.delete(old); }
      return w;
    }
    function ready(w, now) {
      if (w.since) return true;
      if (w.failed || (background && !gl.getProgramParameter(w.p, background.COMPLETION_STATUS_KHR))) return false;
      if (!gl.getProgramParameter(w.p, gl.LINK_STATUS)) { w.failed = true; console.error("planet: " + gl.getProgramInfoLog(w.p) + gl.getAttachedShaders(w.p).map((s) => gl.getShaderInfoLog(s))); return false; }
      gl.useProgram(w.p);
      gl.uniform1i(w.at("uNoise"), 1);
      w.since = now;
      return true;
    }
    let current;
    function use(name, uniforms) {
      current = typeof name === "string" ? programs[name] : name;
      gl.useProgram(current.p);
      for (const u in uniforms) {
        const v = uniforms[u], at = current.at(u);
        if (typeof v === "number") gl.uniform1f(at, v);
        else if (v.length === 2) gl.uniform2fv(at, v);
        else if (v.length === 3) gl.uniform3fv(at, v);
        else gl.uniformMatrix4fv(at, false, v);
      }
    }
    // A layer holds rows of floats: 4 for position, then 4 for colour.
    function layer(width, instanced, data) {
      const vao = gl.createVertexArray(), buffer = gl.createBuffer(), l = { count: 0, vao };
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (let i = 0; i < width / 4; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, width * 4, i * 16);
        if (instanced) gl.vertexAttribDivisor(i, 1);
      }
      l.set = (array, count = array.length / width) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, array.subarray(0, count * width), gl.DYNAMIC_DRAW);
        l.count = count;
      };
      l.draw = () => {
        if (!l.count) return;
        gl.bindVertexArray(vao);
        if (instanced) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.count); else gl.drawArrays(gl.POINTS, 0, l.count);
      };
      if (data) l.set(data);
      return l;
    }
    const rnd = Math.random, blank = gl.createVertexArray();

    const sky = new Float32Array(7000 * 8);
    for (let i = 0; i < 7000; i++) {
      const z = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.sqrt(1 - z * z), b = rnd() ** 5, hot = rnd();
      const c = hot < .2 ? [1, .8, .62] : hot < .5 ? [.66, .8, 1] : [.95, .95, 1], l = .16 + b * .9;
      sky.set([r * Math.cos(a), z, r * Math.sin(a), 1.3 + b * 3.2, c[0] * l, c[1] * l, c[2] * l, rnd()], i * 8);
    }
    const four = (n) => Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 === 3 ? rnd() : rnd() * 70));
    const lines = new Float32Array(1100 * 4);
    for (let i = 0; i < 1100; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); lines.set([Math.cos(a) * r, Math.sin(a) * r, rnd(), rnd()], i * 4); }
    const chips = new Float32Array(1500 * 4);
    for (let i = 0; i < 1500; i++) { const z = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.sqrt(1 - z * z); chips.set([r * Math.cos(a), z, r * Math.sin(a), rnd()], i * 4); }
    const layers = { chips: layer(4, false, chips), swarm: layer(8, false), sky: layer(8, false, sky), dust: layer(4, false, four(1400)), streaks: layer(4, true, lines), stars: layer(24, false), suns: layer(8, true), puffs: layer(8, true) };

    /* small target for the clouds */
    const half = gl.getExtension("EXT_color_buffer_float"), tex = gl.createTexture(), fbo = gl.createFramebuffer();
    let small = [0, 0], scale = Math.min(devicePixelRatio || 1, 1.5);
    function resize() {
      const w = Math.max(1, Math.round(innerWidth * scale)), h = Math.max(1, Math.round(innerHeight * scale));
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      small = [Math.ceil(w / 3), Math.ceil(h / 3)];
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ...small, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ...small, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    }

    function render(v) {
      resize();
      const { right: uR, up: uU, forward: uF, pos: uCam, time: uTime, warp: uWarp } = v;
      const aspect = canvas.width / canvas.height, ty = Math.tan(v.fov / 2), tx = ty * aspect, n = .0004, f = 4000;
      const uProj = new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]);
      const view = [uR[0], uU[0], -uF[0], 0, uR[1], uU[1], -uF[1], 0, uR[2], uU[2], -uF[2], 0, 0, 0, 0, 1], uVP = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) uVP[c * 4 + r] += uProj[k * 4 + r] * view[c * 4 + k];
      const uPx = canvas.height / (2 * ty);

      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, ...small);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(blank);
      use("nebula", { uR, uU, uF, uCam, uTan: [tx, ty], uTime, uC1: v.colours[0], uC2: v.colours[1] });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // alpha 0 adds light, alpha 1 covers
      use("puff", { uVP, uCam, uR, uU });
      layers.puffs.draw();

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(blank);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      use("composite", { uWarp, uTime, uAspect: aspect });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      use("backdrop", { uVP, uTime, uScale: scale, uWarp: uWarp * .8 });
      layers.sky.draw();
      use("stars", { uVP, uCam, uR, uU, uF, uPx, uFar: v.far, uTime, uPulse: v.pulse, uDim: (1 - uWarp * .7) * (1 - .68 * v.inside) });
      layers.stars.draw();
      const from = (p) => p.map((x, i) => x - uCam[i]); // subtract in full precision: planets are tiny
      if (v.swarm) {
        const g = v.swarm;
        use("swarm", { uVP, uC: from(g.pos), uT: g.tangent, uB: g.bitangent, uN: g.normal, uRad: g.radius, uPx, uShow: g.show, uDie: g.die, uMode: g.end, uTime });
        layers.swarm.draw();
      }
      use("sun", { uVP, uR, uU, uTime });
      layers.suns.draw();
      for (const p of v.planets) {
        const world = prepare(p);
        if (!ready(world, uTime)) continue;
        gl.bindVertexArray(blank);
        use(world, { uVP, uR, uU, uTime, uPos: from(p.pos), uRad: p.radius, uBoom: p.boom, uFate: p.fate, uHit: p.hit, uCut: p.cut, uLight: p.light, uTint: p.tint, uAxis: p.axis,
          uSeed: p.seed, uTwist: p.twist, uGrain: p.grain, uBits: p.bits, uMoons: Planets.moonsAt(p.moons, uTime), uRingAxis: Flight.unit(p.ringAxis), uRingAxis2: p.ringAxis2, uRingSize: p.ringSize, uP1: p.paint[0], uP2: p.paint[1], uP3: p.paint[2], uReveal: p.reveal, uAlive: p.alive, uScan: p.scan, uRing: p.ring, uShow: p.show * Math.max(0, Math.min(1, (uTime - world.since) * 2.5)) });
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (v.debris) { use("debris", { uVP, uPos: from(v.debris.pos), uRad: v.debris.radius, uPx, uT: v.debris.t, uHot: v.debris.hot }); layers.chips.draw(); }
      for (const b of v.blasts) {
        gl.bindVertexArray(blank);
        use("blast", { uVP, uR, uU, uTime, uPos: from(b.pos), uRad: b.radius, uT: b.t, uKind: b.kind, uTint: b.tint });
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      use("dust", { uVP, uCam, uPx, uTime });
      layers.dust.draw();
      if (uWarp > .01) { use("streaks", { uProj, uWarp, uRun: v.run }); layers.streaks.draw(); }
    }
    return {
      render, layers, gl, prepare,
      get scale() { return scale; },
      set scale(s) { scale = s; }
    };
  }
  return { create };
})();
