(() => {
  "use strict";
  const work = document.getElementById("works");
  const room = document.getElementById("workshop-room");
  if (!work || !room) return;
  const links = [...work.querySelectorAll(".press-edition")];
  const status = work.querySelector("#press-status");
  const open = work.querySelector("#press-open");
  const archive = work.querySelector("#press-archive");
  const editions = new Map(links.map(link => [link.dataset.key, {
    key: link.dataset.key,
    title: link.textContent.trim(),
    pages: Number(link.dataset.pages),
    href: link.getAttribute("href"),
    image: "media/index-object-" + link.dataset.key + "-s.webp"
  }]));
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const navType = performance.getEntriesByType("navigation")[0]?.type;
  const state = history.state || {};
  const restored = navType === "reload" || navType === "back_forward";
  const linked = location.hash === "#works" ? new URLSearchParams(location.search).get("work") : null;
  let requested = (restored && state.pressKey) || linked || "monkey";
  let current = editions.get(requested) || editions.get("monkey");
  const source = document.referrer ? new URL(document.referrer) : null;
  const fromWork = linked && source?.origin === location.origin && /\/(?:works\/|case\.html|boards(?:\.html|\/))/.test(source.pathname);
  const resumeDone = Boolean((restored && state.pressKey === requested && state.printFinished) || fromWork);
  let stage, frame = 0, previous = 0, prepared = false, visible = false, version = 0;
  let progress = resumeDone ? 1 : 0;
  const duration = 3350;

  function mark(phase) {
    if (work.dataset.state === phase && work.dataset.statusKey === current.key) return;
    work.dataset.statusKey = current.key;
    work.dataset.state = phase;
    const labels = {
      waiting: "打印台待命", loading: "准备打印", homing: "喷头就位",
      printing: "逐行打印", parking: "喷头归位", finished: "打印完成", failed: "可直接查看作品"
    };
    status.textContent = current.title + " · " + labels[phase];
    open.hidden = phase !== "finished" && phase !== "failed";
    room.setAttribute("aria-label", current.title + "，" + labels[phase]);
    if (!open.hidden) remember(false);
  }
  function remember(position) {
    const patch = {pressKey: current.key, printFinished: progress >= 1 && prepared};
    if (position) Object.assign(patch, {
      pavilionIntroDone: true, workshopReturnY: scrollY, workshopReturnW: innerWidth
    });
    history.replaceState({...history.state, ...patch}, "");
  }
  function selectUI() {
    work.dataset.edition = current.key;
    links.forEach(link => {
      if (link.dataset.key === current.key) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    archive.value = current.archive ? current.key : "";
    open.href = current.href;
    open.setAttribute("aria-label", "查看作品《" + current.title + "》");
    open.hidden = true;
    room.removeAttribute("data-object-under-pointer");
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
  }
  function draw() {
    stage.render(progress);
    mark(progress >= 1 ? "finished" : progress < .137 ? "homing" : progress < .908 ? "printing" : "parking");
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || !prepared) {previous = 0; return;}
    if (previous) progress = Math.min(1, progress + (now - previous) / duration);
    previous = now;
    draw();
    if (progress < 1) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (!visible || document.hidden) {pause(); return;}
    if (!stage || !prepared) return;
    if (reduced.matches) progress = 1;
    draw();
    if (progress < 1 && !frame) frame = requestAnimationFrame(tick);
  }
  async function prepare() {
    const ticket = ++version;
    prepared = false;
    pause();
    if (!stage || !visible) return;
    mark("loading");
    try {
      await stage.load(current, progress);
      if (ticket !== version) return;
      prepared = true;
      wake();
    } catch {
      if (ticket === version) mark("failed");
    }
  }
  function choose(key, completed = false) {
    const edition = editions.get(key);
    if (!edition) return;
    if (edition === current && work.dataset.state !== "failed") return;
    current = edition;
    progress = completed ? 1 : 0;
    requested = key;
    selectUI();
    prepare();
  }
  function inspect() {
    if (progress < 1 || !prepared) return;
    remember(true);
    location.assign(current.href);
  }
  links.forEach(link => link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    choose(link.dataset.key);
  }));
  open.addEventListener("click", () => remember(true));
  archive.addEventListener("change", () => {if (archive.value) choose(archive.value);});
  function setVisible(on) {
    if (visible === on) return;
    visible = on;
    stage?.setVisible(on);
    if (on && !prepared) prepare();
    else wake();
  }
  // Start once the visitor can see the bed. Keep an ongoing pass mounted
  // while any substantial part of the machine is still in view.
  new IntersectionObserver(([entry]) => {
    const minimum = visible ? .12 : .62;
    setVisible(entry.isIntersecting && entry.intersectionRatio >= minimum);
  }, {threshold:[0,.12,.62]}).observe(room);
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);
  window.addEventListener("pagehide", pause);
  window.addEventListener("pageshow", event => {
    if (event.persisted) {wake(); return;}
    if (navType === "back_forward" && Number.isFinite(state.workshopReturnY) && Math.abs(state.workshopReturnW - innerWidth) < 4) {
      requestAnimationFrame(() => requestAnimationFrame(() => scrollTo({top:state.workshopReturnY,behavior:"instant"})));
    }
  });
  selectUI();
  window.portfolioPress = {
    get edition(){return current;},
    get progress(){return progress;},
    get making(){return prepared && progress < 1;},
    get pickPoint(){return prepared && progress >= 1 ? stage.pickPoint() : null;},
    inspect,
    connect(controller) {
      stage = controller;
      stage.setVisible(visible);
      prepare();
    }
  };
  import("./press-archive.js").then(({archiveEditions}) => {
    for (const item of archiveEditions) {
      if (editions.has(item.key)) continue;
      editions.set(item.key, {...item, archive:true});
      archive.add(new Option(item.title,item.key));
    }
    archive.disabled = false;
    archive.closest("label").hidden = false;
    if (requested !== current.key) choose(requested, resumeDone);
  }).catch(() => {});
})();