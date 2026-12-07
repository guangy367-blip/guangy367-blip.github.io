(() => {
  "use strict";
  const section = document.getElementById("works");
  const cards = section?.querySelector("#cards");
  const switcher = section?.querySelector(".view-switch");
  if (!cards || !switcher || switcher.dataset.proofReady) return;
  const actions = {
    monkey:{kind:"磁吸摆件",play:"试试磁吸",description:"五只灵猴，一座太湖石。",pair:"magnet",companion:"抱住猴"},
    cabinet:{kind:"抽屉装置",play:"打开抽屉",description:"拉开抽屉，四个小贼各有神情。",pair:"reveal",companion:"偷看"},
    beasts:{kind:"桌面陪伴",play:"换块心愿牌",description:"五只瑞兽，各自抱着一枚心愿。",pair:"wish",companion:"问问龟"},
    dufu:{kind:"茅屋纸巾盒",play:"抽一张诗",description:"纸巾掠过屋脊，诗里的风有了形状。",pair:"paper",companion:"猴子感冒了"}
  };
  const entries = [...cards.querySelectorAll(".card")].map(card=>{
    const url = new URL(card.href);
    const key = url.searchParams.get("p") || url.pathname.split("/").pop().replace(/\.html$/, "");
    const plate=card.querySelector("template.index-image")?.content.querySelector("img") || card.querySelector("img");
    return {key, card, url:card.href, title:card.querySelector("h3").textContent.trim(),
      english:card.querySelector(".card-en").textContent.trim(), alt:plate?.alt||"", plate, action:actions[key]};
  });
  if (!entries.length || entries.some(item=>!item.action)) return;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  const desktop = matchMedia("(hover:hover) and (pointer:fine)");
  const table = document.createElement("div");
  table.id="proof-table";table.className="object-index proof-table";
  table.innerHTML = `<div class="object-display proof-pile"><a class="object-door"><span class="object-space"></span></a><div class="object-legend"><span class="object-material"></span><span class="object-english" lang="en"></span></div></div>
  <div class="object-register proof-copy"><div class="object-choices" role="group" aria-label="选择作品"></div><div class="object-actions"><a class="object-read">看设计过程</a><a class="object-play"></a><a class="object-pair">两件对读</a></div></div>
  <span class="object-sr" aria-live="polite" aria-atomic="true"></span>`;
  cards.before(table);
  const space = table.querySelector(".object-space");
  const door = table.querySelector(".object-door");
  const read = table.querySelector(".object-read");
  const play = table.querySelector(".object-play");
  const pair = table.querySelector(".object-pair");
  const notice = table.querySelector(".object-sr");
  const material = table.querySelector(".object-material");
  const english = table.querySelector(".object-english");
  const modeButton=document.createElement("button");
  modeButton.type="button";modeButton.dataset.view="proof";modeButton.textContent="器物";switcher.prepend(modeButton);
  switcher.dataset.proofReady="";switcher.setAttribute("role","group");
  const modes=[...switcher.querySelectorAll("button[data-view]")];
  modes.forEach(button=>button.setAttribute("aria-controls",button===modeButton ? table.id : cards.id));
  let selection=0, requested=0, mode=null, near=false, token=0, hoverTimer=0;
  let pointer=null, ignoreClickBefore=0;
  const images = new Map();
  const choices = entries.map((entry,index)=>{
    const button=document.createElement("button");button.type="button";button.className="object-choice";
    const label=document.createElement("span");label.textContent=entry.title;
    const kind=document.createElement("small");kind.textContent=entry.action.kind;
    button.append(label,kind);button.setAttribute("aria-label","展示"+entry.title);
    table.querySelector(".object-choices").append(button);
    button.addEventListener("click",()=>choose(index,true));
    // A restored page may move a row under a stationary mouse.
    button.addEventListener("pointermove",event=>{
      if(event.pointerType!=="mouse" || !desktop.matches || index===selection || hoverTimer)return;
      hoverTimer=setTimeout(()=>{hoverTimer=0;choose(index,false);},140);
    });
    button.addEventListener("pointerleave",()=>{clearTimeout(hoverTimer);hoverTimer=0;});
    return button;
  });
  const returnKey=new URLSearchParams(location.search).get("work");
  const departureKey="portfolio-index-departure";
  function remember(){
    try{history.replaceState({...history.state,worksIndex:{key:entries[selection].key,mode,returnKey}}, "",location.href)}catch{}
  }
  function label(index,announce){
    const entry=entries[index];
    choices.forEach((button,i)=>{
      button.setAttribute("aria-pressed",String(i===index));
      entries[i].card.toggleAttribute("data-current",i===index);
    });
    door.href=entry.url;door.setAttribute("aria-label","查看"+entry.title+"设计过程");
    read.href=entry.url;read.setAttribute("aria-label","查看"+entry.title+"设计过程");
    play.href="case-play.html?p="+entry.key;play.textContent=entry.action.play;
    material.textContent=entry.action.description;english.textContent=entry.english;
    pair.href="pairs/"+entry.action.pair+".html";
    pair.textContent="对读《"+entry.action.companion+"》";
    pair.setAttribute("aria-label","并排看《"+entry.title+"》与《"+entry.action.companion+"》");
    if(announce)notice.textContent=entry.title+" · "+entry.action.kind;
  }
  function loadObject(entry){
    if(images.has(entry.key))return images.get(entry.key);
    const image=new Image();image.alt=entry.alt;image.draggable=false;image.decoding="async";
    image.sizes="(max-width:660px) 82vw, (max-width:1200px) 44vw, 600px";
    const [small,large]=entry.key==="monkey" ? [472,945] : [480,960];
    image.srcset=`media/index-object-${entry.key}-s.webp ${small}w, media/index-object-${entry.key}.webp ${large}w`;
    image.src="media/index-object-"+entry.key+".webp";
    const ready=image.decode().catch(()=>{
      image.removeAttribute("srcset");image.src=new URL(entry.plate.getAttribute("src"), document.baseURI).href;
      return image.decode();
    }).then(()=>image);
    images.set(entry.key,ready);return ready;
  }
  async function choose(index,announce){
    const id=++token;const previousSelection=selection;
    requested=selection=index;const entry=entries[index];
    label(index,announce);remember();
    if(!near || mode!=="proof")return;
    if(space.firstElementChild?.dataset.key===entry.key){table.removeAttribute("aria-busy");return;}
    table.setAttribute("aria-busy","true");
    try{
      const image=await loadObject(entry);
      if(id!==token||mode!=="proof")return;
      const previous=space.firstElementChild;
      image.dataset.key=entry.key;space.replaceChildren(image);
      if(previous&&!reduce.matches&&image.animate){
        image.animate([{opacity:.42,transform:"translateX("+((index>previousSelection)?12:-12)+"px)"},{opacity:1,transform:"none"}],{duration:350,easing:"cubic-bezier(.19,.7,.24,1)"});
      }
    }catch{
      if(id!==token||mode!=="proof")return;
      images.delete(entry.key);space.replaceChildren();notice.textContent="图像暂时无法显示，仍可打开设计过程。";
    }
    if(id!==token)return;
    table.removeAttribute("aria-busy");
  }
  function showPlates(){
    for(const {card} of entries){
      const source=card.querySelector("template.index-image");
      if(source)source.replaceWith(source.content.cloneNode(true));
    }
  }
  function setMode(value){
    if(!modes.some(b=>b.dataset.view===value)||value===mode)return;
    clearTimeout(hoverTimer);hoverTimer=0;token++;
    const before=mode;mode=value;const objects=value==="proof";
    section.dataset.indexView=value;table.hidden=!objects;cards.hidden=objects;
    cards.classList.toggle("list",value==="list");
    modes.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view===value)));
    if(objects)choose(requested,false);
    else if(near)showPlates();
    if(before&&!reduce.matches)(objects?table:cards).animate?.([{opacity:.56,translate:"0 5px"},{opacity:1,translate:"0 0"}],{duration:260,easing:"ease-out"});
    remember();
  }
  modes.forEach(button=>button.addEventListener("click",()=>setMode(button.dataset.view)));
  const move=(step,focus=false)=>{
    const next=(requested+step+entries.length)%entries.length;
    if(focus)choices[next].focus({preventScroll:true});
    choose(next,true);
  };
  table.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const onChoice=choices.includes(e.target);
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1,onChoice);}
    else if(onChoice&&(e.key==="Home"||e.key==="End")){
      e.preventDefault();const i=e.key==="Home"?0:entries.length-1;choices[i].focus({preventScroll:true});choose(i,true);
    }
  });
  door.addEventListener("pointerdown",e=>{if(e.isPrimary&&e.button===0)pointer={x:e.clientX,y:e.clientY,id:e.pointerId};});
  door.addEventListener("pointercancel",()=>{pointer=null;});
  door.addEventListener("pointerup",e=>{
    if(e.pointerId!==pointer?.id)return;
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){ignoreClickBefore=performance.now()+500;move(dx<0?1:-1);}
  });
  door.addEventListener("click",e=>{if(performance.now()<ignoreClickBefore)e.preventDefault();});
  function depart(event,index){
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    selection=requested=index;
    remember();
    try{sessionStorage.setItem(departureKey,JSON.stringify({key:entries[index].key,mode}));}catch{}
  }
  entries.forEach((entry,i)=>entry.card.addEventListener("click",event=>depart(event,i)));
  [door,read,play,pair].forEach(link=>link.addEventListener("click",event=>depart(event,selection)));
  const fromHistory=history.state?.worksIndex;
  const returning=entries.findIndex(item=>item.key===returnKey);
  const ownHistory=fromHistory && (returning<0 || fromHistory.returnKey===returnKey);
  const remembered=ownHistory?entries.findIndex(item=>item.key===fromHistory.key):returning;
  if(remembered>=0)selection=requested=remembered;
  let initialMode=ownHistory?fromHistory.mode:"proof";
  if(returning>=0 && !ownHistory){
    try{
      const departed=JSON.parse(sessionStorage.getItem(departureKey));
      const origin=document.referrer && new URL(document.referrer);
      const fromWork=origin && origin.origin===location.origin && /\/(?:(?:works|pairs)\/[^/]+|case(?:-play)?)(?:\.html)?\/?$/.test(origin.pathname);
      if(departed && (departed.key===returnKey || fromWork))initialMode=departed.mode;
      sessionStorage.removeItem(departureKey);
    }catch{}
  }
  label(selection,false);
  setMode(modes.some(b=>b.dataset.view===initialMode)?initialMode:"proof");
  if(returning>=0 && !ownHistory && location.hash==="#works"){
    const restoreFocus=()=>requestAnimationFrame(()=>{
      if(document.activeElement!==document.body && document.activeElement!==section)return;
      const current=mode==="proof"?choices[selection]:entries[selection].card;
      current.focus({preventScroll:true});
      if(mode!=="proof"){
        const bounds=current.getBoundingClientRect();
        if(bounds.top>innerHeight-64 || bounds.bottom<68)current.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});
      }
    });
    if(document.readyState==="complete")restoreFocus();
    else addEventListener("pageshow",restoreFocus,{once:true});
  }
  if("IntersectionObserver" in window){
    const watch=new IntersectionObserver(rows=>{if(rows.some(r=>r.isIntersecting)){near=true;if(mode==="proof")choose(requested,false);else showPlates();watch.disconnect();}},{rootMargin:"300px"});
    watch.observe(section);
  }else{near=true;if(mode==="proof")choose(requested,false);else showPlates();}
})();