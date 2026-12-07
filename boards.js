(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  let projects = [];
  let project = null;
  let currentPage = 0;
  let category = "全部";
  let generation = 0;
  let gridPosition = null;
  let lastLink = null;
  let catalogMounted = false;
  const baseTitle = document.title;

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text != null) item.textContent = text;
    return item;
  }

  function showGrid() {
    const words = $("query").value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    const entries = projects.filter(item => {
      const matchesCategory = category === "全部" || item.category === category;
      const searchable = (item.title + " " + item.category).toLocaleLowerCase();
      return matchesCategory && words.every(word => searchable.includes(word));
    });
    $("no-matches").hidden = entries.length > 0;
    const cards = entries.map(item => {
      const link = node("a", "project");
      link.href = "#" + encodeURIComponent(item.id);
      link.dataset.project = item.id;
      const mount = node("div", "mount");
      const image = new Image();
      image.alt = "";
      image.draggable = false;
      image.loading = "lazy";
      image.decoding = "async";
      image.src = item.cover || item.pages[0].src;
      mount.append(image);
      const foot = node("div", "card-foot");
      foot.append(node("h2", "", item.title), node("span", "", item.pages.length + " 页"));
      link.append(mount, foot, node("p", "card-category", item.category));
      return window.prepareBoardPeek?.(link, item) || link;
    });
    $("grid").replaceChildren(...cards);
    $("total").textContent = entries.length + " 项作品";
    for (const button of $("filters").children) {
      button.setAttribute("aria-pressed", String(button.textContent === category));
    }
  }

  function makeFilters() {
    const names = ["全部", ...new Set(projects.map(item => item.category))];
    $("filters").replaceChildren(...names.map(name => {
      const button = node("button", "", name);
      button.type = "button";
      button.addEventListener("click", () => {category = name; showGrid();});
      return button;
    }));
  }
  function pageHash(index) {
    return "#" + encodeURIComponent(project.id) + (index ? "/" + (index + 1) : "");
  }
  async function drawPage() {
    const token = ++generation;
    const entry = project.pages[currentPage];
    const image = new Image();
    const label = project.title + " · 第 " + (currentPage + 1) + " 页";
    $("art").setAttribute("aria-label", label);
    window.boardReaderCurrent?.(currentPage);
    $("caption").textContent = entry.title || label;
    $("sheet").setAttribute("aria-busy", "true");
    $("page-select").selectedIndex = currentPage;
    $("prev").disabled = currentPage === 0;
    $("next").disabled = currentPage === project.pages.length - 1;
    $("status").textContent = "";
    $("retry").hidden = true;
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = entry.src;
      });
      if (token !== generation) return;
      $("art").width = entry.width;
      $("art").height = entry.height;
      const context = $("art").getContext("2d");
      context.drawImage(image, 0, 0, entry.width, entry.height);
      window.boardReaderPainted?.();
    } catch {
      if (token !== generation) return;
      $("art").width = entry.width;
      $("art").height = entry.height;
      $("status").textContent = "本页暂时未能载入。";
      $("retry").hidden = false;
    } finally {
      if (token === generation) $("sheet").setAttribute("aria-busy","false");
    }
  }
  function goTo(index) {
    if (!project || index < 0 || index >= project.pages.length || currentPage === index) return;
    currentPage = index;
    history.replaceState(history.state, "", pageHash(index));
    // Keep the new page's upper edge just beneath its controls after reading a tall sheet.
    const barY = $("sheet").getBoundingClientRect().top + scrollY - $("reader").querySelector("nav").offsetHeight - 10;
    if (scrollY > barY) scrollTo({top:barY, behavior:"instant"});
    drawPage();
  }
  function route() {
    let id = "";
    const [fragment, page] = location.hash.slice(1).split("/");
    try {id = decodeURIComponent(fragment);} catch {id = "";}
    project = projects.find(item => item.id === id) || null;
    $("reader").hidden = !project;
    $("catalog").hidden = Boolean(project);
    ++generation;
    $("status").textContent = "";
    $("retry").hidden = true;
    if (!project) {
      window.boardReaderPages?.(null, goTo);
      if (!catalogMounted) {
        window.mountBoardDeck?.($("board-deck"), projects);
        makeFilters();
        showGrid();
        catalogMounted = true;
      }
      document.title = baseTitle;
      if (gridPosition !== null) {
        scrollTo({top:gridPosition, behavior:"instant"});
        if (lastLink?.isConnected) lastLink.focus({preventScroll:true});
      }
      gridPosition = null;
      return;
    }
    currentPage = Math.min(project.pages.length, Math.max(1, Number.parseInt(page,10) || 1)) - 1;
    document.title = project.title + " · 何星霆作品展板";
    $("category").textContent = project.category;
    $("project-title").textContent = project.title;
    $("page-select").replaceChildren(...project.pages.map((_, i) => new Option((i+1) + " / " + project.pages.length, String(i))));
    window.boardReaderPages?.(project, goTo);
    scrollTo({top:0, behavior:"instant"});
    $("project-title").focus({preventScroll:true});
    drawPage();
  }
  $("catalog").addEventListener("click", e => {
    const link = e.target.closest("a[data-project]");
    if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      gridPosition = scrollY;
      lastLink = link;
    }
  });
  $("query").addEventListener("input", showGrid);
  $("reset-search").addEventListener("click", () => {
    $("query").value = "";
    category = "全部";
    showGrid();
    $("query").focus({preventScroll:true});
  });
  $("back").addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (gridPosition !== null) history.back();
    else {history.replaceState(null, "", location.pathname + location.search); route();scrollTo(0,0);}
  });
  $("prev").addEventListener("click", () => goTo(currentPage - 1));
  $("next").addEventListener("click", () => goTo(currentPage + 1));
  $("page-select").addEventListener("change", e => goTo(Number(e.target.value)));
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
      const response = await fetch("boards/catalog.json?v=1207");
      if (!response.ok) throw Error();
      const data = await response.json();
      projects = data.projects;
      if (!projects.length) throw Error();
      route();
    } catch {
      $("status").textContent = "展板目录暂时未能载入。";
      $("retry").hidden = false;
    }
  }
  $("retry").addEventListener("click", () => project ? drawPage() : loadCatalog());
  loadCatalog();
})();
