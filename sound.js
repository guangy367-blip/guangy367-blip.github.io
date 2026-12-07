(() => {
  "use strict";
  const controls = [...document.querySelectorAll("[data-music]")].map(control => {
    if (control.tagName !== "A") return control;
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-music","");
    button.append(...control.childNodes);
    control.replaceWith(button);
    return button;
  });
  if (!controls.length) return;
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = new URL("music-player.css?v=river-label4",document.currentScript?.src || location.href).href;
  document.head.append(style);

  const source = "https://music.163.com/song?id=32743519";
  const embed = "https://music.163.com/outchain/player?type=2&id=32743519&auto=1&height=32";
  const player = document.createElement("section");
  player.id = "official-song";
  player.className = "official-song";
  player.setAttribute("aria-label","江上清风游 · 变奏的梦想，网易云音乐播放器");
  player.tabIndex = -1;
  player.hidden = true;
  player.innerHTML = `<header class="song-label">
    <span class="song-disc" aria-hidden="true"></span>
    <a class="song-source" tabindex="0" target="_blank" rel="noopener noreferrer" aria-label="在网易云音乐打开《江上清风游》· 变奏的梦想">
      <strong>江上清风游</strong><span>网易云 <i aria-hidden="true">↗</i></span>
    </a>
    <button class="song-compact" type="button" aria-label="收起播放器">收起</button>
    <button class="song-stop" type="button" aria-label="停止音乐并关闭播放器">停止</button>
  </header><div class="song-frame"></div>`;
  player.querySelector(".song-source").href = source;
  document.body.append(player);
  const frameSlot = player.querySelector(".song-frame");

  // The cover and footer already have controls. The reading bar keeps the same
  // player within reach through the rest of the page, without a floating badge.
  const bar = document.querySelector(".reading-actions");
  let reveal;
  if (bar) {
    reveal = document.createElement("button");
    reveal.type = "button";
    reveal.className = "song-reveal";
    reveal.innerHTML = '<span class="song-disc" aria-hidden="true"></span>';
    reveal.hidden = true;
    bar.prepend(reveal);
    controls.push(reveal);
  }

  let opener = null, openedAt = 0;
  function isOpen() { return !player.hidden && !player.inert; }
  function paint() {
    for (const control of controls) {
      const label = player.hidden ? "打开《江上清风游》官方播放器" : isOpen() ? "收起音乐播放器" : "展开《江上清风游》播放器";
      control.removeAttribute("aria-pressed");
      control.setAttribute("aria-controls",player.id);
      control.setAttribute("aria-expanded",String(isOpen()));
      control.setAttribute("aria-label",label);
      control.title = label;
      const copy = control.querySelector(".music-label");
      if (copy) copy.textContent = isOpen() ? "收起音乐" : "音乐";
    }
    if (reveal) reveal.hidden = player.hidden;
  }
  function restoreFocus() {
    if (opener === reveal && reveal.hidden) bar.querySelector("a")?.focus({preventScroll:true});
    else if (opener?.isConnected) opener.focus({preventScroll:true});
  }

  function place() {
    if (!isOpen() || !opener) return;
    const root = document.documentElement;
    const areaW = root.clientWidth, areaH = window.innerHeight;
    const {width,height} = player.getBoundingClientRect();
    const anchor = opener.getBoundingClientRect();
    const margin = 10;
    const clamp = (n,max) => Math.max(margin,Math.min(n,max-margin));
    const selectors = ".cover-nav a,.cover-nav button,.print-sheet,.print-commission,.branch-note,.cover-heading h1,.cover-subtitle,.cover-enter,.film-cue,.camera-switch button,.reading-place a,.reading-actions a,.reading-actions button,footer a,footer button";
    const obstacles = [...document.querySelectorAll(selectors)].filter(n=>!n.closest("[inert],[hidden]")).map(n=>({
      rect:n.getBoundingClientRect(),weight:n.matches(".cover-heading h1,.cover-subtitle") ? .1 : 10
    })).filter(({rect:r})=>r.width && r.height && r.top<areaH && r.bottom>0);
    const xs = new Set([anchor.right-width,margin,areaW-width-margin,...obstacles.flatMap(({rect:r})=>[r.left-width-6,r.right+6])].map(x=>clamp(x,areaW-width)));
    const ys = new Set([anchor.bottom+6,anchor.top-height-6,margin,areaH-height-margin,...obstacles.flatMap(({rect:r})=>[r.top-height-6,r.bottom+6])].map(y=>clamp(y,areaH-height)));
    let best;
    for (const x of xs) for (const y of ys) {
      const overlap = obstacles.reduce((total,{rect:r,weight})=>{
        const w=Math.max(0,Math.min(x+width,r.right+3)-Math.max(x,r.left-3));
        const h=Math.max(0,Math.min(y+height,r.bottom+3)-Math.max(y,r.top-3));
        return total+w*h*weight;
      },0);
      const gapX=Math.max(0,anchor.left-x-width,x-anchor.right);
      const gapY=Math.max(0,anchor.top-y-height,y-anchor.bottom);
      const score=overlap*10+gapX+gapY;
      if (!best || score<best.score) best={x,y,score};
    }
    player.style.left=best.x+"px";
    player.style.top=best.y+"px";
  }

  function stop(focus=false) {
    if (player.hidden) return;
    player.hidden = true;
    player.inert = true;
    frameSlot.replaceChildren();
    paint();
    if (focus) restoreFocus();
    opener = null;
  }
  function collapse(focus=false) {
    if (!isOpen()) return;
    player.inert = true;
    player.classList.add("is-compact");
    paint();
    if (focus) restoreFocus();
  }
  function open(control) {
    opener = control;
    if (player.hidden) {
      const frame = document.createElement("iframe");
      frame.width = "280";
      frame.height = "52";
      frame.title = "网易云音乐 · 江上清风游 · 变奏的梦想";
      frame.allow = "autoplay; encrypted-media";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.src = embed;
      frameSlot.append(frame);
    }
    player.hidden = false;
    player.inert = false;
    player.classList.remove("is-compact");
    paint();
    openedAt = window.scrollY;
    place();
    player.focus({preventScroll:true});
  }
  for (const control of controls) control.addEventListener("click",()=>isOpen()?collapse(true):open(control));
  player.querySelector(".song-compact").addEventListener("click",()=>collapse(true));
  player.querySelector(".song-stop").addEventListener("click",()=>stop(true));
  document.addEventListener("keydown",event=>{
    if (event.key==="Escape" && isOpen() && !document.querySelector("dialog[open]")) {event.preventDefault();collapse(true);}
  });
  document.addEventListener("pointerdown",event=>{
    if (!isOpen() || player.contains(event.target) || controls.some(n=>n.contains(event.target))) return;
    collapse();
  },{passive:true});
  window.addEventListener("scroll",()=>{
    if (isOpen() && Math.abs(window.scrollY-openedAt)>40) collapse();
  },{passive:true});
  window.addEventListener("resize",place,{passive:true});
  style.addEventListener("load",place,{once:true});
  window.addEventListener("pagehide",()=>stop());
  paint();
})();
