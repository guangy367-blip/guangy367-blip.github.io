import {prepareArtwork} from "./pavilion-art.js";

const W = 1774, H = 887;
const home = document.querySelector(".press-home");
const cover = home.querySelector(".pavilion-frame");
const surface = cover.querySelector(".pavilion-product");
const coverPoster = cover.querySelector(".pavilion-poster img");
const work = document.querySelector("#works");
const shop = work.querySelector(".workshop-frame");
const room = work.querySelector("#workshop-room");
const ui = window.portfolioPress;
let rig = null, backup = null, currentArt = null, progress = 0, generation = 0;
let atWork = false, lastCamera = Number(window.pavilionCameraPosition) || 0;
const artworks = new Map();
const readingStill = document.createElement("canvas");
readingStill.setAttribute("aria-hidden", "true");
readingStill.className = "pavilion-reading-still";
readingStill.hidden = true;
cover.append(readingStill);
let savedWidth = 0;

async function image(url) {
  const bitmap = new Image();
  bitmap.src = url;
  await bitmap.decode();
  return bitmap;
}
function mount() {
  if (!rig) return;
  const parent = atWork ? shop : cover;
  if (surface.parentElement !== parent) parent.append(surface);
  home.toggleAttribute("data-pavilion-ready", !atWork);
  work.toggleAttribute("data-workshop-ready", atWork);
  rig.setArtwork(atWork ? currentArt : null);
  paint();
}
function paint() {
  if (rig) {
    rig.render({camera:atWork ? 3 : lastCamera, progress:atWork ? progress : 0});
    // The two sections can share the viewport during natural scrolling. Keep
    // the reading shot on its own set when the live rig moves to the worktop.
    if (!atWork && lastCamera === 2 && surface.width !== savedWidth) {
      readingStill.width = Math.min(1500, surface.width);
      readingStill.height = Math.round(readingStill.width * H / W);
      readingStill.getContext("2d").drawImage(surface, 0, 0, readingStill.width, readingStill.height);
      savedWidth = surface.width;
    }
    readingStill.hidden = !(atWork && lastCamera === 2 && savedWidth);
  }
  if (atWork && backup) backup.render(progress);
}
// The same supplied empty machine remains visible while the mesh decodes, and
// serves as the reduced-capability room if a GPU context cannot be created.
const fallbackPoster = new Image();
fallbackPoster.className = "pavilion-camera-poster";
fallbackPoster.alt = "";
fallbackPoster.draggable = false;
Object.assign(fallbackPoster.style, {
  display:"none",position:"absolute",inset:"0",width:"100%",height:"100%",zIndex:"0",
  transformOrigin:"left center",pointerEvents:"none"
});
cover.insertBefore(fallbackPoster,cover.querySelector(".pavilion-lettering"));
let fallbackView = "";
function coverPhoto() {
  const name = rig || lastCamera < .58 ? "" : lastCamera < 1.38 ? "view-quarter" : "arrival";
  if (name === fallbackView) return;
  fallbackView = name;
  if (!name) {fallbackPoster.style.display = "none";return;}
  const compact = innerWidth <= 700 || navigator.connection?.saveData;
  const src = "media/pavilion-" + name + (compact ? "-small" : "") + ".webp";
  image(src).then(bitmap => {
    if (name !== fallbackView) return;
    fallbackPoster.src = bitmap.src;
    fallbackPoster.style.transform = name === "arrival" ? "scale(1.225)" : "";
    fallbackPoster.style.display = "block";
  }).catch(() => {});
}
window.pavilionCamera = value => {
  lastCamera = value;
  if (value !== 2) {savedWidth = 0;readingStill.hidden = true;}
  coverPhoto();
  if (!atWork && rig) paint();
};
async function initialize() {
  try {
    const [T, module] = await Promise.all([
      import("./engine/three.module.min.js"), import("./pavilion-renderer.js?v=d58cfdfbdf"), coverPoster.decode()
    ]);
    const src = coverPoster.currentSrc;
    const [original, clean] = await Promise.all([image(src), image(src.replace("pavilion-instrument","pavilion-workshop"))]);
    rig = await module.createInstrumentRenderer(T, surface, original, clean);
    home.dataset.instrument = "webgl";
    lastCamera = Number(window.pavilionCameraPosition) || lastCamera;
    coverPhoto();
    mount();
  } catch {
    home.dataset.instrument = "poster";
    home.removeAttribute("data-pavilion-ready");
  }
}
coverPhoto();
const initialized = initialize();
function getArt(edition) {
  if (!artworks.has(edition.key)) {
    artworks.set(edition.key, prepareArtwork(edition).catch(error => {artworks.delete(edition.key);throw error;}));
    if (artworks.size > 4) artworks.delete(artworks.keys().next().value);
  }
  return artworks.get(edition.key);
}
let fallbackPromise;
async function fallback() {
  if (!fallbackPromise) fallbackPromise = import("./pavilion-print-fallback.js").then(m => m.createPlateFallback(shop));
  backup = await fallbackPromise;
  return backup;
}
async function load(edition, initial) {
  const ticket = ++generation;
  currentArt = null;
  progress = initial;
  rig?.setArtwork(null);
  backup?.setArtwork(null);
  paint();
  const [art] = await Promise.all([getArt(edition), initialized]);
  if (generation !== ticket) return;
  const device = rig || await fallback();
  if (generation !== ticket) return;
  currentArt = art;
  device.setArtwork(art);
  if (atWork) paint();
}
function pixelPoint(event) {
  const bounds = shop.getBoundingClientRect();
  return {x:(event.clientX - bounds.left) / bounds.width * W, y:(event.clientY - bounds.top) / bounds.height * H};
}
function hit(event) {
  if (!atWork || !currentArt || progress < 1) return false;
  const pt = pixelPoint(event);
  return Boolean((rig || backup)?.hit(pt.x,pt.y));
}
room.addEventListener("pointermove", event => {
  if (event.pointerType === "mouse") room.toggleAttribute("data-object-under-pointer",hit(event));
},{passive:true});
room.addEventListener("pointerleave",() => room.removeAttribute("data-object-under-pointer"));
room.addEventListener("click", event => {if (hit(event)) ui.inspect();});
function pickPoint() {
  const point = (rig || backup)?.pickPoint?.();
  if (!point) return null;
  const box = shop.getBoundingClientRect();
  return {x:box.left + point.x / W * box.width, y:box.top + point.y / H * box.height};
}
if (ui) ui.connect({
  load, pickPoint,
  render(value) {progress = value;if (atWork) paint();},
  setVisible(value) {atWork = value;mount();}
});
if (window.ResizeObserver) {
  const observer = new ResizeObserver(paint);
  observer.observe(cover);
  observer.observe(shop);
}
surface.addEventListener("webglcontextlost", async event => {
  event.preventDefault();
  rig = null;
  readingStill.hidden = true;
  home.dataset.instrument = "poster";
  home.removeAttribute("data-pavilion-ready");
  work.removeAttribute("data-workshop-ready");
  coverPhoto();
  const device = await fallback();
  device.setArtwork(currentArt);
  if (atWork) paint();
},{once:true});
