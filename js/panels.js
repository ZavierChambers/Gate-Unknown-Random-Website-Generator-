/* The two drawers: discoveries and the endings filter. Both are remembered. */
window.Panels = (() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, props) => Object.assign(document.createElement(tag), { textContent: text }, props);
  const load = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const save = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage is off */ } };

  for (const b of document.querySelectorAll("[data-close]")) b.addEventListener("click", () => b.closest("dialog").close());
  const toggle = (id) => { const d = $(id), was = d.open; for (const o of document.querySelectorAll("dialog[open]")) o.close(); if (!was) d.show(); };

  /* Only sites that really answered are kept here. */
  function discoveries({ travel, opened }) {
    let list = load("discoveries");
    if (!Array.isArray(list)) list = [];
    function draw() {
      $("log-empty").hidden = list.length > 0;
      $("clear").hidden = !list.length;
      $("log-list").replaceChildren(...list.map((d) => {
        const row = el("li"), link = el("a", d.domain, { href: "http://" + d.domain, target: "_blank", rel: "noopener noreferrer", className: d.opened ? "been" : "" });
        link.addEventListener("click", () => opened(d));
        const go = el("button", "Fly there", { type: "button" });
        go.addEventListener("click", () => { $("log").close(); travel(d); });
        const when = new Date(d.time).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
        row.append(link, el("small", `${d.opened ? "Visited" : "Answered"} ${when}${d.place === "Anywhere" ? "" : ", " + d.place}`), go);
        return row;
      }));
    }
    $("open-log").addEventListener("click", () => toggle("log"));
    $("clear").addEventListener("click", () => { list = []; save("discoveries", null); draw(); });
    draw();
    return {
      add(star, isOpened) {
        const old = list.find((d) => d.domain === star.domain);
        const entry = { domain: star.domain, tld: star.tld, place: star.place, time: Date.now(), opened: isOpened || Boolean(old && old.opened) };
        list = [entry, ...list.filter((d) => d !== old)].slice(0, 200);
        save("discoveries", list);
        draw();
      },
      wasOpened: (domain) => list.some((d) => d.domain === domain && d.opened)
    };
  }

  /* Which endings are switched on. */
  function filter({ TLDS, change }) {
    const saved = load("endings"), chosen = new Set(Array.isArray(saved) ? saved : TLDS.map((t) => t.tld)), boxes = new Map(), counts = [];
    function apply(first) {
      const list = TLDS.filter((t) => chosen.has(t.tld)), all = list.length === TLDS.length;
      for (const [tld, box] of boxes) box.checked = chosen.has(tld);
      for (const show of counts) show();
      $("chosen").textContent = all ? "Every ending is out there." : list.length ? `${list.length} of ${TLDS.length} endings are out there.` : "Pick at least one ending, or space stays empty.";
      if (!first) save("endings", all ? null : [...chosen]);
      change(list, first);
    }
    const set = (list, on) => { for (const t of list) chosen[on ? "add" : "delete"](t.tld); };
    for (const region of new Set(TLDS.map((t) => t.region))) {
      const own = TLDS.filter((t) => t.region === region), box = el("details"), head = el("summary"), name = el("span"), ends = el("div", "", { className: "ends" });
      counts.push(() => { name.textContent = `${region} (${own.filter((t) => chosen.has(t.tld)).length})`; });
      const button = (text, act) => { const b = el("button", text, { type: "button" }); b.addEventListener("click", (e) => { e.preventDefault(); act(); apply(); }); return b; };
      head.append(name, button("Only", () => { chosen.clear(); set(own, true); }), button("On", () => set(own, true)), button("Off", () => set(own, false)));
      for (const t of own) {
        const label = el("label"), check = el("input", "", { type: "checkbox" });
        check.addEventListener("change", () => { set([t], check.checked); apply(); });
        boxes.set(t.tld, check);
        label.append(check, el("span", "." + t.tld + (t.place === "Anywhere" ? "" : " " + t.place)));
        ends.append(label);
      }
      box.append(head, ends);
      $("groups").append(box);
    }
    $("open-filter").addEventListener("click", () => toggle("filter"));
    $("all").addEventListener("click", () => { set(TLDS, true); apply(); });
    $("none").addEventListener("click", () => { chosen.clear(); apply(); });
    apply(true);
  }
  /* Turns whatever was typed or pasted into a plain address, or says what's missing. */
  function read(text) {
    const typed = text.trim();
    if (!typed) return { problem: "Type a website first, like example.com." };
    let host = "";
    try { host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : "http://" + typed).hostname.replace(/\.$/, ""); } catch { /* not an address */ }
    if (/^[a-z0-9-]+$/.test(host)) return { problem: `Add an ending, like ${host}.com.` };
    const fine = host.length <= 253 && /^([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?\.)+([a-z]{2,63}|xn--[a-z0-9-]+)$/.test(host);
    return fine ? { domain: host } : { problem: "That isn't a website address. Try something like example.com." };
  }
  function search({ go }) {
    $("open-find").addEventListener("click", () => { $("find-help").textContent = ""; toggle("find"); if ($("find").open) $("find-text").select(); });
    $("find-text").addEventListener("input", () => { $("find-help").textContent = ""; });
    $("find-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const { domain, problem } = read($("find-text").value);
      if (problem) { $("find-help").textContent = problem; $("find-text").focus(); return; }
      $("find").close();
      go(domain);
    });
  }
  return { discoveries, filter, search, toggle };
})();
