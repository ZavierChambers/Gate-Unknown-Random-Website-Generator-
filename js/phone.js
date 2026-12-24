/* What makes it behave like an app on a phone: sheets that swipe away, a More
   sheet for the menu's extra buttons, the back button, and small vibrations. */
window.Phone = (() => {
  const $ = (id) => document.getElementById(id), touch = matchMedia("(pointer: coarse)").matches;
  const open = () => document.querySelector("dialog[open]");
  const buzz = (pattern) => { if (touch && navigator.vibrate) navigator.vibrate(pattern); };

  /* Swipe a sheet down by its handle or heading. */
  for (const sheet of document.querySelectorAll("dialog")) {
    const grab = Object.assign(document.createElement("i"), { className: "grab" });
    sheet.prepend(grab);
    let from = null, by = 0;
    const down = (e) => { if (e.target.closest("button") || matchMedia("(min-width: 761px)").matches) return; from = e.clientY; by = 0; sheet.style.transition = "none"; e.currentTarget.setPointerCapture(e.pointerId); };
    const move = (e) => { if (from === null) return; by = Math.max(0, e.clientY - from); sheet.style.transform = `translateY(${by}px)`; };
    const up = () => {
      if (from === null) return;
      from = null;
      sheet.style.transition = "transform .22s ease-out";
      if (by < 80) { sheet.style.transform = ""; return; }
      sheet.style.transform = "translateY(105%)";
      setTimeout(() => { sheet.close(); sheet.style.transform = sheet.style.transition = ""; }, 200);
    };
    for (const part of [grab, sheet.querySelector("header")]) {
      if (!part) continue;
      part.addEventListener("pointerdown", down);
      part.addEventListener("pointermove", move);
      part.addEventListener("pointerup", up);
      part.addEventListener("pointercancel", up);
    }
  }
  $("scrim").addEventListener("click", () => { const d = open(); if (d) d.close(); });

  /* More: stand-ins for the buttons that don't fit in the tab bar. */
  $("open-more").addEventListener("click", () => Panels.toggle("more"));
  for (const b of document.querySelectorAll("[data-press]")) b.addEventListener("click", () => {
    const real = $(b.dataset.press);
    if (b.dataset.press !== "sound") $("more").close();
    real.click();
    if (b.dataset.press === "sound") b.querySelector("span").textContent = real.textContent;
  });

  /* Back closes what's open, then leaves the planet, and only then the page. */
  function backButton(leavePlanet) {
    if (!touch) return;
    const guard = () => { if (!history.state || !history.state.gate) history.pushState({ gate: true }, ""); };
    addEventListener("pointerup", () => { if (!document.body.classList.contains("intro")) guard(); });
    addEventListener("popstate", () => { const d = open(); if (d) { d.close(); guard(); } else if (leavePlanet()) guard(); });
  }
  return { touch, buzz, backButton };
})();
