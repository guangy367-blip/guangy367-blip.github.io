(() => {
  const rig = document.querySelector(".branch-print");
  if (!rig) return;
  const sheet = rig.querySelector(".print-sheet");
  const caption = sheet.querySelector(".print-label");
  const link = rig.querySelector(".print-commission");
  sheet.setAttribute("role","button");
  function press(on) {
    sheet.setAttribute("aria-pressed",String(on));
    sheet.setAttribute("aria-label",on ? "收起树枝拓印" : "在纸上拓出封面树枝的纹理");
    caption.textContent = on ? "原枝拓印" : "按纸取拓";
    link.hidden = !on;
  }
  sheet.addEventListener("click",event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    press(sheet.getAttribute("aria-pressed") !== "true");
  });
  sheet.addEventListener("keydown",event => {
    if (event.key === " ") event.preventDefault();
  });
  sheet.addEventListener("keyup",event => {
    if (event.key === " ") {event.preventDefault();sheet.click();}
  });
  press(false);
})();