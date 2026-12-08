(() => {
  "use strict";
  const works = {
    monkey: ["猴山", "磁吸猴山", 11],
    cabinet: ["开柜抓现行", "拉开抽屉", 11],
    beasts: ["怪兽很灵", "给瑞兽配个心愿", 13],
    dufu: ["杜甫的屋顶又飞了", "抽纸起风", 7]
  };
  const query = new URLSearchParams(location.search);
  const key = Object.hasOwn(works, query.get("p")) ? query.get("p") : "monkey";
  const [title, activity, count] = works[key];
  const chapter = Math.max(1, Math.min(count, parseInt(query.get("from"), 10) || 1));
  const fixedReader=query.get("reader")==="work";
  const reader = (fixedReader ? "works/"+key+".html" : "case.html?p="+key) + (chapter > 1 ? "#chapter-" + chapter : "");
  const byId = id => document.getElementById(id);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const art = id => "media/caseplay-" + id + ".webp";
  const tokenArt = index => "media/caseplay-token-" + index + ".svg";
  const root = byId("interactive");
  byId("return").href = reader;
  byId("return").addEventListener("click", event => {
    // Stable work links already carry the selected chapter. A history traversal
    // can restore an old scroll origin after a host canonicalizes its URL.
    if(fixedReader || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || history.length<2) return;
    const nav=window.navigation;
    const previous=nav?.currentEntry
      ? nav.entries().find(entry=>entry.index===nav.currentEntry.index-1)?.url
      : document.referrer;
    if(!previous) return;
    const source=new URL(previous), destination=new URL(reader,location.href);
    const pagePath=url=>url.pathname.replace(/\.html$/, "");
    if(source.origin!==destination.origin || pagePath(source)!==pagePath(destination) || (!fixedReader && (source.searchParams.get("p") || "monkey")!==key)) return;
    event.preventDefault();
    history.back();
  });
  byId("activity").textContent = activity;
  byId("work-caption").textContent = title;
  document.body.dataset.work = key;
  document.title = activity + " · " + title + " | 何星霆";
  const announce = content => { byId("feedback").textContent = content; };
  const frame = (stage, controls) =>
    '<div class="exhibit"><div class="stage '+key+'">'+stage+'</div><div class="controls">'+controls+'<p id="feedback" role="status" aria-live="polite"></p></div></div>';
  const bounded = n => Math.min(1, Math.max(0,n));

  // The title stays centred only while both navigation links have room.
  const header=document.querySelector(".top");
  const heading=header.querySelector(".title");
  const indexLink=header.querySelector(".index-link");
  indexLink.href="index.html?work="+key+"#works";
  function fitHeader(){
    const css=getComputedStyle(header);
    const available=header.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
    const sides=2*Math.max(byId("return").offsetWidth,indexLink.offsetWidth);
    header.toggleAttribute("data-two-line",sides+heading.scrollWidth+2*parseFloat(css.columnGap)>available+1);
  }
  if("ResizeObserver" in window){
    let pending=0;
    const sizing=new ResizeObserver(()=>{
      if(!pending)pending=requestAnimationFrame(()=>{pending=0;fitHeader()});
    });
    [header,heading,byId("return"),indexLink].forEach(el=>sizing.observe(el));
  }else{addEventListener("resize",fitHeader,{passive:true});}
  fitHeader();

  // Touch may omit a compatibility click immediately after a swipe. Handle touch taps
  // on release, and let native clicks handle the mouse, keyboard and assistive input.
  function pull(handle, start, update, stop, activate) {
    let grip = null, skipPointerClick = false;
    handle.addEventListener("pointerdown", e => {
      if(e.button !== 0 || !e.isPrimary || grip) return;
      skipPointerClick = false;
      grip = {id:e.pointerId,x:e.clientX,y:e.clientY,initial:start(),active:false};
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove", e => {
      if(!grip || e.pointerId!==grip.id) return;
      const dy=e.clientY-grip.y;
      if(Math.abs(dy)>4) grip.active=true;
      if(grip.active) update(grip.initial,dy);
    });
    function finish(e, cancelled) {
      if(!grip || grip.id!==e.pointerId) return;
      const was=grip; grip=null;
      if(handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
      const direct = e.pointerType==="touch" || e.pointerType==="pen";
      skipPointerClick = !cancelled && (was.active || direct);
      if(was.active) stop(was.initial,e.clientY-was.y,cancelled);
      else if(!cancelled && direct && Math.hypot(e.clientX-was.x,e.clientY-was.y)<12) activate();
    }
    handle.addEventListener("pointerup", e=>finish(e,false));
    handle.addEventListener("pointercancel", e=>finish(e,true));
    handle.addEventListener("lostpointercapture", e=>finish(e,true));
    handle.addEventListener("click", e=>{
      const alreadyHandled = skipPointerClick && e.detail !== 0;
      skipPointerClick = false;
      if(!alreadyHandled) activate();
    });
  }

  function cabinet() {
    const cast = [
      ["lookout","放哨的","蓝袍小官正举袖远望，替同伴留意动静。"],
      ["thief","偷东西的","红袍里藏着东西，这回抓到了。"],
      ["innocent","装无辜的","黄衣小童站得端正，抬着头看你。"],
      ["sleeper","睡着的","帽檐遮住了眼睛，他还在打瞌睡。"]
    ];
    root.innerHTML=frame('<div class="cabinet-box"><div class="drawer-well"><div id="cast" class="cast"></div></div><button id="drawer" class="drawer" type="button" aria-expanded="false" aria-controls="cast" aria-label="拉开木抽屉"><img src="'+art("brass")+'" alt="" draggable="false"></button></div>',
      '<h2>谁在偷东西？</h2><p>向下拉铜环，点一点抽屉里的小官。</p><div class="cab-actions"><button id="toggle" class="action">拉开抽屉 ↓</button><p id="found" class="counter"></p><button id="reshuffle" class="utility" hidden>换个藏法</button></div>');
    let p=0, open=false, castRequested=false;
    const drawer=byId("drawer"), box=root.querySelector(".cabinet-box"), figures=byId("cast"), found=new Set();
    const buttons=cast.map(([id,label,story],i)=>{
      const b=document.createElement("button"); b.type="button";b.className="actor";b.setAttribute("aria-label","查看第"+(i+1)+"个角色");
      const portrait=document.createElement("img");
      portrait.alt="";portrait.draggable=false;portrait.dataset.src=art(id);
      b.append(portrait);
      const tag=document.createElement("span");
      tag.className="cast-label";
      tag.textContent=label;
      tag.hidden=true;
      b.append(tag);
      b.addEventListener("click",()=>{
        found.add(i);
        tag.hidden=false;
        buttons.forEach(c=>c.removeAttribute("data-picked"));b.setAttribute("data-picked","");
        b.setAttribute("aria-label",label+"，再查看");
        if(!reduced()) b.animate([{transform:"translateY(0)"},{transform:"translateY(-10px)",offset:.45},{transform:"translateY(0)"}],{duration:340});
        byId("found").textContent=found.size+" / 4 已辨认";
        byId("reshuffle").hidden=found.size!==cast.length;
        announce(label+" · "+story);
      });
      figures.append(b);return b;
    });
    byId("reshuffle").addEventListener("click",()=>{
      settle(false);
      found.clear();
      const order=Array.from(figures.children);
      const first=order[0];
      for(let j=order.length-1;j>0;j--){
        const k=Math.floor(Math.random()*(j+1));
        [order[j],order[k]]=[order[k],order[j]];
      }
      if(order[0]===first) order.push(order.shift());
      order.forEach((b,j)=>{
        b.querySelector(".cast-label").hidden=true;
        b.setAttribute("aria-label","查看第"+(j+1)+"个角色");
        figures.append(b);
      });
      byId("found").textContent="";
      byId("reshuffle").hidden=true;
      byId("toggle").focus({preventScroll:true});
      announce("四位小官换了位置。再开一次抽屉吧。");
    });
    function loadCast(){
      if(castRequested)return;
      castRequested=true;
      for(const portrait of figures.querySelectorAll("img"))portrait.src=portrait.dataset.src;
    }
    function draw(v) {
      p=bounded(v);box.style.setProperty("--pull",p);
      if(p>0)loadCast();
      figures.inert=p<.68;figures.setAttribute("aria-hidden",String(p<.68));
    }
    function settle(value) {
      open=value; box.classList.add("settle");draw(open?1:0);
      drawer.setAttribute("aria-expanded",String(open));drawer.setAttribute("aria-label",open?"合上木抽屉":"拉开木抽屉");
      byId("toggle").textContent=open?"合上抽屉 ↑":"拉开抽屉 ↓";
      if(!open) { buttons.forEach(b=>b.removeAttribute("data-picked"));announce(""); }
      if(open && found.size===0) byId("found").textContent="0 / 4 已辨认";
    }
    // Read the moving front, so catching the ring halfway through a return starts under the finger.
    function gripPosition(){
      loadCast();
      const height=box.clientHeight;
      return bounded((parseFloat(getComputedStyle(drawer).top)/height-.062)/.42);
    }
    pull(drawer,gripPosition,(start,dy)=>{box.classList.remove("settle");draw(start+dy/(box.clientHeight*.42))},
      (_,dy,cancel)=>settle(cancel ? open : p > (open ? .82 : .18)),()=>settle(!open));
    byId("toggle").addEventListener("click",()=>settle(!open));settle(false);
  }

  function beasts() {
    const roles=[["dragon","小龙","祥瑞 · 生机"],["pixiu","小貔貅","纳福 · 聚财"],["qilin","小麒麟","温和 · 守护"],["lion","小石狮","镇宅 · 安定"],["xuanwu","小玄武","稳重 · 长久"]];
    const wishes=["自在","平安","如意","顺心","安定","喜乐"];
    // Front-view landmarks from the original five character plates.
    const surfaces=[
      {ratio:513/580,points:[["分叉的金角",.34,.13],["弧形龙须",.18,.53],["前爪",.20,.88]]},
      {ratio:568/580,points:[["露齿张口",.52,.34],["鬓边卷纹",.17,.26],["圆趾前爪",.21,.82]]},
      {ratio:505/580,points:[["青色独角",.50,.11],["云纹卷足",.18,.86],["点状小眼",.60,.35]]},
      {ratio:501/580,points:[["卷鬃",.25,.13],["爪边红球",.78,.90],["点状小眼",.61,.32]]},
      {ratio:527/580,points:[["六边甲纹",.14,.62],["圆额",.50,.19],["矮足",.26,.84]]}
    ];
    root.innerHTML=frame('<div class="plinth"><div class="desk-shadow"></div><div class="pet-form" id="pet-form"><img id="pet" class="pet" alt=""><button type="button" class="pet-touch" id="pet-touch" aria-describedby="quality"></button><i id="surface-mark" class="surface-mark" aria-hidden="true"></i></div><button type="button" class="display-token" id="dock" aria-controls="tokens"><img id="worn" alt="" hidden></button></div><div class="specimen-caption"><b id="role-name"></b><span id="quality"></span></div>',
      '<h2>桌面的守护</h2><p>轻触瑞兽的角、鬃或甲，再选一枚祝愿牌吸在底座。</p><div id="pets" class="pet-options" role="group" aria-label="选择瑞兽"></div><div id="tokens" class="token-options" role="group" aria-label="选择祝愿牌"></div><button class="utility" id="detach">取下祝愿牌</button>');
    const pet=byId("pet"), worn=byId("worn"), dock=byId("dock"), selections=Array(roles.length).fill(-1);
    const form=byId("pet-form"), touch=byId("pet-touch"), mark=byId("surface-mark");
    const detail=byId("quality");
    detail.setAttribute("aria-live","polite");
    detail.setAttribute("aria-atomic","true");
    const examined=Array(roles.length).fill(-1);
    let active=0, flight=null, objectMotion=null;
    const petButtons=[], tokenButtons=[];
    function draw() {
      const [id,name,quality]=roles[active],wish=selections[active];
      pet.src=art(id);pet.alt=name+"正视图";byId("role-name").textContent=name;
      form.dataset.shape=id;
      form.style.setProperty("--ratio",surfaces[active].ratio);
      touch.setAttribute("aria-label","触摸"+name+"，依次查看造型细节");
      const point=surfaces[active].points[Math.max(0,examined[active])];
      mark.style.left=point[1]*100+"%";
      mark.style.top=point[2]*100+"%";
      mark.toggleAttribute("data-touched",examined[active]>=0);
      const description=examined[active]<0?quality:point[0];
      if(detail.textContent!==description)detail.textContent=description;
      petButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(active===i)));
      tokenButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(wish===i)));
      worn.hidden=wish<0;dock.classList.toggle("occupied",wish>=0);
      if(wish>=0){worn.src=tokenArt(wish);worn.alt=wishes[wish]+"祝愿牌";}
      dock.setAttribute("aria-label",wish<0?"为"+name+"挑一枚祝愿牌":"更换"+name+"的「"+wishes[wish]+"」祝愿牌");
      byId("detach").disabled=wish<0;
    }
    roles.forEach(([,name],i)=>{
      const b=document.createElement("button");b.type="button";b.textContent=name;
      b.onclick=()=>{flight?.cancel();objectMotion?.cancel();active=i;draw();announce(selections[i]<0?name+"的底座空着。":name+"已佩戴「"+wishes[selections[i]]+"」。")};
      petButtons.push(b);byId("pets").append(b);
    });
    function feel(index){
      const point=surfaces[active].points[index];
      examined[active]=index;
      draw();
      objectMotion?.cancel();
      if(!reduced() && pet.animate){
        const angle=(point[1]-.5)*2.5;
        objectMotion=pet.animate([{transform:"none"},{transform:"rotate("+angle+"deg) translateY(1px)",offset:.4},{transform:"none"}],{duration:300,easing:"ease-out"});
      }
    }
    touch.addEventListener("click",e=>{
      const points=surfaces[active].points;
      let next=(examined[active]+1)%points.length;
      if(e.detail){
        const bounds=form.getBoundingClientRect();
        const distances=points.map(([,x,y])=>Math.hypot(e.clientX-bounds.left-bounds.width*x,e.clientY-bounds.top-bounds.height*y));
        next=distances.indexOf(Math.min(...distances));
      }
      feel(next);
    });
    touch.addEventListener("keydown",e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||!["ArrowLeft","ArrowRight"].includes(e.key))return;
      e.preventDefault();
      const length=surfaces[active].points.length;
      feel((Math.max(0,examined[active])+(e.key==="ArrowRight"?1:-1)+length)%length);
    });
    dock.addEventListener("click",()=>{
      const toggle=root.querySelector(".panel-toggle");
      if(toggle?.getAttribute("aria-expanded")==="false") toggle.click();
      const picked=tokenButtons[Math.max(0,selections[active])];
      picked.focus();
      picked.scrollIntoView({block:"nearest",inline:"nearest"});
      byId("tokens").classList.remove("token-focus");
      if(!reduced()){
        requestAnimationFrame(()=>byId("tokens").classList.add("token-focus"));
      }
    });
    wishes.forEach((name,i)=>{
      const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","吸附"+name+"祝愿牌");
      b.innerHTML='<img alt="" draggable="false" src="'+tokenArt(i)+'">';
      b.onclick=()=>{
        flight?.cancel();selections[active]=i;draw();announce(roles[active][1]+"已配上「"+name+"」。");
        if(reduced())return;
        const a=b.firstChild.getBoundingClientRect(), z=worn.getBoundingClientRect();
        flight=worn.animate([{transform:"translate("+(a.x+a.width/2-z.x-z.width/2)+"px,"+(a.y+a.height/2-z.y-z.height/2)+"px) scale("+(a.width/z.width)+") rotate(-14deg)"},{transform:"none"}],{duration:480,easing:"cubic-bezier(.2,.8,.25,1)"});
        objectMotion?.cancel();
        objectMotion=pet.animate([{transform:"translateY(0)"},{transform:"translateY(-8px)",offset:.7},{transform:"translateY(0)"}],{duration:560});
      };
      tokenButtons.push(b);byId("tokens").append(b);
    });
    byId("detach").onclick=()=>{flight?.cancel();selections[active]=-1;draw();announce("已取下祝愿牌。")};draw();
  }

  function dufu() {
    const verses=[["八月秋高风怒号","卷我屋上三重茅"],["茅飞渡江洒江郊","高者挂罥长林梢"],["安得广厦千万间","大庇天下寒士俱欢颜"]];
    root.innerHTML=frame('<div class="cottage"><i class="aperture"></i><img id="next-sheet" alt="" draggable="false" src="'+art("tissue")+'"><img id="sheet" alt="" draggable="false" src="'+art("tissue")+'"><img class="house" alt="伏在茅屋顶上的杜甫纸巾盒" draggable="false" src="'+art("cottage")+'"><button id="grip" aria-label="从屋顶抽一张纸巾"></button></div><div class="verse-print" id="poem" hidden><span class="verse-author">杜甫</span><p id="verse-first"></p><p id="verse-last"></p></div>',
      '<h2>茅屋为秋风所破歌</h2><p>向上抽一张纸，读一句屋顶上的诗。</p><button id="pluck" class="action">抽一张纸 ↑</button><div id="verse-index" class="verse-index" role="group" aria-label="重读已抽到的诗句" hidden></div>');
    const sheet=byId("sheet"),next=byId("next-sheet"),unit=root.querySelector(".cottage"),poem=byId("poem");
    const archive=byId("verse-index");
    let p=0,n=0,flight=null,printing=null;
    function readVerse(index) {
      const verse=verses[index];
      byId("verse-first").textContent=verse[0]+"，";
      byId("verse-last").textContent=verse[1]+"。";
      poem.hidden=false;
      if(!archive.children[index]){
        const bookmark=document.createElement("button");
        bookmark.type="button";
        bookmark.textContent=verse[0].slice(0,2);
        bookmark.setAttribute("aria-label","重读「"+verse[0]+"」");
        bookmark.addEventListener("click",()=>readVerse(index));
        archive.append(bookmark);
      }
      Array.from(archive.children).forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
      archive.hidden=archive.children.length<2;
      announce(verse.join("，")+"。");
      printing?.cancel();
      if(!reduced()) printing=poem.animate([{opacity:.25,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:430,easing:"ease-out"});
    }
    function draw(value) {p=bounded(value);unit.style.setProperty("--pull",p);}
    function settleFlight(animations) {
      if(!animations || flight!==animations) return;
      flight=null;
      animations.forEach(animation=>animation.cancel());
      draw(0);
    }
    function release() {
      settleFlight(flight);
      readVerse(n++%verses.length);
      byId("pluck").textContent="再抽一张 ↑";
      if(reduced()){draw(0);return;}
      const reach=p || .55;
      const motion=[{transform:getComputedStyle(sheet).transform,opacity:1}];
      if(p<.25)motion.push({transform:"rotate(-4deg) scale(.97,1.16)",opacity:1,offset:.16});
      motion.push({transform:"translate(5%,-11%) rotate(-7deg) scale(.95,1.13)",opacity:1,offset:.42},
        {transform:"translate("+(13+reach*11)+"%,"+(-23-reach*14)+"%) rotate(-11deg)",opacity:0});
      const timing={duration:720,easing:"cubic-bezier(.24,.63,.31,1)",fill:"forwards"};
      const outgoing=sheet.animate(motion,timing);
      const incoming=next.animate([{transform:"scale(.38,.06)",opacity:0,offset:.12},
        {transform:"scale(.64,.46) rotate(-4deg)",opacity:1,offset:.48},{transform:"none",opacity:1}],timing);
      const animations=[outgoing,incoming];
      flight=animations;
      Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>settleFlight(animations));
    }
    pull(byId("grip"),()=>{settleFlight(flight);return p;},
      (start,dy)=>draw(start-dy/Math.max(55,unit.clientHeight*.28)),
      (_,dy,cancel)=>{if(!cancel && dy<-12)release();else draw(0)},release);
    byId("pluck").onclick=release;
  }

  if(key==="monkey"){
    root.innerHTML='<section id="play-studio" aria-label="猴山磁吸互动"></section>';
    // play.js mounts the existing original seven-socket installation after this script.
  } else if(key==="cabinet") cabinet();
  else if(key==="beasts") beasts();
  else dufu();

  document.addEventListener("DOMContentLoaded", () => {
    const panel = root.querySelector(".controls, .mp-bench");
    if (!panel) return;
    const heading = panel.querySelector("h2, .mp-bench-top");
    const head = document.createElement("div");
    const body = document.createElement("div");
    const toggle = document.createElement("button");
    head.className = "panel-head";
    body.className = "control-scroll";
    body.id = "hands-on-controls";
    toggle.type = "button";
    toggle.className = "panel-toggle";
    toggle.setAttribute("aria-controls",body.id);
    head.append(heading,toggle);
    while(panel.firstChild) body.append(panel.firstChild);
    panel.append(head,body);
    const compact = matchMedia("(max-width: 1024px) and (orientation: portrait)");
    function setFolded(folded) {
      toggle.hidden = !compact.matches;
      toggle.setAttribute("aria-expanded", String(!folded));
      toggle.textContent = folded ? "展开操作" : "收起操作";
      body.hidden = folded;
      panel.classList.toggle("folded", folded);
    }
    toggle.addEventListener("click",()=>setFolded(!body.hidden));
    compact.addEventListener("change",()=>setFolded(false));
    setFolded(false);
  }, {once:true});
})();
