/* Website checks: knock on the address and see
   whether anything replies. A page can't read what came back, so a reply means
   "something answered", never "this is a good website". */
(function (root) {
  const LIMIT = 12;      // checks in flight at once, across the whole app
  const READY = 5;       // answered sites the scouts keep in hand
  const GIVE_UP = 150;   // misses in a row before the scouts rest

  let active = 0;
  const waiting = [];
  function next() {
    while (active < LIMIT && waiting.length) {
      const job = waiting.shift();
      active++;
      knock(job.domain, job.patience).then((alive) => { active--; job.done(alive); next(); });
    }
  }
  async function knock(domain, patience) {
    const scheme = root.location && root.location.protocol === "https:" ? "https://" : "http://";
    try {
      await fetch(scheme + domain, {
        method: "HEAD", mode: "no-cors", credentials: "omit", cache: "no-store",
        referrerPolicy: "no-referrer", signal: AbortSignal.timeout(patience)
      });
      return true;
    } catch { return false; }
  }
  // urgent checks (something the visitor asked for) go ahead of the scouts
  function check(domain, { patience = 5000, urgent = false } = {}) {
    return new Promise((done) => {
      waiting[urgent ? "unshift" : "push"]({ domain, patience, done });
      next();
    });
  }

  /* Scouts look for sites that answer, ahead of time, for random jumps. */
  function createScouts({ make, allowed, onChange }) {
    const ready = [], seen = new Set();
    let busy = 0, misses = 0;
    async function scout() {
      busy++;
      while (ready.length < READY && misses < GIVE_UP) {
        const trip = make();
        if (!trip) break;
        if (seen.has(trip.domain)) { misses++; continue; }
        seen.add(trip.domain);
        const alive = await check(trip.domain);
        if (!allowed(trip)) continue; // the filter changed meanwhile
        if (alive) { misses = 0; ready.push(trip); onChange(); } else misses++;
      }
      busy--;
      onChange();
    }
    return {
      start() { misses = 0; while (busy < LIMIT - 4 && ready.length < READY && make()) scout(); },
      take() { const trip = ready.shift(); this.start(); return trip; },
      refilter() { ready.splice(0, ready.length, ...ready.filter(allowed)); this.start(); },
      get ready() { return ready.length; },
      get stuck() { return !ready.length && !busy; }
    };
  }
  root.Verify = { check, createScouts, LIMIT };
})(typeof window === "undefined" ? globalThis : window);
