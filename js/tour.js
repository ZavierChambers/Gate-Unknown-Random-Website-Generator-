/* First visit tips. Each one points at the real button. They step aside while
   you try something, carry on afterwards, and never return once finished or skipped. */
window.Tour = (() => {
  const $ = (id) => document.getElementById(id), touch = matchMedia("(pointer: coarse)").matches;
  const STEPS = [
    ["", "Welcome to space", touch ? "Drag to look around. Pinch to fly closer or further away." : "Drag to look around. Scroll to fly, or use the W, A, S and D keys."],
    ["", "Every galaxy is a website address", `They're all made up at random. ${touch ? "Tap" : "Click"} any galaxy to dive down to the planet inside, then scan it to see if a website is really there.`],
    ["jump", "Jump somewhere", "Can't decide? This flies you straight to a random website that has already answered."],
    ["sweep", "Scan nearby", "Checks up to 12 galaxies in front of you at once. A green ring means something answered. The rest are destroyed."],
    ["open-find", "Search", "Type any website and fly to a galaxy built just for it."],
    ["open-log", "Discoveries", "Every site that answers is kept here, so you can open it again or fly back."],
    ["open-filter", "Endings", "Choose which kinds of address fill space, like .com, .io or only one part of the world."],
    ["sound", "Sound", "Space is silent until you switch this on."]
  ];
  const PLANET = {
    0: ["act", "Is anyone home?", "Press Scan to check this address. If nothing answers, the planet and its whole galaxy are destroyed."],
    2: ["act", "You found one!", "Something answered here. Open website takes you inside the planet and opens the site in a new tab. Addresses are random, so you never know what you'll find."]
  };
  const load = () => { try { return localStorage.getItem("tour"); } catch { return null; } };
  const save = (v) => { try { if (v) localStorage.setItem("tour", v); else localStorage.removeItem("tour"); } catch { /* storage is off */ } };

  /* busy(): something else is going on. planet(): state of the world on show, or null. */
  function create({ busy, planet }) {
    const tip = $("tip");
    let on = false, step = 0, told = new Set(), shown = "", target = null;

    function place() {
      const w = tip.offsetWidth, h = tip.offsetHeight, edge = 12;
      if (!target) { tip.style.transform = `translate(${(innerWidth - w) / 2}px,${(innerHeight - h) / 2}px)`; return; }
      const r = target.getBoundingClientRect(), middle = r.left + r.width / 2, room = r.bottom + 20 + h + edge < innerHeight, above = r.top > h + 40 && !room; // below if it fits, so the site's name stays readable
      const x = Math.max(edge, Math.min(innerWidth - w - edge, middle - w / 2));
      const y = above ? r.top - h - 20 : Math.min(innerHeight - h - edge, r.bottom + 20);
      tip.dataset.side = above ? "above" : "below";
      tip.style.setProperty("--point", Math.max(26, Math.min(w - 26, middle - x)) + "px");
      tip.style.transform = `translate(${x}px,${y}px)`;
    }
    function show(name, [id, title, text], count) {
      if (shown !== name) {
        shown = name;
        if (target) target.classList.remove("pointed");
        target = id ? $(id) : null;
        const tucked = target && !target.offsetParent && !target.getClientRects().length; // on phones it lives under More
        if (tucked) target = $("open-more");
        if (target) target.classList.add("pointed");
        $("tip-title").textContent = title;
        $("tip-text").textContent = tucked ? text + " It's under More." : text;
        $("tip-count").textContent = count;
        $("tip-back").hidden = !name.startsWith("step") || step === 0;
        $("tip-skip").hidden = !name.startsWith("step");
        $("tip-next").textContent = !name.startsWith("step") ? "Got it" : step === STEPS.length - 1 ? "Start exploring" : "Next";
        tip.classList.toggle("free", !target);
        tip.hidden = false;
        tip.classList.remove("pop");
        void tip.offsetWidth;
        tip.classList.add("pop");
        document.body.classList.add("touring");
      }
      place();
    }
    function hide() {
      if (!shown) return;
      shown = "";
      tip.hidden = true;
      if (target) target.classList.remove("pointed");
      target = null;
      document.body.classList.remove("touring");
    }
    function end() { on = false; hide(); save("done"); }
    function update() {
      if (!on) return;
      const state = planet();
      if (state !== null && step === 1) step = 2; // they've just done what this tip asks
      if (state !== null && PLANET[state] && !told.has(state)) return show("planet" + state, PLANET[state], "");
      if (busy() || state !== null || step >= STEPS.length) return hide();
      show("step" + step, STEPS[step], `${step + 1} of ${STEPS.length}`);
    }
    function next() {
      if (shown.startsWith("planet")) told.add(Number(shown.slice(6)));
      else step++;
      if (step >= STEPS.length) save("done"); // planet tips may still follow in this visit
      hide();
      update();
      if (told.size === 2 && step >= STEPS.length) on = false;
    }
    $("tip-next").addEventListener("click", next);
    $("tip-back").addEventListener("click", () => { step--; update(); });
    $("tip-skip").addEventListener("click", end);
    addEventListener("keydown", (e) => { if (e.key === "Escape" && shown) { e.stopImmediatePropagation(); if (shown.startsWith("step")) end(); else next(); } }, true);
    // Trying the button it points at counts as reading the tip.
    addEventListener("click", (e) => { if (target && target.contains(e.target)) next(); }, true);
    addEventListener("resize", () => { if (shown) place(); });
    setInterval(update, 200);
    return {
      first() { if (load() === "done") return false; on = true; update(); return true; },
      again() { save(""); step = 0; told = new Set(); on = true; hide(); update(); }
    };
  }
  return { create };
})();
