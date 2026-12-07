(() => {
  const selections = [
    {id:"hearth-story", title:"一席炉火", page:5, position:"67% 50%", prompt:"跟着「趁热跑」穿过散台，认识守着这炉炭火的六只琉璃兽。"},
    {id:"gripping-system", title:"抓取系统", page:5, position:"62% 45%", prompt:"从一只握紧的手开始，看同一个动作怎样铺满整面展墙。"},
    {id:"elephant", title:"盲人摸象", page:1, position:"50% 2%", prompt:"象耳、象鼻和四条腿，闭上眼睛，你还能把它们拼回去吗？"},
    {id:"herd-motion", title:"群行", page:5, position:"52% 56%", prompt:"跟着桌历上的羊群走过草坡，看它们在下一页排成什么队形。"}
  ];

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  window.mountBoardDeck = (host, projects) => {
    if (!host || host.querySelector(".bd-desk") || !Array.isArray(projects)) return;
    const works = selections.map(selection => {
      const project = projects.find(item => item.id === selection.id);
      const page = project?.pages[selection.page - 1];
      return page && {...selection, project, sample:page};
    }).filter(Boolean);
    if (!works.length) return;
    const desk = element("section","bd-desk");
    desk.setAttribute("aria-label","精选作品样张");
    desk.setAttribute("aria-roledescription","轮播");
    const stage = element("div","bd-stage");
    const intro = element("div","bd-intro");
    const meta = element("p","bd-meta");
    const counter = element("span","bd-count");
    counter.setAttribute("aria-hidden","true");
    const category = element("span");
    meta.append(counter,category);
    const title = element("h2","bd-title");
    const prompt = element("p","bd-prompt");
    const open = element("a","bd-open");
    const openText = element("span");
    const arrow = element("span","bd-link-arrow","↗");
    arrow.setAttribute("aria-hidden","true");
    open.append(openText,arrow);
    intro.append(meta,title,prompt,open);
    const stack = element("div","bd-stack");
    const rail = element("div","bd-rail");
    const picks = element("div","bd-picks");
    picks.setAttribute("role","group");
    picks.setAttribute("aria-label","选一件作品");
    const turn = element("div","bd-turn");

    function stepButton(label, symbol, offset) {
      const button = element("button","bd-step",symbol);
      button.type = "button";
      button.setAttribute("aria-label",label);
      button.addEventListener("click",() => show(current + offset));
      return button;
    }
    turn.append(stepButton("上一件精选作品","←",-1),stepButton("下一件精选作品","→",1));
    let current = 0;
    let touchStart = null;
    let ignoreClickUntil = 0;
    const sheets = [];
    const buttons = [];
    const refine = [];
    const prints = [];
    let noteMotion = null;
    const reducedMotion = matchMedia("(prefers-reduced-motion:reduce)");
    for (const [i,work] of works.entries()) {
      const sheet = element("a","bd-sheet");
      sheet.href = "#" + work.id;
      sheet.dataset.project = work.id;
      sheet.dataset.slot = String(i);
      sheet.style.setProperty("--bd-crop",work.position);
      const print = element("span","bd-print");
      const thumbnail = element("img","bd-thumb");
      thumbnail.alt = work.title + " · " + work.sample.title;
      thumbnail.draggable = false;
      thumbnail.decoding = "async";
      thumbnail.fetchPriority = i === 0 ? "high" : "auto";
      thumbnail.src = work.sample.src.replace(/\/([^/]+)$/, "/thumb/$1");
      print.append(thumbnail);
      refine.push(() => {
        if (prints[i]) return;
        const full = element("img","bd-full");
        prints[i] = full;
        full.alt = "";
        full.draggable = false;
        full.decoding = "async";
        full.fetchPriority = "high";
        full.sizes = Math.max(1,print.clientWidth) + "px";
        full.onload = () => { if (!full.isConnected) print.append(full); };
        full.onerror = () => {
          if (!full.srcset) return;
          full.removeAttribute("srcset");
          full.src = work.sample.src;
        };
        const prefix = "boards/featured/" + work.id + "-";
        const sizes = [480,960,1440].map(width => prefix + width + ".webp " + width + "w");
        sizes.push(work.sample.src + " " + work.sample.width + "w");
        full.srcset = sizes.join(",");
        full.src = prefix + "960.webp";
      });
      sheet.append(print);
      sheet.addEventListener("click", event => {
        if (performance.now() < ignoreClickUntil || i !== current) {
          event.preventDefault();
          event.stopPropagation();
          if (performance.now() >= ignoreClickUntil) show(i);
        }
      });
      stack.append(sheet);
      sheets.push(sheet);
      const pick = element("button","bd-pick",work.title);
      pick.type = "button";
      pick.addEventListener("click",() => show(i));
      picks.append(pick);
      buttons.push(pick);
    }

    function show(index) {
      const previous = current;
      current = (index + works.length) % works.length;
      const work = works[current];
      refine[current]();
      counter.textContent = String(current + 1).padStart(2,"0") + " / " + String(works.length).padStart(2,"0");
      category.textContent = work.project.category;
      title.textContent = work.title;
      prompt.textContent = work.prompt;
      open.href = "#" + work.id;
      open.dataset.project = work.id;
      openText.textContent = "翻阅 " + work.project.pages.length + " 页展板";
      open.setAttribute("aria-label", "翻阅《" + work.title + "》" + work.project.pages.length + " 页展板");
      sheets.forEach((sheet, i) => {
        const slot = (i - current + works.length) % works.length;
        sheet.dataset.slot = String(slot);
        sheet.tabIndex = slot === 0 ? 0 : -1;
        sheet.setAttribute("aria-label",(slot === 0 ? "翻阅" : "切换至") + "《" + works[i].title + "》");
        sheet.setAttribute("aria-hidden",String(slot === 2));
        buttons[i].setAttribute("aria-pressed",String(i === current));
      });
      if (current !== previous && !reducedMotion.matches && intro.animate) {
        noteMotion?.cancel();
        noteMotion = intro.animate([{opacity:.3, transform:"translateY(6px)"},{opacity:1, transform:"translateY(0)"}],{duration:330,easing:"ease-out"});
      }
    }
    desk.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = {ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:works.length-1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      const focusPaper = event.target.closest(".bd-sheet");
      const focusPick = event.target.closest(".bd-pick");
      show(target);
      if (focusPaper) sheets[current].focus({preventScroll:true});
      if (focusPick) buttons[current].focus({preventScroll:true});
    });
    stack.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      touchStart = {x:event.clientX,y:event.clientY,id:event.pointerId};
    });
    stack.addEventListener("pointerup", event => {
      if (event.pointerId !== touchStart?.id) return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy)*1.35) return;
      ignoreClickUntil = performance.now() + 400;
      show(current + (dx < 0 ? 1 : -1));
    });
    stack.addEventListener("pointercancel",() => {touchStart = null;});
    for (const type of ["dragstart","contextmenu"]) stack.addEventListener(type,event => event.preventDefault());
    stage.append(intro,stack);
    rail.append(picks,turn);
    desk.append(stage,rail);
    host.append(desk);
    show(0);
    if ("ResizeObserver" in window) new ResizeObserver(() => {
      prints.forEach((image,i) => {
        const width = sheets[i].querySelector(".bd-print").clientWidth;
        if (width) image.sizes = width + "px";
      });
    }).observe(stack);
  };
})();
