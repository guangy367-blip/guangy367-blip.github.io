(() => {
  "use strict";
  const work=document.querySelector("#works"),room=work?.querySelector("#workshop-room");
  if(!room)return;
  const links=[...work.querySelectorAll(".workshop-index .press-edition")];
  const archive=work.querySelector("#press-archive"),extra=work.querySelector(".workshop-extra");
  const dock=work.querySelector(".workshop-dock"),preview=work.querySelector(".workshop-preview");
  const art=preview.querySelector(".workshop-art"),image=art.querySelector("img");
  const status=preview.querySelector("#press-status"),percent=preview.querySelector("#press-percent");
  const open=preview.querySelector("#press-open"),make=preview.querySelector("#workshop-make");
  const projects=new Map(links.map(link=>[link.dataset.key,{
    key:link.dataset.key,title:link.querySelector(".press-project").textContent,
    medium:link.dataset.medium,pages:Number(link.dataset.pages),href:link.getAttribute("href"),
    image:"media/index-object-"+link.dataset.key+"-s.webp",cover:"media/gallery-"+link.dataset.key+"-01.webp"
  }]));
  const narrow=matchMedia("(max-width:700px)"),reduced=matchMedia("(prefers-reduced-motion:reduce)");
  const n=performance.getEntriesByType("navigation")[0]?.type;
  const returning=n==="back_forward"||n==="reload";
  const linkedKey=location.hash==="#works"?new URLSearchParams(location.search).get("work"):null;
  let restoreKey=(returning&&history.state?.pressKey)||linkedKey;
  let current=null,progress=1,lastPercent=-1,frame=0,previous=0;
  let running=false,held=false,visible=true,keyboard=true,lastPointer="",pageShown=false;
  const duration=6700;

  function emit(type){window.dispatchEvent(new CustomEvent(type,{detail:{edition:current,progress}}));}
  function cancelTick(){cancelAnimationFrame(frame);frame=previous=0;}
  function caption(){return (current.medium||"作品展板")+" · "+current.pages+" 张展板";}
  function movePreview(link,retainPosition=false) {
    const parent=narrow.matches ? (link?.parentElement||extra) : dock;
    if(preview.parentElement===parent)return;
    const oldTop=retainPosition&&link?link.getBoundingClientRect().top:null;
    const focused=preview.contains(document.activeElement)?document.activeElement:null;
    if(typeof parent.moveBefore==="function"&&parent.isConnected&&preview.isConnected)
      parent.moveBefore(preview,null);
    else parent.append(preview);
    if(focused&&document.activeElement!==focused)focused.focus({preventScroll:true});
    if(oldTop!==null) {
      const top=link.getBoundingClientRect().top,desired=Math.min(oldTop,Math.max(72,innerHeight*.21));
      window.scrollBy({top:top-desired,behavior:"instant"});
    }
  }
  function stopMaking() {
    if(work.dataset.mode!=="making")return;
    cancelTick();running=held=false;progress=1;
    work.dataset.mode="gallery";work.dataset.state="ready";
    art.hidden=false;room.hidden=true;open.hidden=true;percent.value="";
    make.textContent="看制作过程";make.setAttribute("aria-expanded","false");
    status.textContent=caption();emit("press:stop");
  }
  function display(key,retainPosition=false) {
    const edition=projects.get(key);if(!edition)return;
    const selected=links.find(link=>link.dataset.key===key);
    if(current?.key!==key) {
      stopMaking();current=edition;progress=1;
      work.dataset.edition=key;work.dataset.mode="gallery";work.dataset.state="ready";
      for(const link of links) {
        if(link===selected)link.setAttribute("aria-current","true");
        else link.removeAttribute("aria-current");
      }
      archive.value=edition.archive?key:"";open.href=art.href=edition.href;
      const label="查看《"+edition.title+"》作品详情";
      art.setAttribute("aria-label",label);open.setAttribute("aria-label",label);
      image.alt=edition.title+" · "+(edition.medium||"作品展板");
      if(edition.archive)image.removeAttribute("srcset");
      else image.srcset="media/gallery-"+key+"-01-s.webp 720w, "+edition.cover+" 1440w";
      if(image.getAttribute("src")!==edition.cover)image.src=edition.cover;
      status.textContent=caption();room.setAttribute("aria-label","木质打印机");
      emit("catalog:select");
    }
    movePreview(selected,retainPosition);
  }
  function showPercent(){
    const value=Math.min(99,Math.floor(progress*100));if(value===lastPercent)return;
    lastPercent=value;percent.value=value+"%";work.style.setProperty("--print-progress",String(progress));
  }
  function finish(failed=false){
    cancelTick();running=held=false;progress=1;percent.value="";work.dataset.state="ready";
    work.style.setProperty("--print-progress","1");
    status.textContent=failed?"制作预览未能载入":current.title+" · 打印完成";
    room.setAttribute("aria-label",failed?"木质打印机":current.title+"已打印完成");emit("press:ready");
  }
  function tick(now){
    frame=0;
    if(!running||held||!visible||document.hidden){previous=0;return;}
    if(previous)progress=Math.min(1,progress+Math.min(250,now-previous)/duration);
    previous=now;if(progress>=1){finish();return;}
    showPercent();frame=requestAnimationFrame(tick);
  }
  function wake(){
    if(!running||held||!visible||document.hidden){cancelTick();return;}
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function startMaking(){
    work.dataset.mode="making";work.dataset.state="printing";art.hidden=true;room.hidden=false;open.hidden=false;
    make.textContent="返回作品图";make.setAttribute("aria-expanded","true");
    cancelTick();progress=0;lastPercent=-1;running=true;held=false;
    status.textContent="正在打印 · "+current.title;room.setAttribute("aria-label","正在打印"+current.title);
    showPercent();emit("press:select");
    if(!running)return;
    if(reduced.matches&&!held)finish();else wake();
  }
  make.addEventListener("click",()=>work.dataset.mode==="gallery"?startMaking():stopMaking());

  function remember() {
    if(!current)return;
    history.replaceState({...history.state,pressKey:current.key,workshopReturnY:scrollY,workshopReturnW:innerWidth},"");
  }
  function inspect(){remember();location.assign(current.href);}
  const plain=e=>e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented;
  document.addEventListener("keydown",e=>{if(e.key==="Tab"||e.key.startsWith("Arrow"))keyboard=true;},true);
  let pointerX=null,pointerY=null;
  document.addEventListener("pointerdown",e=>{
    keyboard=false;lastPointer=e.pointerType;
    if(e.pointerType==="mouse"){pointerX=e.clientX;pointerY=e.clientY;}
  },true);
  document.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse"||narrow.matches)return;
    if(e.clientX===pointerX&&e.clientY===pointerY)return;
    pointerX=e.clientX;pointerY=e.clientY;
    const link=e.target.closest?.(".workshop-index .press-edition");
    if(link&&work.contains(link)){restoreKey=null;display(link.dataset.key);}
  },{passive:true});
  for(const link of links) {
    const key=link.dataset.key;
    link.addEventListener("focus",()=>{if(keyboard){restoreKey=null;display(key);}});
    link.addEventListener("click",e=>{
      if(!plain(e))return;
      if(e.detail!==0&&(narrow.matches||lastPointer==="touch"||lastPointer==="pen")&&current.key!==key) {
        e.preventDefault();restoreKey=null;display(key,narrow.matches);return;
      }
      display(key);remember();
    });
  }
  for(const a of [art,open])a.addEventListener("click",e=>{if(plain(e))remember();});
  archive.addEventListener("change",()=>{if(archive.value){restoreKey=null;display(archive.value);}});
  function restoreScroll() {
    const state=history.state;
    if(pageShown&&!restoreKey&&n==="back_forward"&&Number.isFinite(state?.workshopReturnY)&&
        Math.abs(innerWidth-state.workshopReturnW)<4) {
      requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({top:state.workshopReturnY,behavior:"instant"})));
    }
  }
  function restore() {
    if(restoreKey&&projects.has(restoreKey)){const key=restoreKey;restoreKey=null;display(key);restoreScroll();}
  }
  window.portfolioPress={
    get edition(){return current;},get progress(){return progress;},get making(){return work.dataset.mode==="making";},inspect,
    holdImage(key){
      if(current?.key!==key||!running)return;
      held=true;cancelTick();status.textContent="准备打印 · "+current.title;percent.value="";
    },
    imageReady(key){
      if(current?.key!==key||!running)return;
      held=false;previous=0;lastPercent=-1;
      if(reduced.matches){finish();return;}
      status.textContent="正在打印 · "+current.title;showPercent();wake();
    },
    imageFailed(key){if(current?.key===key&&running)finish(true);},
    setArchive(editions){
      for(const item of editions) {
        if(projects.has(item.key))continue;
        projects.set(item.key,{...item,archive:true,cover:"boards/"+item.key+"/01.webp"});
        archive.add(new Option(item.title,item.key));
      }
      archive.disabled=archive.options.length<2;archive.parentElement.hidden=archive.disabled;restore();
    }
  };
  display(projects.has(restoreKey)?restoreKey:"monkey");restore();make.hidden=false;
  import("./press-archive.js").then(m=>window.portfolioPress.setArchive(m.archiveEditions)).catch(()=>{});
  narrow.addEventListener("change",()=>movePreview(links.find(link=>link.dataset.key===current.key)));
  if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake();}).observe(preview);
  document.addEventListener("visibilitychange",wake);
  reduced.addEventListener("change",()=>{if(reduced.matches&&running&&!held)finish();});
  window.addEventListener("pagehide",()=>{cancelTick();if(work.dataset.mode==="making")stopMaking();});
  window.addEventListener("pageshow",e=>{
    if(e.persisted){stopMaking();return;}
    pageShown=true;restoreScroll();
  });
})();
