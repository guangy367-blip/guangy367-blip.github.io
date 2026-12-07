(() => {
  "use strict";
  const reel = document.getElementById("cover-reel");
  const stage = reel?.querySelector("#top");
  if (!stage) return;
  const acts = [...stage.querySelectorAll("[data-shot]")];
  const controls = [...stage.querySelectorAll("[data-lens]")];
  const branch = stage.querySelector(".cover-track");
  const branchBox = branch.parentElement;
  const heading = stage.querySelector(".cover-heading");
  const entry = stage.querySelector(".cover-entry");
  const paper = stage.querySelector(".film-lanyard");
  const portraitBox = stage.querySelector(".portrait-composition");
  const portrait = portraitBox.querySelector(".portrait-surface");
  const photo = portrait.querySelector(".intro-portrait");
  const thread = portrait.querySelector(".intro-thread");
  const name = stage.querySelector(".cv-nameplate");
  const details = [...stage.querySelectorAll(".cv-kicker,.cv-social,.cv-column")];
  const cue = stage.querySelector(".film-cue");
  const hint = cue.querySelector(".film-hint");
  const gauge = cue.querySelector(".film-meter i");
  const reader = stage.querySelector(".camera-reader");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const clamp = n => Math.max(0, Math.min(1, n));
  function ease(t, start, end) {
    const x = clamp((t-start)/(end-start));
    return x*x*(3-2*x);
  }
  let measured = false;
  let top = 0, travel = 1, height = 1, dx = 0, dy = 0;
  let scrollProgress = 0, position = 0, target = 0, active = -1;
  let frame = 0, previousTime = 0, settling = 0, held = false;
  let latch = null, latchPoint = 0, goingDown = true;
  function reading(index) {
    if (index === active) return;
    active = index;
    stage.dataset.camera = controls[index].dataset.lens;
    controls.forEach((button,i) => button.setAttribute("aria-pressed", String(i === index)));
    acts.forEach((act,i) => {act.inert = i !== index; act.setAttribute("aria-hidden", String(i !== index));});
    hint.textContent = index ? "进入作品集" : "向下浏览";
    reader.textContent = "个人序章 · " + controls[index].textContent;
  }
  function render(p) {
    const index = p < .49 ? 0 : 1;
    const q = reduced.matches ? index : p;
    reading(index);
    acts[0].style.visibility = q < .68 ? "visible" : "hidden";
    acts[1].style.visibility = q > .19 ? "visible" : "hidden";

    // Both photographs contain the same red thread. Move their knots along
    // a shared curve in stage coordinates, preserving each image's proportions.
    const transit = ease(q,.065,.80);
    const x = dx*transit;
    const y = dy*transit-Math.sin(transit*Math.PI)*height*.042;
    if (q < .68) {
      const away = ease(q,.04,.44);
      heading.style.opacity = (1-ease(q,.12,.41)).toFixed(3);
      heading.style.transform = `translate3d(${-3*away}vw,${-6*away}svh,0)`;
      entry.style.opacity = (1-ease(q,.10,.39)).toFixed(3);
      entry.style.transform = `translateY(${-2.5*away}svh)`;
      branch.style.opacity = (1-ease(q,.37,.67)).toFixed(3);
      branch.style.transform = `translate3d(${x}px,${y}px,0) rotate(${-3.5*transit}deg) scale(${1+.23*transit})`;
    }
    const lift = ease(q,.04,.49);
    paper.inert = lift > .82;
    paper.style.visibility = lift > .999 ? "hidden" : "visible";
    if (lift < 1) paper.style.transform = `translateY(${-102*lift}%)`;

    if (q > .19) {
      const reveal = ease(q,.28,.60);
      portrait.style.transform = `translate3d(${x-dx}px,${y-dy}px,0) scale(${1+.17*(1-transit)})`;
      photo.style.opacity = reveal.toFixed(3);
      portrait.style.setProperty("--portrait-tools", ease(q,.58,.78).toFixed(3));
      thread.style.opacity = (ease(q,.19,.40)*(1-ease(q,.52,.67))).toFixed(3);
      const signature = ease(q,.31,.62);
      name.style.opacity = signature.toFixed(3);
      name.style.transform = `translateY(${5*(1-signature)}svh)`;
      details.forEach((item,i) => {
        const start = .40+i*.028;
        const amount = ease(q,start,start+.31);
        item.style.opacity = amount.toFixed(3);
        item.style.transform = `translateY(${4.5*(1-amount)}svh)`;
      });
    }
    gauge.style.transform = "scaleX("+(.065+.935*p).toFixed(3)+")";
    window.dispatchEvent(new CustomEvent("film-progress", {detail:{progress:p}}));
  }
  function animate(time) {
    frame = 0;
    const dt = previousTime ? Math.min(64,time-previousTime) : 16;
    position += (target-position)*(1-Math.exp(-dt/(latch === null ? 60 : 116)));
    if (Math.abs(target-position) < .0005) position = target;
    render(position);
    previousTime = position === target ? 0 : time;
    if (position !== target) frame = requestAnimationFrame(animate);
  }
  function drive(value, instant) {
    target = value;
    if (instant || reduced.matches) {
      cancelAnimationFrame(frame);
      frame = previousTime = 0;
      position = target;
      render(position);
    } else if (!frame && position !== target) frame = requestAnimationFrame(animate);
  }
  function finishGesture() {
    clearTimeout(settling);
    if (held || document.hidden || reduced.matches || latch !== null ||
        scrollProgress <= .025 || scrollProgress >= .95) return;
    // Finish the camera move when the visitor releases a wheel or finger.
    // The document's scroll position and native overscroll never change.
    latch = scrollProgress >= (goingDown ? .23 : .67) ? 1 : 0;
    latchPoint = scrollProgress;
    drive(latch,false);
  }
  function readScroll(instant = false) {
    if (!measured) return;
    const next = clamp((window.scrollY-top)/travel);
    if (!instant && next === scrollProgress) return;
    const delta = next-scrollProgress;
    if (Math.abs(delta) > .001) goingDown = delta > 0;
    scrollProgress = next;
    if (instant || next === 0 || next === 1) latch = null;
    if (latch === 1) {
      latchPoint = Math.max(latchPoint,next);
      if (next < latchPoint-.065) latch = null;
    } else if (latch === 0) {
      latchPoint = Math.min(latchPoint,next);
      if (next > latchPoint+.065) latch = null;
    }
    clearTimeout(settling);
    drive(latch ?? next, instant || window.scrollY >= top+travel+height);
    if (!instant && !held && next>0 && next<1) settling = setTimeout(finishGesture,210);
  }
  function measure() {
    // Read neutral geometry only when the layout changes, never on scroll.
    measured = true;
    const b = branchBox.getBoundingClientRect();
    const r = portraitBox.getBoundingClientRect();
    const scale = Math.min(r.width/1118,r.height/1349);
    const wristX = (r.width-1118*scale)/2+638*scale;
    const wristY = r.height-1349*scale+835*scale;
    branch.style.transformOrigin = "55% 52%";
    portrait.style.transformOrigin = wristX+"px "+wristY+"px";
    dx = r.left+wristX-b.left-b.width*.55;
    dy = r.top+wristY-b.top-b.height*.52;
    height = stage.offsetHeight;
    top = reel.getBoundingClientRect().top+window.scrollY;
    travel = Math.max(1,reel.offsetHeight-height);
    readScroll(true);
  }
  function jump(i) {
    latch = null;
    window.scrollTo({top:top+i*travel, behavior:reduced.matches?"instant":"smooth"});
  }
  controls.forEach((control,i) => {
    control.addEventListener("click", () => jump(i));
    control.addEventListener("keydown", e => {
      const keys = {ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1};
      if (!(e.key in keys)) return;
      e.preventDefault();
      controls[keys[e.key]].focus({preventScroll:true});
      jump(keys[e.key]);
    });
  });
  cue.addEventListener("click", e => {
    if (active === 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    jump(1);
  });
  reel.classList.add("film-ready");
  if ("ResizeObserver" in window) {
    const layout = new ResizeObserver(measure);
    layout.observe(reel);
    layout.observe(portraitBox);
  } else {
    requestAnimationFrame(measure);
    window.addEventListener("resize",measure,{passive:true});
  }
  window.addEventListener("scroll", () => readScroll(), {passive:true});
  window.addEventListener("touchstart", () => {held=true;clearTimeout(settling);}, {passive:true});
  function released() {held=false;clearTimeout(settling);settling=setTimeout(finishGesture,210);}
  window.addEventListener("touchend", released, {passive:true});
  window.addEventListener("touchcancel", released, {passive:true});
  window.addEventListener("pageshow", event => {if (event.persisted) measure();});
  reduced.addEventListener("change", measure);
})();