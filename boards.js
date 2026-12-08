(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  let projects = [];
  let search = () => [];
  let project = null;
  let currentPage = 0;
  let screenWidth = 0;
  let category = "全部";
  let generation = 0;
  let catalogMounted = false;
  let scrollSave = 0;
  let firstRoute = true;
  const reading = window.boardReadingMemory;
  const baseTitle = document.title;
  const pairSources = [...document.querySelectorAll("[data-pair-page]")];
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const covers = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const image = entry.target;
      image.src = image.dataset.cover;
      covers.unobserve(image);
    }
  },{rootMargin:"320px 0px"}) : null;
  for (const image of $("grid").querySelectorAll("img[data-cover]")) {
    if (covers) covers.observe(image);
    else {image.loading = "lazy"; image.src = image.dataset.cover;}
  }

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text != null) item.textContent = text;
    return item;
  }

  function address(id, page = 1) {
    return "#" + encodeURIComponent(id) + (page > 1 ? "/" + page : "");
  }

  function cardDestination(link) {
    const peek = Number(link.dataset.previewPage) || 0;
    const saved = Number(link.dataset.savedPage) || 0;
    link.href = address(link.dataset.project,peek || saved);
    const marker = link.querySelector(".saved-page");
    marker.hidden = !peek && !saved;
    marker.textContent = peek ? "翻阅第 " + peek + " 页" : saved ? "续读第 " + saved + " 页" : "";
  }

  function refreshReading() {
    const entries = reading.entries(projects);
    const latest = entries[0];
    $("resume-strip").hidden = !latest;
    if (latest) {
      const item = projects.find(candidate => candidate.id === latest.id);
      $("resume-work").dataset.project = item.id;
      $("resume-work").href = address(item.id,latest.page);
      $("resume-title").textContent = item.title;
      $("resume-page").textContent = "第 " + latest.page + " / " + item.pages.length + " 页";
      $("forget-work").setAttribute("aria-label","移除《" + item.title + "》的阅读记录");
    }
    const pages = new Map(entries.map(entry => [entry.id,entry.page]));
    for (const link of $("grid").querySelectorAll(".project[data-project]")) {
      link.dataset.savedPage = pages.get(link.dataset.project) || "";
      cardDestination(link);
    }
  }

  function showGrid() {
    covers?.disconnect();
    const query = $("query").value.trim();
    const matches = search(query);
    const entries = matches.filter(({item}) => category === "全部" || item.category === category);
    $("clear-query").hidden = !query;
    $("no-matches").hidden = entries.length > 0;
    if (!entries.length) {
      $("no-match-message").textContent = (category === "全部" ? "目录中" : "「" + category + "」中") + "没有找到“" + query + "”";
      $("reset-search").dataset.expand = String(matches.length > 0);
      $("reset-search").textContent = matches.length ? "在全部分类查看 " + matches.length + " 项结果" : "清除搜索";
    }
    const cards = entries.map(({item,page,detail}) => {
      const link = node("a", "project");
      link.href = address(item.id);
      link.dataset.project = item.id;
      const mount = node("div", "mount");
      const image = new Image();
      image.alt = "";
      image.draggable = false;
      image.decoding = "async";
      image.dataset.cover = item.cover || item.pages[0].src;
      if (covers) covers.observe(image);
      else {image.loading = "lazy";image.src = image.dataset.cover;}
      mount.append(image);
      const foot = node("div", "card-foot");
      foot.append(node("h2", "", item.title), node("span", "", item.pages.length + " 页"), node("small", "saved-page"));
      link.append(mount, foot, node("p", "card-category", item.category));
      const card = window.prepareBoardPeek?.(link, item) || link;
      if (!page) return card;
      const result = node("a","match-sheet");
      result.href = address(item.id,page);
      result.dataset.project = item.id;
      result.setAttribute("aria-label","翻至《" + item.title + "》第 " + page + " 页，" + detail);
      const arrow = node("i","","→");
      arrow.setAttribute("aria-hidden","true");
      result.append(node("span","match-page","第 " + page + " 页"),node("span","",detail),arrow);
      if (card !== link) { card.append(result);return card; }
      const group = node("article","board-peek");
      group.append(link,result);
      return group;
    });
    $("grid").replaceChildren(...cards);
    refreshReading();
    $("total").textContent = entries.length + (query ? " 项结果" : " 项作品");
    for (const button of $("filters").children) {
      button.setAttribute("aria-pressed", String(button.textContent === category));
    }
  }

  function makeFilters() {
    const names = ["全部", ...new Set(projects.map(item => item.category))];
    $("filters").replaceChildren(...names.map(name => {
      const button = node("button", "", name);
      button.type = "button";
      button.addEventListener("click", () => {category = name; showGrid(); saveCatalog(null);});
      return button;
    }));
  }
  function catalogSnapshot(link) {
    const kind = !link ? null : link.id === "resume-work" ? "resume"
      : link.matches(".match-sheet") ? "match" : link.closest("#board-deck") ? (link.matches(".bd-sheet") ? "sheet" : "featured") : "grid";
    return {
      category, query:$("query").value, y:scrollY, deck:document.querySelector(".bd-open")?.dataset.project,
      anchor:link && {id:link.dataset.project, kind, top:link.getBoundingClientRect().top}
    };
  }

  function saveCatalog(link) {
    history.replaceState({...history.state, boardCatalog:catalogSnapshot(link)}, "");
  }

  // Browsers snapshot a history entry before pagehide on reload. Save its
  // final scroll position separately, restricted to this exact tab entry.
  const reloadKey = "hxt.boards.catalog.v1";
  function initialCatalogState(initial) {
    if (!history.state?.boardVisit) {
      history.replaceState({...history.state,boardVisit:Math.random().toString(36).slice(2)},"");
    }
    if (initial && performance.getEntriesByType("navigation")[0]?.type === "reload") {
      try {
        const saved = JSON.parse(sessionStorage.getItem(reloadKey));
        if (saved?.visit === history.state.boardVisit) return saved.catalog;
      } catch { /* The history snapshot remains available. */ }
    }
    return history.state?.boardCatalog;
  }

  function restoreCatalog(state) {
    category = projects.some(item => item.category === state?.category) ? state.category : "全部";
    $("query").value = typeof state?.query === "string" ? state.query : "";
    showGrid();
    if (!state) return;
    const deck = [...document.querySelectorAll(".bd-sheet")];
    const slot = deck.findIndex(link => link.dataset.project === state.deck);
    if (slot >= 0 && document.querySelector(".bd-open")?.dataset.project !== state.deck) {
      document.querySelectorAll(".bd-pick")[slot]?.click();
    }
    const anchor = state.anchor;
    let target = null;
    if (anchor) {
      if (anchor.kind === "resume" && !$("resume-strip").hidden && $("resume-work").dataset.project === anchor.id) target = $("resume-work");
      if (anchor.kind === "featured") target = document.querySelector(".bd-open");
      if (anchor.kind === "sheet") target = deck[slot];
      if (anchor.kind === "match") target = [...$("grid").querySelectorAll(".match-sheet")].find(link => link.dataset.project === anchor.id);
      if (!target) target = [...$("grid").querySelectorAll(".project")].find(link => link.dataset.project === anchor.id);
      if (!target) target = $("index-title");
    }
    let y = Number.isFinite(state.y) ? state.y : 0;
    if (target && Number.isFinite(anchor.top)) {
      y = scrollY + target.getBoundingClientRect().top - Math.min(innerHeight - 40,anchor.top);
    }
    scrollTo({top:Math.max(0,y),behavior:"instant"});
    target?.focus({preventScroll:true});
  }

  function related(item) {
    const siblings = projects.filter(candidate => candidate.category === item.category);
    if (siblings.length < 2) return null;
    return siblings[(siblings.indexOf(item) + 1) % siblings.length];
  }
  function useReadingSize(entry) {
    return screenWidth > 0 && screenWidth < entry.width &&
      Math.ceil($("sheet").clientWidth * (devicePixelRatio || 1)) <= screenWidth;
  }
  async function drawPage() {
    const token = ++generation;
    const entry = project.pages[currentPage];
    const share = $("reader").querySelector("[data-share-view]");
    share.dataset.sharePath = "boards/read/" + project.id + ".html#p-" + (currentPage + 1);
    share.dataset.shareTitle = project.title + " · 第 " + (currentPage + 1) + " 页 · 何星霆";
    const image = new Image();
    const art = $("art");
    const compact = useReadingSize(entry);
    const changed = art.dataset.sheet !== entry.src;
    if (changed) {
      art.dataset.sheet = entry.src;
      art.width = compact ? screenWidth : entry.width;
      art.height = Math.round(art.width * entry.height / entry.width);
    }
    let complete = false;
    const draftTimer = changed && setTimeout(() => {
      if (token !== generation || complete) return;
      const draft = new Image();
      draft.onload = () => {
        if (token === generation && !complete) art.getContext("2d").drawImage(draft,0,0,art.width,art.height);
      };
      draft.src = entry.thumb || entry.src.replace(/\/([^/]+)$/, "/thumb/$1");
    },250);
    const label = project.title + " · 第 " + (currentPage + 1) + " 页";
    $("art").setAttribute("aria-label", label);
    $("art").setAttribute("aria-describedby",entry.note ? "caption note-copy" : "caption");
    window.boardReaderCurrent?.(currentPage);
    $("caption").textContent = entry.title || label;
    $("plate-note").hidden = !entry.note;
    $("note-copy").textContent = entry.note || "";
    const plateKey = project.id + "/" + (currentPage + 1);
    for (const link of pairSources) {
      if (link === document.activeElement && link.dataset.pairPage !== plateKey) $("page-select").focus({preventScroll:true});
      link.hidden = link.dataset.pairPage !== plateKey;
    }
    $("sheet").setAttribute("aria-busy", "true");
    $("page-select").selectedIndex = currentPage;
    $("prev").disabled = currentPage === 0;
    $("next").disabled = currentPage === project.pages.length - 1;
    $("status").textContent = "";
    $("retry").hidden = true;
    const nextWork = currentPage === project.pages.length - 1 && related(project);
    const exitLinks = $("reader").querySelector(".end-of-work");
    exitLinks.hidden = !nextWork;
    if (nextWork) {
      $("related-work").href = address(nextWork.id);
      $("related-work").querySelector("strong").textContent = nextWork.title;
    }
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => {
          if (compact && !image.src.endsWith("/" + entry.src)) {
            image.onerror = reject;
            image.src = entry.src;
          } else reject();
        };
        image.src = compact ? entry.src.replace(/\/([^/]+)$/, "/screen/$1") : entry.src;
      });
      if (token !== generation) return;
      complete = true;
      clearTimeout(draftTimer);
      $("art").width = image.naturalWidth;
      $("art").height = image.naturalHeight;
      const context = $("art").getContext("2d");
      context.drawImage(image, 0, 0);
      reading.mark(project,currentPage+1);
      window.boardReaderPainted?.();
      if (image.naturalWidth < entry.width && !useReadingSize(entry)) {
        requestAnimationFrame(() => {if (token === generation) drawPage();});
      }
    } catch {
      if (token !== generation) return;
      $("status").textContent = "本页暂时未能载入。";
      $("retry").hidden = false;
    } finally {
      if (token === generation) $("sheet").setAttribute("aria-busy","false");
    }
  }
  function goTo(index) {
    if (!project || index < 0 || index >= project.pages.length || currentPage === index) return;
    currentPage = index;
    history.replaceState(history.state, "", address(project.id,index+1));
    // Keep the new page's upper edge just beneath its controls after reading a tall sheet.
    const barY = $("sheet").getBoundingClientRect().top + scrollY - $("reader").querySelector("nav").offsetHeight - 10;
    if (scrollY > barY) scrollTo({top:barY, behavior:"instant"});
    drawPage();
  }
  function route() {
    const initial = firstRoute;
    firstRoute = false;
    clearTimeout(scrollSave);
    scrollSave = 0;
    let id = "";
    const [fragment, page] = location.hash.slice(1).split("/");
    try {id = decodeURIComponent(fragment);} catch {id = "";}
    project = projects.find(item => item.id === id) || null;
    $("reader").hidden = !project;
    $("catalog").hidden = Boolean(project);
    document.documentElement.classList.remove("board-opening-work");
    ++generation;
    $("status").textContent = "";
    $("retry").hidden = true;
    if (!project) {
      window.boardReaderPages?.(null, goTo);
      if (!catalogMounted) {
        window.mountBoardDeck?.($("board-deck"), projects);
        makeFilters();
        catalogMounted = true;
      }
      document.title = baseTitle;
      restoreCatalog(initialCatalogState(initial));
      return;
    }
    currentPage = Math.min(project.pages.length, Math.max(1, Number.parseInt(page,10) || 1)) - 1;
    document.title = project.title + " · 何星霆作品展板";
    $("back").textContent = history.state?.boardSearch ? "返回搜索结果" : "返回展板目录";
    $("category").textContent = project.category;
    $("project-title").textContent = project.title;
    $("page-select").replaceChildren(...project.pages.map((_, i) => new Option((i+1) + " / " + project.pages.length, String(i))));
    window.boardReaderPages?.(project, goTo);
    scrollTo({top:0, behavior:"instant"});
    $("project-title").focus({preventScroll:true});
    drawPage();
  }
  function primaryClick(event) {
    return !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }
  $("catalog").addEventListener("click", e => {
    const link = e.target.closest("a[data-project]");
    if (!catalogMounted || !link || !primaryClick(e)) return;
    e.preventDefault();
    saveCatalog(link);
    history.pushState({boardDepth:1,boardSearch:!!$("query").value.trim()}, "", link.hash);
    route();
  });
  $("related-work").addEventListener("click", e => {
    if (!primaryClick(e)) return;
    e.preventDefault();
    const depth = history.state?.boardDepth;
    history.pushState({boardDepth:Number.isInteger(depth) && depth > 0 ? depth + 1 : 0,boardSearch:history.state?.boardSearch}, "", e.currentTarget.hash);
    route();
  });
  $("forget-work").addEventListener("click", () => {
    reading.forget($("resume-work").dataset.project);
    refreshReading();
    if ($("resume-strip").hidden) $("index-title").focus({preventScroll:true});
  });
  $("grid").addEventListener("board-preview-page", e => cardDestination(e.target));
  function searchChanged() {
    showGrid();
    saveCatalog(null);
  }
  $("query").addEventListener("input",e => {if (!e.isComposing) searchChanged();});
  $("query").addEventListener("compositionend",searchChanged);
  function clearQuery() {
    $("query").value = "";
    searchChanged();
    $("query").focus({preventScroll:true});
  }
  $("clear-query").addEventListener("click",clearQuery);
  $("reset-search").addEventListener("click", () => {
    if ($("reset-search").dataset.expand !== "true") {clearQuery();return;}
    category = "全部";
    searchChanged();
    $("query").focus({preventScroll:true});
  });
  function backToCatalog(e) {
    if (!primaryClick(e)) return;
    e.preventDefault();
    const depth = history.state?.boardDepth;
    if (Number.isInteger(depth) && depth > 0) history.go(-depth);
    else {
      history.replaceState(null,"",location.pathname + location.search);
      route();
      $("index-title").scrollIntoView({block:"start",behavior:"instant"});
      $("index-title").focus({preventScroll:true});
    }
  }
  $("back").addEventListener("click",backToCatalog);
  document.querySelector(".catalog-return").addEventListener("click",backToCatalog);
  addEventListener("scroll", () => {
    if (!catalogMounted || project || scrollSave) return;
    scrollSave = setTimeout(() => {
      scrollSave = 0;
      if (!project) saveCatalog(null);
    },200);
  },{passive:true});
  addEventListener("pagehide", () => {
    if (catalogMounted && !project) {
      const catalog = catalogSnapshot(null);
      try { sessionStorage.setItem(reloadKey,JSON.stringify({visit:history.state?.boardVisit,catalog})); }
      catch { /* Browsing still works with storage disabled. */ }
    }
  });
  addEventListener("storage", event => {
    if (catalogMounted && !project && (!event.key || event.key === reading.key)) refreshReading();
  });
  addEventListener("pageshow", event => {
    if (event.persisted && catalogMounted && !project) refreshReading();
  });
  $("prev").addEventListener("click", () => goTo(currentPage - 1));
  $("next").addEventListener("click", () => goTo(currentPage + 1));
  $("page-select").addEventListener("change", e => goTo(Number(e.target.value)));
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!project || $("sheet").getAttribute("aria-busy") === "true" || !$("retry").hidden) return;
      const entry = project.pages[currentPage];
      if ($("art").width < entry.width && !useReadingSize(entry)) drawPage();
    },180);
  },{passive:true});
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {e.preventDefault();return;}
    if (!project || e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented || e.target.closest("select,input,textarea")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(currentPage + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
  for (const type of ["contextmenu","dragstart"]) {
    document.addEventListener(type, e => {if (e.target.closest?.(".project,#sheet,#board-deck img,#reader img")) e.preventDefault();});
  }
  window.addEventListener("hashchange", () => {if(projects.length) route();});
  async function loadCatalog() {
    try {
      const response = await fetch("boards/catalog.json?v=reading85");
      if (!response.ok) throw Error();
      const data = await response.json();
      projects = data.projects;
      screenWidth = Number(data.screenWidth) || 0;
      if (!projects.length) throw Error();
      search = window.makeBoardSearch(projects);
      $("query").disabled = false;
      route();
    } catch {
      document.documentElement.classList.remove("board-opening-work");
      $("status").textContent = "互动目录暂时未能载入，仍可翻阅上方展板。";
      $("retry").hidden = false;
    }
  }
  $("retry").addEventListener("click", () => project ? drawPage() : loadCatalog());
  loadCatalog();
})();
