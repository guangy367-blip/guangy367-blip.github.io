(() => {
  "use strict";
  const key = "hxt.boards.reading.v1";
  let memory = [];
  let persistent = true;

  // Saving can be denied even after a successful read in a private WebView.
  function read() {
    if (persistent) {
      let raw;
      try { raw = localStorage.getItem(key); }
      catch { persistent = false; return memory; }
      try {
        const data = raw ? JSON.parse(raw) : [];
        memory = Array.isArray(data) ? data.filter(entry =>
          entry && typeof entry.id === "string" && Number.isInteger(entry.page) && entry.page > 1
        ).slice(0,100) : [];
      } catch { memory = []; }
    }
    return memory;
  }

  function store(entries) {
    memory = entries;
    if (persistent) {
      try {
        if (entries.length) localStorage.setItem(key,JSON.stringify(entries));
        else localStorage.removeItem(key);
      } catch { persistent = false; }
    }
  }

  function forget(id) {
    const previous = read();
    const kept = previous.filter(entry => entry.id !== id);
    if (previous.length !== kept.length) store(kept);
  }

  window.boardReadingMemory = {
    entries(projects) {
      const available = new Map(projects.map(project => [project.id, project.pages.length]));
      return read().filter(entry => entry.page < (available.get(entry.id) || 0));
    },
    mark(project, page) {
      if (page >= project.pages.length) { forget(project.id); return; }
      if (page < 2) return;
      const previous = read();
      if (previous[0]?.id === project.id && previous[0]?.page === page) return;
      store([{id:project.id, page}, ...previous.filter(entry => entry.id !== project.id)].slice(0,100));
    },
    forget,
    key
  };
})();
