(() => {
  "use strict";
  const bar = document.querySelector("#reader .paging");
  const sheet = document.querySelector("#sheet");
  const art = document.querySelector("#art");
  if (!bar || !art || !sheet) return;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");

  function element(type, name, text) {
    const node = document.createElement(type);
    node.className = name;
    if (text) node.textContent = text;
    return node;
  }

  const toggle = element("button", "br-open", "选页");
  toggle.type = "button";
  toggle.setAttribute("aria-label", "打开缩略图选页");
  toggle.setAttribute("aria-haspopup", "dialog");
  toggle.setAttribute("aria-controls", "br-index");
  bar.querySelector("div").before(toggle);

  const dialog = element("dialog", "br-dialog");
  dialog.id = "br-index";
  dialog.setAttribute("aria-labelledby", "br-index-title");
  const header = element("header", "br-head");
  const heading = element("div", "br-heading");
  const title = element("h2", "", "展板总览");
  const subtitle = element("p", "br-subtitle");
  title.id = "br-index-title";
  heading.append(title, subtitle);
  const close = element("button", "br-close", "关闭");
  close.type = "button";
  header.append(heading, close);
  const scroll = element("div", "br-scroll");
  dialog.append(header, scroll);
  document.body.append(dialog);
  let project = null;
  let navigate = null;
  let index = 0;
  let direction = 0;
  let painted = false;
  let animation = null;
  let cells = [];
  let drag = null;
  let chapters = null;
  const num = n => String(n + 1).padStart(2, "0");

  function chapterStart(page) {
    return page.title?.endsWith(" · 角色故事");
  }

  function makeChoices() {
    scroll.replaceChildren();
    cells = [];
    const grouped = project.pages.some(chapterStart);
    const groups = [];
    let grid;
    for (const [i, page] of project.pages.entries()) {
      const boundary = grouped && (chapterStart(page) || i === project.pages.length-1);
      if (!i || boundary) {
        const section = element("section", "br-section");
        if (grouped) {
          const label = i === 0 ? "封面" : i === project.pages.length-1 ? "尾页" : page.title.split(" · ")[0];
          section.append(element("h3", "", label));
          groups.push({ index:i, label, section });
        }
        grid = element("div", "br-pages");
        section.append(grid);
        scroll.append(section);
      }
      const button = element("button", "br-cell");
      button.type = "button";
      button.setAttribute("aria-label", "第 " + (i+1) + " 页，" + page.title);
      const frame = element("span", "br-frame");
      const image = new Image();
      image.alt = "";
      image.draggable = false;
      image.loading = "lazy";
      image.decoding = "async";
      image.src = page.thumb || page.src.replace(/\/([^/]+)$/, "/thumb/$1");
      frame.append(image);
      const label = element("span", "br-label");
      const pageTitle = grouped && page.title.includes(" · ") ? page.title.split(" · ").at(-1) : page.title;
      label.append(element("b", "", num(i)), element("span", "", pageTitle));
      button.append(frame,label);
      button.addEventListener("click", () => {
        dialog.close();
        navigate(i);
      });
      grid.append(button);
      cells.push(button);
    }
    chapters?.remove();
    chapters = null;
    if (groups.length) {
      chapters = element("label", "br-chapters", "跳至");
      const select = document.createElement("select");
      select.setAttribute("aria-label", "跳至角色或封面");
      for (const g of groups) select.add(new Option(g.label, String(g.index)));
      select.addEventListener("change", () => {
        const chosen = groups[select.selectedIndex];
        scroll.scrollTo({top:chosen.section.offsetTop,behavior:"instant"});
        cells[chosen.index].focus({preventScroll:true});
      });
      chapters.append(select);
      header.insertBefore(chapters,close);
    }
  }

  function markCurrent() {
    cells.forEach((button,i) => {
      if (i === index) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (chapters) {
      const select = chapters.querySelector("select");
      const nearest = [...select.options].filter(o => Number(o.value) <= index).at(-1);
      if (nearest) select.value = nearest.value;
    }
  }

  toggle.addEventListener("click", () => {
    if (!project) return;
    subtitle.textContent = project.title + " · " + project.pages.length + " 页";
    if (!cells.length) makeChoices();
    markCurrent();
    dialog.showModal();
    document.body.classList.add("br-modal-open");
    const current = cells[index];
    if (current) {
      const delta = current.getBoundingClientRect().top-scroll.getBoundingClientRect().top;
      scroll.scrollTop += delta-scroll.clientHeight*.38;
      current.focus({preventScroll:true});
    }
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => document.body.classList.remove("br-modal-open"));
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  for (const type of ["contextmenu","dragstart"]) {
    dialog.addEventListener(type, e => { if(e.target.closest(".br-cell")) e.preventDefault(); });
  }
  dialog.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.stopPropagation();
    const i = cells.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    cells[Math.max(0,Math.min(cells.length-1,i+(e.key==="ArrowLeft"?-1:1)))].focus();
  });

  function resetGesture() {
    const id = drag?.id;
    drag = null;
    if (id != null && art.hasPointerCapture(id)) art.releasePointerCapture(id);
    art.style.removeProperty("translate");
    delete art.dataset.pull;
  }
  art.addEventListener("pointerdown", e => {
    if (!project || project.pages.length < 2 || !e.isPrimary || e.button !== 0) return;
    resetGesture();
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, locked:false };
    if(e.pointerType==="mouse") art.setPointerCapture(e.pointerId);
  });
  art.addEventListener("pointermove", e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.locked) {
      if (Math.max(Math.abs(dx),Math.abs(dy)) < 10) return;
      if (Math.abs(dx) < Math.abs(dy)*1.35) {resetGesture();return;}
      drag.locked = true;
      art.setPointerCapture(e.pointerId);
      art.dataset.pull = "";
      animation?.cancel();
    }
    if (!reduced.matches) art.style.translate = (26*Math.tanh(dx/130)).toFixed(2)+"px 0";
  });
  art.addEventListener("pointerup", e => {
    if (!drag || e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    const threshold=Math.min(72,Math.max(38,art.clientWidth*.09));
    const next=index+(dx<0?1:-1);
    const advance=drag.locked && Math.abs(dx)>threshold && Math.abs(dx)>Math.abs(dy)*1.25;
    resetGesture();
    if (advance && project && next>=0 && next<project.pages.length) navigate(next);
  });
  for (const event of ["pointercancel","lostpointercapture"]) art.addEventListener(event, e => {
    if(drag?.id===e.pointerId) resetGesture();
  });
  window.addEventListener("blur",resetGesture);

  window.boardReaderPages = (next, goTo) => {
    navigate = goTo;
    if (next?.id === project?.id) return;
    resetGesture();
    animation?.cancel();
    painted=false;
    direction=0;
    index=0;
    project=next;
    if(dialog.open) dialog.close();
    cells=[];
    scroll.replaceChildren();
    chapters?.remove();chapters=null;
  };
  window.boardReaderCurrent = i => {
    direction = Math.sign(i-index);
    index = i;
    if(dialog.open) markCurrent();
  };
  window.boardReaderPainted = () => {
    animation?.cancel();
    if(painted && direction && !reduced.matches && art.animate) {
      animation=art.animate([
        {opacity:.76,transform:"translateX("+direction*15+"px)"},
        {opacity:1,transform:"translateX(0)"}
      ], {duration:270,easing:"cubic-bezier(.16,.8,.24,1)"});
    }
    painted=true;
    direction=0;
  };
})();
