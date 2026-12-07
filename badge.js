(() => {
  "use strict";
  const rig = document.querySelector(".branch-print");
  if (!rig) return;
  const sheet = rig.querySelector(".print-sheet");
  const cue = rig.querySelector(".print-cue");
  const link = rig.querySelector(".print-commission");
  const source = document.querySelector(".cover-track img");
  const ghost = rig.querySelector(".print-ghost");
  const ink = rig.querySelector(".print-ink");
  const width = 308, height = 510;
  let renderedSource = "";

  function takeImpression() {
    if (!source.naturalWidth || source.currentSrc === renderedSource) return;
    renderedSource = source.currentSrc;
    for (const canvas of [ghost,ink]) {canvas.width = width;canvas.height = height;}
    const ctx = ink.getContext("2d", {willReadFrequently:true});
    const under = ghost.getContext("2d");
    if (!ctx || !under) return;
    const scale = 1.11 * height / source.naturalWidth;
    ctx.save();
    ctx.translate(width * .58, height * .50);
    ctx.rotate(-.93);
    ctx.drawImage(source, -source.naturalWidth*scale*.52, -source.naturalHeight*scale*.52,
                  source.naturalWidth*scale, source.naturalHeight*scale);
    ctx.restore();
    const imprint = ctx.getImageData(0,0,width,height);
    const grain = under.createImageData(width,height);
    let seed = 153;
    for (let i=0;i<imprint.data.length;i+=4) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      const noise = seed / 4294967296;
      const values = imprint.data;
      const light = (.235*values[i]+.62*values[i+1]+.145*values[i+2])/255;
      const coverage = values[i+3]/255;
      const shade = Math.min(1,Math.max(0,(.75-light)*1.65+(noise-.48)*1.08));
      values[i]=37;values[i+1]=36;values[i+2]=32;values[i+3]=Math.round(coverage*shade*237);
      grain.data[i]=32;grain.data[i+1]=32;grain.data[i+2]=29;
      grain.data[i+3]=Math.min(255,Math.round(coverage*shade*166 + (noise>.78 ? (noise-.78)*47 : 0)));
    }
    ctx.putImageData(imprint,0,0);
    under.putImageData(grain,0,0);
  }
  source.addEventListener("load",takeImpression);
  takeImpression();
  sheet.addEventListener("pointerdown", event => {
    const bounds = sheet.getBoundingClientRect();
    sheet.style.setProperty("--px",Math.round(100*(event.clientX-bounds.left)/bounds.width)+"%");
    sheet.style.setProperty("--py",Math.round(100*(event.clientY-bounds.top)/bounds.height)+"%");
  });
  sheet.addEventListener("click",() => {
    const on = sheet.getAttribute("aria-pressed") !== "true";
    sheet.setAttribute("aria-pressed",String(on));
    cue.hidden = on;
    sheet.setAttribute("aria-label",on ? "收起树枝拓印" : "在纸上拓出封面树枝的纹理");
    link.hidden = !on;
  });
})();