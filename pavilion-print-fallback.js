// Image-space fallback for browsers with no WebGL. These axes are registered
// against the bed in the supplied overhead view and are also used for picking.
export function createPlateFallback(frame) {
  const canvas = document.createElement("canvas");
  canvas.className = "workshop-proof-layer";
  canvas.width = 1774;
  canvas.height = 887;
  frame.append(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const origin = {x:894, y:448};
  const across = {x:295, y:-64};
  const depth = {x:89, y:187};
  const passes = 10;
  let art = null, width = 1, height = 1;

  function mapped(u,v) {
    const x = (1-width)/2 + width*u, y = (1-height)/2 + height*v;
    return {x:origin.x+across.x*x+depth.x*y,y:origin.y+across.y*x+depth.y*y};
  }
  function local(x,y) {
    const dx = x-origin.x, dy = y-origin.y;
    const determinant = across.x*depth.y-across.y*depth.x;
    const u = (dx*depth.y-dy*depth.x)/determinant;
    const v = (across.x*dy-across.y*dx)/determinant;
    return {u:(u-(1-width)/2)/width,v:(v-(1-height)/2)/height};
  }
  function setArtwork(value) {
    art = value;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!value) return;
    const shape = value.canvas.width/value.canvas.height;
    width = Math.min(1,shape);height = Math.min(1,1/shape);
  }
  function render(progress) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!art) return;
    const amount = Math.max(0,Math.min(1,(progress-.137)/.77));
    if (!amount) return;
    const row = Math.min(passes-1,Math.floor(amount*passes));
    const sweep = amount*passes-row;
    const first = mapped(0,0);
    ctx.save();
    ctx.setTransform(across.x*width,across.y*width,depth.x*height,depth.y*height,first.x,first.y);
    ctx.beginPath();
    ctx.rect(0,0,1,row/passes);
    ctx.rect(row%2 ? 1-sweep : 0,row/passes,sweep,1/passes);
    ctx.clip();
    ctx.drawImage(art.canvas,0,0,1,1);
    ctx.restore();
  }
  function hit(x,y) {
    if (!art) return false;
    const {u,v} = local(x,y);
    return art.alphaAt(u,v)>20;
  }
  function pickPoint() {
    if (!art) return null;
    for (let row=0;row<14;row++) {
      const v = .45+((row%2 ? -1 : 1)*Math.ceil(row/2))*.055;
      for (let col=0;col<14;col++) {
        const u = .5+((col%2 ? -1 : 1)*Math.ceil(col/2))*.055;
        if (art.alphaAt(u,v)>150) return mapped(u,v);
      }
    }
    return null;
  }
  return {setArtwork,render,hit,pickPoint};
}
