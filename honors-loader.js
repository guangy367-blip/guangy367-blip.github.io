(() => {
  "use strict";
  const root = document.querySelector("#honors");
  if (!root) return;
  const base = new URL(".", document.currentScript.src);
  const files = [
    ["honors-data.js?v=1123thread9", () => Array.isArray(window.designHonorRecords) && window.designHonorRecords.length > 0],
    ["honors-certs.js?v=1123thread9", () => Array.isArray(window.designCertificates) && window.designCertificates.length > 0],
    ["honors.js?v=1208lazy", () => typeof window.initializeHonorArchive === "function"]
  ];
  const requests = new Map();
  const error = root.querySelector(".honor-load-error");
  const switchButton = root.querySelector(".honor-switch");
  let ready = false, loading = null, observer, selection = null, action = null;

  function script([file, available]) {
    if (requests.has(file)) return requests.get(file);
    const promise = new Promise((resolve, reject) => {
      const element = document.createElement("script");
      element.src = new URL(file, base);
      const failed = () => {
        requests.delete(file);
        element.remove();
        reject(new Error(file));
      };
      element.onload = () => available() ? resolve() : failed();
      element.onerror = failed;
      document.head.append(element);
    });
    requests.set(file, promise);
    return promise;
  }

  function load() {
    if (ready || loading) return;
    observer?.disconnect();
    error.hidden = true;
    loading = Promise.all(files.map(script)).then(() => {
      window.initializeHonorArchive(root);
      ready = true;
      if (selection !== null) root.querySelectorAll(".award-select button")[selection]?.click();
      if (action === "full" && switchButton.getAttribute("aria-expanded") !== "true") switchButton.click();
      if (action === "proof") root.querySelector("button.award-leaf").click();
      if (action === "future" || action === "milan") {
        root.querySelector('li[data-family="' + action + '"] button')?.click();
      }
    }).catch(() => { error.hidden = false; }).finally(() => { loading = null; });
  }

  root.querySelectorAll("button[data-honor-start]").forEach(button => { button.disabled = false; });
  root.addEventListener("click", event => {
    const button = event.target.closest("button[data-honor-start]");
    if (!button || ready) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const kind = button.dataset.honorStart;
    if (kind === "choice") selection = [...button.parentElement.children].indexOf(button);
    if (kind !== "retry") action = kind;
    load();
  }, true);

  window.addEventListener("open-honors", () => {
    if (!ready) { action = "full"; load(); }
    else if (switchButton.getAttribute("aria-expanded") !== "true") switchButton.click();
    root.scrollIntoView({block:"start"});
  });
  function followHash() {
    if (location.hash === "#honors" || location.hash === "#honor-records") load();
  }
  window.addEventListener("hashchange", followHash);
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) load();
    }, {rootMargin:"240px 0px"});
    observer.observe(root);
  }
  followHash();
})();
