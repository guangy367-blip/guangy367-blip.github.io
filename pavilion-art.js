// Plate coordinates refer to the fixed 1774 × 887 camera image. Transparent
// margins are excluded from each print pass. Picking respects interior holes.
export async function prepareArtwork(edition) {
  const source = new Image();
  source.decoding = "async";
  source.src = edition.image;
  await source.decode();
  const bitmap = document.createElement("canvas");
  const w = bitmap.width = source.naturalWidth, h = bitmap.height = source.naturalHeight;
  const context = bitmap.getContext("2d", {willReadFrequently:true});
  if (!context) throw new Error("Image sampling unavailable");
  context.drawImage(source,0,0);
  const pixels = context.getImageData(0,0,w,h).data;
  let left=w, top=h, right=-1, bottom=-1, solidBottom=-1;
  if (edition.archive) {left=0; top=0; right=w-1; bottom=h-1;}
  else {
    for (let y=0; y<h; y++) for(let x=0; x<w; x++) {
      if (pixels[(y*w+x)*4+3]<5) continue;
      left=Math.min(left,x); top=Math.min(top,y); right=Math.max(right,x); bottom=Math.max(bottom,y);
      if(pixels[(y*w+x)*4+3]>=160)solidBottom=Math.max(solidBottom,y);
    }
  }
  // The supplied product photographs include soft white-studio shadows. Seat
  // the product itself on the bed and let the pavilion light cast the shadow.
  if(solidBottom>=top) bottom=solidBottom;
  if (right<left || bottom<top) throw new Error("Empty artwork");
  const cw=right-left+1, ch=bottom-top+1;
  const cropped=document.createElement("canvas");
  cropped.width=cw; cropped.height=ch;
  cropped.getContext("2d").drawImage(source,left,top,cw,ch,0,0,cw,ch);
  const scale=Math.min(282/cw,(edition.key==="beasts"?224:244)/ch);
  const width=cw*scale, height=ch*scale, cx=1217, bed=599;
  // Keep a small opacity mask for pointer picking and alternate passes
  // across the actual silhouette. The full-resolution canvas is the print.
  const mask=document.createElement("canvas");
  mask.width=160; mask.height=Math.max(4,Math.round(160*ch/cw));
  const ctx=mask.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(cropped,0,0,mask.width,mask.height);
  const {data}=ctx.getImageData(0,0,mask.width,mask.height);
  function alphaAt(u,v) {
    if(u<0 || u>1 || v<0 || v>1) return 0;
    const x=Math.min(mask.width-1,Math.floor(u*mask.width)), y=Math.min(mask.height-1,Math.floor(v*mask.height));
    return data[(y*mask.width+x)*4+3];
  }
  const rows=22;
  const spans=Array.from({length:rows},(_,row)=>{
    const v=1-(row+.5)/rows;
    let start=0,end=mask.width-1;
    while(start<end && alphaAt((start+.5)/mask.width,v)<20) start++;
    while(end>start && alphaAt((end+.5)/mask.width,v)<20) end--;
    if(start===end) return [.5,.5];
    return [start/mask.width,(end+1)/mask.width];
  });
  function nozzleAt(fill) {
    const t=Math.min(rows-.00001,Math.max(0,fill)*rows);
    const row=Math.floor(t), a=t-row;
    const [l,r]=spans[row],u=row%2?r-(r-l)*a:l+(r-l)*a;
    return {x:cx+(u-.5)*width,y:bed-fill*height-1};
  }
  return {canvas:cropped,width,height,cx,bed,alphaAt,nozzleAt};
}
