// One deliberate gesture starts the two camera moves. Scrolling belongs to the
// document again as soon as the reading shot has landed.
(() => {
  function init() {
    const home = document.querySelector("#top");
    const profile = document.querySelector("#press-profile");
    if (!home || !profile) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let phase, frame = 0, started = 0, anchorY = 0, touch = null, loadingTimer = 0;
    let lastWheel = -Infinity, lastDelta = 0, residual = false, wheelOpening = false;
    let seen = Boolean(history.state?.pavilionIntroDone);
    const isCover = hash => !hash || hash === "#top" || hash === "#cover-reel";
    const playing = () => phase === "moving" || phase === "author" || phase === "reframe";
    const onCover = () => home.getBoundingClientRect().top >= -12;
    const clamp = n => Math.min(1, Math.max(0, n));
    const ease = n => n * n * (3 - 2 * n);

    function setCamera(value) {
      if (window.pavilionCameraPosition === value) return;
      window.pavilionCameraPosition = value;
      window.pavilionCamera?.(value);
    }
    function setPhase(value) {
      if (phase === value) return;
      phase = home.dataset.introPhase = value;
      profile.inert = value !== "profile";
    }
    function finish({remember = true, focus = false} = {}) {
      cancelAnimationFrame(frame);
      clearTimeout(loadingTimer);
      window.removeEventListener("pavilion:instrument-ready", roll);
      residual = playing() && wheelOpening;
      frame = 0;
      document.documentElement.removeAttribute("data-intro-playing");
      setCamera(2);
      setPhase("profile");
      if (remember && !seen) {
        seen = true;
        history.replaceState({...history.state, pavilionIntroDone:true}, "");
      }
      if (focus) document.querySelector("#cv-name")?.focus({preventScroll:true});
    }
    function animate(now) {
      const elapsed = now - started;
      if (elapsed >= 4200) { finish(); return; }
      if (elapsed >= 2600) {
        setPhase("reframe");
        setCamera(1 + ease(clamp((elapsed - 2600) / 1060)));
      } else {
        if (elapsed >= 1050) setPhase("author");
        setCamera(ease(clamp((elapsed - 150) / 1200)));
      }
      frame = requestAnimationFrame(animate);
    }
    function roll() {
      clearTimeout(loadingTimer);
      window.removeEventListener("pavilion:instrument-ready", roll);
      if (phase !== "moving") return;
      started = performance.now();
      frame = requestAnimationFrame(animate);
    }
    function start(input) {
      if (phase !== "waiting") return;
      wheelOpening = input === "wheel";
      anchorY = Math.max(0, scrollY + home.getBoundingClientRect().top);
      if (seen || reduced.matches) { finish(); return; }
      document.documentElement.setAttribute("data-intro-playing", "");
      setPhase("moving");
      if (home.dataset.instrument) roll();
      else {
        // A gesture can arrive while the GLB is in flight. Remember it and
        // start the real camera once the set is ready. Skip stays available.
        window.addEventListener("pavilion:instrument-ready", roll, {once:true});
        loadingTimer = setTimeout(roll, 4400);
      }
    }
    function exempt(target) {
      return target instanceof Element &&
        Boolean(target.closest("dialog[open],#cover-links,[role=dialog],textarea,input,select,[contenteditable=true]"));
    }
    function wheel(event) {
      if (event.ctrlKey || exempt(event.target) || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
      const now = event.timeStamp, delta = event.deltaY, gap = now - lastWheel;
      // During a costly frame browsers may coalesce an inertial stream. A
      // small, diminishing delta can still be its tail after a short silence.
      if (residual) {
        const freshStroke = delta < 0 || gap > 850 ||
          delta > Math.max(5, lastDelta * 1.4) ||
          (gap > 160 && delta >= Math.max(4, lastDelta * .97));
        if (freshStroke) residual = false;
      }
      lastWheel = now;
      lastDelta = Math.abs(delta);
      if (playing() || residual || (phase === "waiting" && delta > 0 && onCover())) {
        if (event.cancelable) event.preventDefault();
        start("wheel");
      }
    }
    window.addEventListener("wheel", wheel, {passive:false, capture:true});
    window.addEventListener("touchstart", event => {
      if (event.touches.length !== 1 || exempt(event.target)) { touch = null; return; }
      const point = event.touches[0];
      touch = {x:point.clientX, y:point.clientY, armed:phase === "waiting" && onCover(), held:playing()};
    }, {passive:true, capture:true});
    window.addEventListener("touchmove", event => {
      if (!touch || event.touches.length !== 1) return;
      const dy = touch.y - event.touches[0].clientY, dx = touch.x - event.touches[0].clientX;
      if (touch.armed && dy > 5 && dy > Math.abs(dx)) {
        touch.held = true;
        touch.armed = false;
        start("touch");
      }
      if ((touch.held || playing()) && event.cancelable) event.preventDefault();
    }, {passive:false, capture:true});
    for (const type of ["touchend","touchcancel"]) window.addEventListener(type, () => { touch = null; }, {passive:true});
    window.addEventListener("keydown", event => {
      if (exempt(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (playing() && event.key === "Escape") { event.preventDefault(); finish({focus:true}); return; }
      if (!["ArrowDown","PageDown"," "].includes(event.key) || event.shiftKey) return;
      if (event.key === " " && event.target.closest?.("button,a,summary")) return;
      if (playing() || (phase === "waiting" && onCover())) { event.preventDefault(); start("key"); }
    });

    function jump(hash) {
      if (isCover(hash)) {
        if (phase === "profile") { residual = false; setCamera(0); setPhase("waiting"); }
        return;
      }
      if (phase !== "profile") finish();
    }
    document.addEventListener("click", event => {
      const link = event.target.closest?.("a[href]");
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      if (url.hash === "#press-profile" || link.id === "intro-skip") {
        event.preventDefault();
        finish({focus:true});
        if (!onCover()) home.scrollIntoView({block:"start",behavior:"instant"});
      } else jump(url.hash);
    }, true);
    window.addEventListener("hashchange", () => jump(location.hash));
    window.addEventListener("scroll", () => {
      if (playing() && Math.abs(scrollY - anchorY) > 2) window.scrollTo({top:anchorY,behavior:"instant"});
    }, {passive:true});
    reduced.addEventListener("change", () => { if (reduced.matches && playing()) finish(); });
    if (seen || !isCover(location.hash) || scrollY > 32) finish({remember:false});
    else { setCamera(0); setPhase("waiting"); }
  }
  // The server-rendered cover can receive a wheel before unrelated deferred
  // scripts finish. Arm it as soon as the parser has created its profile.
  if (document.getElementById("press-profile")) init();
  else if (document.readyState === "loading") {
    const observer = new MutationObserver(() => {
      if (!document.getElementById("press-profile")) return;
      observer.disconnect();
      init();
    });
    observer.observe(document.documentElement,{childList:true,subtree:true});
  }
})();
