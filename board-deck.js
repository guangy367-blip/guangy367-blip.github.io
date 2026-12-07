(() => {
  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  window.mountBoardDeck = (host, projects) => {
    const desk = host?.querySelector(".bd-desk");
    if (!desk || desk.dataset.ready || !Array.isArray(projects)) return;
    const intro = desk.querySelector(".bd-intro");
    const counter = intro.querySelector(".bd-count");
    const category = counter.nextElementSibling;
    const title = intro.querySelector(".bd-title");
    const prompt = intro.querySelector(".bd-prompt");
    const open = intro.querySelector(".bd-open");
    const openText = open.firstElementChild;
    const stack = desk.querySelector(".bd-stack");
    const sheets = [...stack.querySelectorAll(".bd-sheet")];
    const picks = desk.querySelector(".bd-picks");
    const buttons = [...picks.querySelectorAll(".bd-pick")];
    const turn = desk.querySelector(".bd-turn");
    const works = sheets.map((sheet,index) => {
      const project = projects.find(item => item.id === sheet.dataset.project);
      const sample = project?.pages[Number(sheet.dataset.page)-1];
      return sample && {id:project.id, project, sample, title:buttons[index].textContent, prompt:sheet.dataset.prompt};
    });
    if (!works.length || works.some(work => !work)) return;
    desk.dataset.ready = "true";
    desk.setAttribute("aria-roledescription","轮播");

    [...turn.children].forEach((button,index) => {
      button.disabled = false;
      button.addEventListener("click",() => show(current + (index ? 1 : -1)));
    });
    let current = 0;
    let touchStart = null;
    let ignoreClickUntil = 0;
    const refine = [];
    const prints = [];
    let noteMotion = null;
    const reducedMotion = matchMedia("(prefers-reduced-motion:reduce)");
    for (const [i,work] of works.entries()) {
      const sheet = sheets[i];
      sheet.href = "#" + work.id;
      const print = sheet.querySelector(".bd-print");
      prints[i] = print.querySelector(".bd-full");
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
      sheet.addEventListener("click", event => {
        if (performance.now() < ignoreClickUntil || i !== current) {
          event.preventDefault();
          event.stopPropagation();
          if (performance.now() >= ignoreClickUntil) show(i);
        }
      });
      const pick = buttons[i];
      pick.setAttribute("role","button");
      pick.href = "#" + work.id;
      pick.addEventListener("click",event => { event.preventDefault(); show(i); });
      pick.addEventListener("keydown",event => {
        if (event.key === " ") { event.preventDefault(); show(i); }
      });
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
    show(0);
    if ("ResizeObserver" in window) new ResizeObserver(() => {
      prints.forEach((image,i) => {
        const width = sheets[i].querySelector(".bd-print").clientWidth;
        if (width && image) image.sizes = width + "px";
      });
    }).observe(stack);
  };
})();
