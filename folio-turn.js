(() => {
  "use strict";
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const memory = "culture-atlas.fold.";
  const depth = url => {
    const end = new URL(url).pathname.replace(/\/$/, "").replace(/\.html$/, "");
    if (end.endsWith("/case-play")) return 2;
    return /\/(?:case|boards|(?:works|pairs)\/[^/]+)$/.test(end) ? 1 : 0;
  };
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (link.target && link.target !== "_self")) return;
    const url = new URL(link.href);
    const level = depth(url);
    if (preference.matches || url.origin !== location.origin || level <= depth(location.href)) return;
    const rectangle = event.detail ? null : link.getBoundingClientRect();
    const x = rectangle ? rectangle.left + rectangle.width / 2 : event.clientX;
    const y = rectangle ? rectangle.top + rectangle.height / 2 : event.clientY;
    try { sessionStorage.setItem(memory + level, JSON.stringify([x / innerWidth, y / innerHeight])); } catch {}
  });
  function reveal(event, attempt = 0) {
    if (preference.matches || document.hidden) return;
    const activation = window.navigation?.activation?.from?.url;
    const referral = !event.persisted && document.referrer;
    const from = activation && depth(activation) !== depth(location.href) ? activation : referral;
    if (!from || new URL(from).origin !== location.origin) return;
    const oldLevel = depth(from), level = depth(location.href);
    if (level === oldLevel) return;
    const sideways = Math.max(level, oldLevel) === 2;
    let fraction = 0.5;
    try {
      const saved = JSON.parse(sessionStorage.getItem(memory + Math.max(level, oldLevel)));
      if (Number.isFinite(saved?.[sideways ? 0 : 1])) fraction = saved[sideways ? 0 : 1];
    } catch {}
    let target;
    if (document.getElementById("interactive")) target = document.querySelector(".stage, .mp-stage");
    else if (document.getElementById("board-deck")) target = document.querySelector("#reader:not([hidden]) #sheet, #catalog:not([hidden]) .bd-stack");
    else if (document.getElementById("pages")) {
      if (document.getAnimations?.().some(animation => animation.animationName === "folio-ink-in" || animation.animationName === "folio-side-in")) return;
      const chapter = document.getElementById(document.body.dataset.work + "-" + document.querySelector("#read-step")?.textContent.split("/")[0].trim());
      target = chapter?.querySelector("img[data-plate]") || document.querySelector('.chapter > img[fetchpriority="high"]');
    } else if (location.hash === "#works") {
      const section = document.getElementById("works");
      target = section?.dataset.indexView === "proof"
        ? section.querySelector(".object-space")
        : section?.querySelector(".card[data-current] .photo");
    }
    const cut = Math.max(15, Math.min(85, Math.round(fraction * 100))) + "%";
    document.documentElement.style.setProperty("--folio-hinge", cut);
    const rectangle = target?.getBoundingClientRect();
    if (!rectangle?.width || rectangle.bottom < 0 || rectangle.top > innerHeight) {
      // Fragment restoration can complete after pageshow, especially on a tall contact sheet.
      if (attempt < 5) requestAnimationFrame(() => reveal(event, attempt + 1));
      return;
    }
    const coordinate = sideways ? (fraction * innerWidth - rectangle.left) / rectangle.width : (fraction * innerHeight - rectangle.top) / rectangle.height;
    const origin = Math.max(10, Math.min(90, Math.round(coordinate * 100))) + "%";
    target.style.setProperty("--folio-hinge", origin);
    target.dataset.folioArrival = sideways ? "side" : "spread";
    if (oldLevel > level) target.dataset.folioReturn = "";
    function clean() {
      delete target.dataset.folioArrival;
      delete target.dataset.folioReturn;
      target.style.removeProperty("--folio-hinge");
      target.removeEventListener("animationend", finish);
      target.removeEventListener("animationcancel", finish);
      window.removeEventListener("pagehide", clean);
    }
    function finish(e) { if (e.target === target && e.animationName.startsWith("folio-")) clean(); }
    target.addEventListener("animationend", finish);
    target.addEventListener("animationcancel", finish);
    window.addEventListener("pagehide", clean, {once:true});
  }
  addEventListener("pageshow", event => requestAnimationFrame(() => reveal(event)));
})();