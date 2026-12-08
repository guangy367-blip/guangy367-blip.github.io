import {prepareArtwork} from "./pavilion-art.js";
const W=1774,H=887;
const home=document.querySelector(".press-home"),cover=home.querySelector(".pavilion-frame");
const work=document.querySelector("#works"),shop=work.querySelector(".workshop-frame");
const room=work.querySelector("#workshop-room"),surface=cover.querySelector(".pavilion-product");
const reduced=matchMedia("(prefers-reduced-motion:reduce)");
const ui=window.portfolioPress || await new Promise(resolve=>document.addEventListener("DOMContentLoaded",()=>resolve(window.portfolioPress),{once:true}));
const rest={x:1217,y:352,fill:0,progress:0,orbit:0};
let art=null,rig=null,fallbackRig=null,generation=0,frame=0,visible=true,atWork=false,entering=0,previousPose=rest;
const cache=new Map();
function detachedImage(url){const image=new Image();image.src=url;return image.decode().then(()=>image);}
async function buildRig() {
  try {
    const [,T,{createInstrumentRenderer}]=await Promise.all([
      cover.querySelector(".pavilion-poster img").decode(),import("./engine/three.module.min.js"),import("./pavilion-renderer.js")
    ]);
    const url=cover.querySelector(".pavilion-poster img").currentSrc;
    const [original,clean]=await Promise.all([detachedImage(url),detachedImage(url.replace("pavilion-instrument","pavilion-workshop")),cover.querySelector(".pavilion-plate img").decode()]);
    rig=createInstrumentRenderer(T,surface,original,clean);
    home.dataset.instrument="webgl";
    if(!atWork)restCover();
  } catch {
    home.dataset.instrument="poster";
  }
}
function restCover(){
  cover.append(surface);work.removeAttribute("data-workshop-ready");
  work.removeAttribute("data-workshop-fallback");
  if(rig){rig.setArtwork(null);rig.render(rest);home.dataset.pavilionReady="";}
}
const initialized=buildRig();
async function makeFallback(){
  const {createCarriage}=await import("./press-carriage.js");
  const image=cover.querySelector(".pavilion-poster img");await image.decode();
  const canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;canvas.className="pavilion-carriage";
  const obj=document.createElement("div");obj.className="pavilion-fallback-object";shop.append(obj,canvas);
  const carriage=createCarriage(canvas,image);
  const sheet=shop.querySelector(".workshop-plate");
  for(const item of sheet.querySelectorAll("source,img")){
    const attr=item.tagName==="SOURCE"?"srcset":"src";
    item.setAttribute(attr,item.getAttribute(attr).replace("pavilion-courtyard","pavilion-workshop"));
  }
  await sheet.querySelector("img").decode();
  return {
    setArtwork(value){
      obj.replaceChildren();
      if(!value)return;
      obj.style.left=(value.cx-value.width/2)/W*100+"%";obj.style.top=(value.bed-value.height)/H*100+"%";
      obj.style.width=value.width/W*100+"%";obj.style.height=value.height/H*100+"%";
      obj.append(value.canvas);
    },
    render(pose){obj.style.clipPath="inset("+((1-pose.fill)*100)+"% 0 0)";carriage(pose.x,pose.y);},
    hit(x,y){return art && art.alphaAt((x-art.cx)/art.width+.5,(y-art.bed)/art.height+1)>20;}
  };
}
function getArt(edition){
  if(!cache.has(edition.key)){
    cache.set(edition.key,prepareArtwork(edition).catch(e=>{cache.delete(edition.key);throw e;}));
    if(cache.size>6)cache.delete(cache.keys().next().value);
  }
  return cache.get(edition.key);
}
async function begin(edition){
  const run=++generation;atWork=true;art=null;entering=0;previousPose=rest;
  ui.holdImage(edition.key);
  try{
    const [next]=await Promise.all([getArt(edition),initialized]);
    if(run!==generation || !ui.making)return;
    if(!rig&&!fallbackRig)fallbackRig=await makeFallback();
    if(run!==generation || !ui.making)return;
    art=next;home.removeAttribute("data-pavilion-ready");
    if(rig){shop.append(surface);work.dataset.workshopReady="";}
    else work.dataset.workshopFallback="";
    (rig||fallbackRig).setArtwork(art);
    (rig||fallbackRig).render(rest);
    ui.imageReady(edition.key);wake();
  }catch{if(run===generation)ui.imageFailed(edition.key);}
}
function stop(){
  ++generation;atWork=false;entering=0;art=null;cancelAnimationFrame(frame);frame=0;
  fallbackRig?.setArtwork(null);restCover();
}
function wake(){
  if(atWork && art && (rig||fallbackRig) && visible && !document.hidden && !frame)frame=requestAnimationFrame(tick);
}
function tick(now){
  frame=0;if(!atWork||!art||!visible||document.hidden)return;
  const p=ui.progress,clamp=v=>Math.min(1,Math.max(0,v)),smooth=t=>t*t*(3-2*t);
  const fill=clamp((p-.075)/.865);
  let target=art.nozzleAt(fill);
  const park={x:art.cx,y:art.bed-art.height-6};
  if(p<.075){const t=smooth(clamp(p/.075));target={x:rest.x+(target.x-rest.x)*t,y:rest.y+(target.y-rest.y)*t};}
  else if(p>.94){const t=smooth(clamp((p-.94)/.06));target={x:target.x+(park.x-target.x)*t,y:target.y+(park.y-target.y)*t};}
  const enter=entering&&!reduced.matches?smooth(clamp((now-entering)/510)):0;
  previousPose={...target,fill,progress:p,orbit:reduced.matches?0:.32*Math.sin(Math.PI*p)-.9*enter};
  (rig||fallbackRig).render(previousPose);
  if(p<1 || (entering&&enter<1&&!reduced.matches))wake();
}
if(ui){
  window.addEventListener("press:select",e=>begin(e.detail.edition));
  window.addEventListener("press:stop",stop);
  window.addEventListener("press:ready",wake);
  window.addEventListener("press:enter",()=>{entering=performance.now();wake();});
  document.addEventListener("visibilitychange",wake);
  const resize=()=>{if(atWork)wake();else if(rig)rig.render(rest);};
  if(window.ResizeObserver){const observer=new ResizeObserver(resize);observer.observe(cover);observer.observe(shop);}
  else window.addEventListener("resize",resize);
  if(window.IntersectionObserver)new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;if(visible)wake();else{cancelAnimationFrame(frame);frame=0;}
  }).observe(room);
  room.addEventListener("click",e=>{
    if(!art||ui.progress<1||!ui.making)return;
    const rect=shop.getBoundingClientRect();
    if((rig||fallbackRig)?.hit((e.clientX-rect.left)/rect.width*W,(e.clientY-rect.top)/rect.height*H))ui.inspect();
  });
}
surface.addEventListener("webglcontextlost",e=>{
  e.preventDefault();rig=null;home.removeAttribute("data-pavilion-ready");home.dataset.instrument="poster";
  if(ui?.making)begin(ui.edition);
},{once:true});
