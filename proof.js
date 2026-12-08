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
  const mechanisms = {
    monkey:{part:"磁扣",caption:"背部磁扣",chapter:5,alt:"山石凹面和猴背上的两枚圆磁扣"},
    cabinet:{part:"拉环",caption:"柜面铜环",chapter:7,alt:"木质抽屉正面的铜环与底座"},
    beasts:{part:"独角",caption:"麒麟独角",chapter:9,alt:"手指在小麒麟头顶轻触青绿色独角"},
    dufu:{part:"出纸口",caption:"屋脊出纸口",chapter:4,alt:"手指沿茅屋的屋脊抽出纸巾"}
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
  const coverTitles = {
    monkey:["Monkey","Mountain"],
    cabinet:["Caught","in the Act"],
    beasts:["Eastern","Little Beasts"],
    dufu:["Roof Gone","Again"]
  };
  const table = document.createElement("div");
  table.id="proof-table";table.className="object-index proof-table";
  table.innerHTML = `<div class="object-display proof-pile"><div class="object-stage"><a class="object-door"><span class="object-space"></span></a><button class="object-examine" type="button" aria-expanded="false" aria-controls="object-specimen"><i aria-hidden="true"></i><span></span></button><button type="button" class="object-retry" hidden>重新载图</button><a class="object-specimen" id="object-specimen" hidden><span class="specimen-frame"></span><span class="specimen-caption"><span></span><i aria-hidden="true">↗</i></span></a></div><div class="object-legend"><span class="object-material"></span><span class="object-english" lang="en"></span></div></div>
  <div class="object-register proof-copy"><div class="object-choices" role="group" aria-label="选择作品"></div><div class="object-actions"><a class="object-read">看设计过程</a><a class="object-play"></a><a class="object-pair">两件对读</a></div></div>
  <span class="object-sr" aria-live="polite" aria-atomic="true"></span>`;
  cards.before(table);
  const space = table.querySelector(".object-space");
  const door = table.querySelector(".object-door");
  const read = table.querySelector(".object-read");
  const play = table.querySelector(".object-play");
  const pair = table.querySelector(".object-pair");
  const stage = table.querySelector(".object-stage");
  const examine = table.querySelector(".object-examine");
  const retry = table.querySelector(".object-retry");
  const specimen = table.querySelector(".object-specimen");
  const specimenFrame = specimen.querySelector(".specimen-frame");
  const notice = table.querySelector(".object-sr");
  const material = table.querySelector(".object-material");
  const english = table.querySelector(".object-english");
  const legend = table.querySelector(".object-legend");
  const scenery = document.createElement("span");
  scenery.className="cover-scenery";
  scenery.setAttribute("aria-hidden","true");
  scenery.append(document.createElement("i"),document.createElement("i"));
  door.prepend(scenery,english);
  legend.append(examine);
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
  function showMechanism(index, open) {
    const entry = entries[index];
    const detail = mechanisms[entry.key];
    if(open)window.objectGestures?.close(stage);
    examine.setAttribute("aria-expanded",String(open));
    examine.querySelector("span").textContent = open ? "收起细节" : "看"+detail.part;
    stage.toggleAttribute("data-inspecting",open);
    specimen.hidden = !open;
    if (!open || specimen.dataset.work === entry.key) return;
    specimen.dataset.work = entry.key;
    specimen.querySelector(".specimen-caption span").textContent = detail.caption;
    specimen.href = new URL("#chapter-"+detail.chapter,entry.url).href;
    specimen.setAttribute("aria-label","阅读《"+entry.title+"》的"+detail.part+"原展板");
    const print = new Image();print.alt=detail.alt;print.draggable=false;
    print.addEventListener("error",()=>{
      if(specimenFrame.firstElementChild !== print)return;
      delete specimen.dataset.work;
      specimenFrame.textContent="阅读原展板";
    },{once:true});
    print.decoding="async";print.src="media/specimen-"+entry.key+".webp";
    specimenFrame.replaceChildren(print);
  }
  examine.addEventListener("click",()=>showMechanism(selection,specimen.hidden));
  stage.addEventListener("object-actuate",()=>{if(!specimen.hidden)showMechanism(selection,false);});
  stage.addEventListener("keydown",event=>{
    if(event.key==="Escape" && !specimen.hidden){
      event.preventDefault();showMechanism(selection,false);examine.focus({preventScroll:true});
    }
  });
  function label(index,announce){
    const entry=entries[index];
    stage.dataset.cover=entry.key;
    choices.forEach((button,i)=>{
      button.setAttribute("aria-pressed",String(i===index));
      entries[i].card.toggleAttribute("data-current",i===index);
    });
    showMechanism(index,!specimen.hidden);
    door.href=entry.url;door.setAttribute("aria-label","查看"+entry.title+"设计过程");
    read.href=entry.url;read.setAttribute("aria-label","查看"+entry.title+"设计过程");
    play.href="case-play.html?p="+entry.key;play.textContent=entry.action.play;
    material.textContent=entry.action.description;
    if(english.dataset.work!==entry.key){
      const lines=coverTitles[entry.key];
      const titleLines=lines.map(line=>{
        const span=document.createElement("span");span.textContent=line;return span;
      });
      english.replaceChildren(titleLines[0],document.createTextNode(" "),titleLines[1]);
      english.dataset.work=entry.key;
    }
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
  retry.addEventListener("click",()=>choose(selection,true,true));
  async function choose(index,announce,retrying=false){
    const id=++token;const previousSelection=selection;
    if(!retrying)retry.hidden=true;
    requested=selection=index;const entry=entries[index];
    label(index,announce);remember();
    if(!near || mode!=="proof")return;
    window.objectGestures?.select(stage,entry.key);
    if(space.firstElementChild?.dataset.key===entry.key){table.removeAttribute("aria-busy");return;}
    table.setAttribute("aria-busy","true");
    try{
      const image=await loadObject(entry);
      if(id!==token||mode!=="proof")return;
      const previous=space.firstElementChild;
      image.dataset.key=entry.key;space.replaceChildren(image);
      if(retrying && document.activeElement===retry)door.focus({preventScroll:true});
      retry.hidden=true;
      if(previous&&!reduce.matches&&image.animate){
        image.animate([{opacity:.42,transform:"translateX("+((index>previousSelection)?12:-12)+"px)"},{opacity:1,transform:"none"}],{duration:350,easing:"cubic-bezier(.19,.7,.24,1)"});
      }
    }catch{
      if(id!==token||mode!=="proof")return;
      images.delete(entry.key);space.replaceChildren();retry.hidden=false;
      retry.setAttribute("aria-label","重新载入《"+entry.title+"》器物图");
      notice.textContent="暂时未能载入器物图，可重新载图或打开设计过程。";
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
    else {
      window.objectGestures?.close(stage);
      if(near)showPlates();
    }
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
    if(e.defaultPrevented || stage.contains(e.target) && !door.contains(e.target))return;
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
  [door,read,play,pair,specimen].forEach(link=>link.addEventListener("click",event=>depart(event,selection)));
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
    // Enter the selected work before the browser paints an intermediate cover.
    section.scrollIntoView({block:"start",behavior:"instant"});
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
