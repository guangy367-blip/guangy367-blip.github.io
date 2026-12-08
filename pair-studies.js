(() => {
  "use strict";
  const choices = [...document.querySelectorAll('input[name="angle"]')];
  const links = document.querySelectorAll(".theme a");
  const plates = document.querySelector(".spread");
  const switcher = document.querySelector(".angle");
  const notice = document.createElement("div");
  notice.className = "plate-retry";
  notice.hidden = true;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  const retry = document.createElement("button");
  retry.type = "button";
  retry.textContent = "重新载图";
  notice.append(status, retry);
  plates.before(notice);
  let revision = 0;

  function reloadImage(image, attempt) {
    const cacheKey = path => {
      const url = new URL(path, document.baseURI);
      url.searchParams.set("retry", attempt);
      return url.href;
    };
    // In Firefox decode() can still refer to the failed source until the new load event.
    const loaded = new Promise((resolve,reject) => {
      const done = event => {
        image.removeEventListener("load",done);
        image.removeEventListener("error",done);
        if (event.type === "load") resolve(); else reject(new Error("Image unavailable"));
      };
      image.addEventListener("load",done);
      image.addEventListener("error",done);
    });
    if (image.srcset) {
      image.srcset = image.srcset.split(",").map(source => {
        const [url, width] = source.trim().split(/\s+/);
        return cacheKey(url) + " " + width;
      }).join(", ");
    }
    image.src = cacheKey(image.src);
    return loaded.then(() => image.decode?.());
  }

  async function show(action, again = false) {
    const turn = ++revision;
    const angle = action ? "action" : "object";
    choices[action ? 1 : 0].checked = true;
    for (const link of links) {
      const url = new URL(link.href);
      url.hash = action ? "action" : "";
      link.href = url.href;
    }
    const previous = plates.dataset.angle || "object";
    plates.dataset.angle = previous;
    plates.setAttribute("aria-busy", "true");
    switcher.dataset.loading = "";
    const images = [...plates.querySelectorAll(".on-" + angle + " img")];
    const attempt = again ? Date.now().toString(36) : "";
    // An unsuccessful request leaves the existing two prints in place.
    try {
      await Promise.all(images.map(image => {
        image.loading = "eager";
        if (again && !image.naturalWidth) return reloadImage(image, attempt);
        return image.decode?.();
      }));
      if (turn !== revision) return;
      plates.dataset.angle = angle;
      if (document.activeElement === retry) choices[action ? 1 : 0].focus({preventScroll:true});
      status.textContent = "";
      notice.hidden = true;
    } catch {
      if (turn !== revision) return;
      notice.hidden = false;
      status.textContent = action ? "动作图暂时未能载入。" : "外观图暂时未能载入。";
    } finally {
      if (turn === revision) {
        plates.removeAttribute("aria-busy");
        delete switcher.dataset.loading;
      }
    }
  }

  const readAddress = () => show(location.hash === "#action");
  readAddress();
  addEventListener("hashchange", readAddress);
  retry.addEventListener("click", () => show(choices[1].checked, true));
  for (const input of choices) input.addEventListener("change", () => {
    const action = input.id === "pair-action";
    const url = new URL(location.href);
    url.hash = action ? "action" : "";
    try { history.replaceState(history.state, "", url); } catch {}
    show(action);
  });
})();