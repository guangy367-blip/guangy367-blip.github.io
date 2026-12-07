(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const hover = matchMedia("(any-hover: hover)");
  const number = page => String(page + 1).padStart(2, "0");

  window.prepareBoardPeek = (link, item) => {
    const count = item.pages.length;
    if (count < 2) return link;
    const card = document.createElement("article");
    card.className = "board-peek";
    const mount = link.querySelector(".mount");
    const tools = document.createElement("div");
    tools.className = "peek-tools";
    tools.append(link.querySelector(".card-category"));
    link.querySelector(".card-foot span")?.remove();

    const button = document.createElement("button");
    button.type = "button";
    button.className = "peek-step";
    button.innerHTML = '<span>预翻</span><span class="peek-folio"></span><i aria-hidden="true">→</i>';
    const folio = button.querySelector(".peek-folio");
    tools.append(button);
    card.append(link, tools);

    let visible = 0, wanted = 0, revision = 0, timer = 0, sheet = null;
    let failed = false, manual = false, hoverBand = null;
    const setLabel = () => {
      folio.textContent = number(visible) + " / " + number(count - 1);
      const action = failed ? "重新载入预览" : "预翻下一页";
      button.setAttribute("aria-label", item.title + "，第 " + (visible + 1) + " / " + count + " 页，" + action);
      button.title = action;
      button.firstElementChild.textContent = failed ? "重试" : "预翻";
      const destination = manual && visible > 0 ? String(visible + 1) : "";
      if ((link.dataset.previewPage || "") !== destination) {
        link.dataset.previewPage = destination;
        link.dispatchEvent(new Event("board-preview-page",{bubbles:true}));
      }
    };
    setLabel();

    function show(index, wait = 0) {
      const token = ++revision;
      clearTimeout(timer);
      failed = false;
      wanted = index;
      if (index === visible) {
        setLabel();
        return;
      }
      if (index === 0) {
        sheet?.remove();
        sheet = null;
        visible = 0;
        setLabel();
        return;
      }
      timer = setTimeout(async () => {
        if (!card.isConnected || card.closest("[hidden]")) return;
        const image = new Image();
        try {
          image.src = item.pages[index].src;
          await image.decode();
          if (token !== revision || !card.isConnected || card.closest("[hidden]")) return;
          const preview = document.createElement("canvas");
          preview.className = "peek-sheet";
          preview.setAttribute("aria-hidden","true");
          const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
          preview.width = Math.max(1, Math.round(image.naturalWidth * scale));
          preview.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = preview.getContext("2d");
          context.drawImage(image, 0, 0, preview.width, preview.height);
          mount.append(preview);
          sheet?.remove();
          sheet = preview;
          if (!reduced.matches && sheet.animate) {
            const shift = index > visible ? 6 : -6;
            sheet.animate([{opacity:.74, translate:shift+"px 0"}, {opacity:1, translate:"0 0"}],
              {duration:210, easing:"cubic-bezier(.17,.7,.24,1)"});
          }
          visible = index;
          setLabel();
        } catch {
          if (token !== revision || !card.isConnected) return;
          failed = true;
          setLabel();
        }
      }, wait);
    }

    function turn(direction) {
      manual = true;
      show(failed ? wanted : (wanted + direction + count) % count);
    }
    button.addEventListener("click", () => turn(1));
    card.addEventListener("keydown", event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (event.key === "Escape") {
        manual = true;
        show(0);
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        turn(event.key === "ArrowRight" ? 1 : -1);
      }
    });

    const bands = Math.min(5, count);
    function scrub(event) {
      if (event.pointerType !== "mouse" || !hover.matches || event.buttons || manual) return;
      const rect = mount.getBoundingClientRect();
      const percent = Math.max(0, Math.min(.9999, (event.clientX - rect.left) / rect.width));
      const band = Math.floor(percent * bands);
      if (band === hoverBand) return;
      hoverBand = band;
      const index = Math.round(band * (count - 1) / (bands - 1));
      show(index, 140);
    }
    mount.addEventListener("pointermove", scrub);
    card.addEventListener("pointerleave", event => {
      if (event.pointerType !== "mouse") return;
      hoverBand = null;
      if (!manual) show(0);
    });
    mount.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && !card.contains(document.activeElement)) {
        manual = false;
        scrub(event);
      }
    });
    return card;
  };
})();
