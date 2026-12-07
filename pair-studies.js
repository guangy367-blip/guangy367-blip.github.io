(() => {
  "use strict";
  const choices = [...document.querySelectorAll('input[name="angle"]')];
  const links = document.querySelectorAll(".theme a");
  const plates = document.querySelector(".spread");
  const switcher = document.querySelector(".angle");
  let revision = 0;

  async function show(action) {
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
    if (angle !== previous) {
      plates.setAttribute("aria-busy", "true");
      switcher.dataset.loading = "";
      const images = [...plates.querySelectorAll(".on-" + angle + " img")];
      // Keep both existing plates on the table until the new pair can be painted.
      for (const image of images) image.loading = "eager";
      await Promise.all(images.map(image => image.decode?.().catch(() => {})));
    }
    if (turn !== revision) return;
    plates.dataset.angle = angle;
    plates.removeAttribute("aria-busy");
    delete switcher.dataset.loading;
  }

  const readAddress = () => show(location.hash === "#action");
  readAddress();
  addEventListener("hashchange", readAddress);
  for (const input of choices) input.addEventListener("change", () => {
    const action = input.id === "pair-action";
    const url = new URL(location.href);
    url.hash = action ? "action" : "";
    try { history.replaceState(history.state, "", url); } catch {}
    show(action);
  });
})();