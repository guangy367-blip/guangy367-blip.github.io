(() => {
  "use strict";

  const projects = [
    {key:"yushu",tabId:"cm-tab-2",panelId:"cm-panel-2",cue:"点选一张冠饰原稿。",tab:"玉漱",year:"2026.09",category:"品牌 IP 提案",title:"玉漱 · 冠灵",client:"玉漱 IP 形象设计",description:"为品牌探索十套角色方向。「冠灵」选取不同时期的冠饰与衣纹，以统一的比例和轮廓，把汉、宋、明的造型串成系列。",output:"十套创意提案，图示为「冠灵」系列节选",theme:"porcelain"},
    {key:"zodiac",tabId:"commission-squeeze",panelId:"cm-panel-3",cue:"按住生肖，松手回弹。",tab:"捏捏乐",year:"2026.09",category:"解压玩具",title:"生肖捏捏乐",client:"十二生肖系列产品设计",description:"把十二生肖收进圆润的掌心体量。牛角、兔耳与猴尾保留各自的辨识度，短绒质感和收拢的轮廓让它们像在掌心里打盹。",output:"十二款生肖解压玩具造型设计",theme:"squeeze"},
    {key:"khs",tabId:"commission-khs",panelId:"cm-panel-1",cue:"点海豹，让它跃入泳道。",tab:"KHS 海豹",year:"2025.09",category:"赛事吉祥物",title:"KHS 游泳海豹",client:"KHS 中外青少年游泳赛事",description:"两只斑点海豹戴上泳镜、抬起脚蹼，用同一个起步动作呼应青少年游泳赛。湖蓝与玫粉区分两款角色。",output:"蓝、粉两款赛事吉祥物角色设计",theme:"pool"},
    {key:"liuli",tabId:"commission-liuli",panelId:"cm-panel-4",tab:"琉璃兽",year:"2026",category:"餐饮品牌 IP",title:"一席炉火",client:"南京琉璃兽餐饮管理有限责任公司",description:"我把烤肉店里的一顿饭写成六个角色的故事。趁热跑把火送到桌边，揣火团陪客人等位，雾靛领座替人拉开窗边的椅子。",output:"六款角色的故事、造型三视图与门店场景",theme:"hearth"},
    {key:"yangliu",tabId:"cm-tab-0",panelId:"cm-panel-0",cue:"点选柳、燕，看角色设定。",tab:"杨柳春风",year:"2025.12",category:"校园吉祥物",title:"杨柳与燕妮",client:"济南绿城育华杨柳春风学校",description:"把柳叶、燕子的形态融进发饰和衣摆，让一对校园角色分别带出地域意象与书香气质。",output:"双角色设定、三视图与校园文创延展",theme:"willow"}
  ];
  const originalWidths={"willow-boy":405,"willow-girl":470,"seal-blue-front":652,"seal-pink-front":653,han:575,song:575,ming:575};
  const img=(file,alt)=> {
    const full="media/commission-"+file+".webp";
    const sizes=file.startsWith("willow")?"(max-width:690px) 32vw, 22vw":file.startsWith("seal")?"(max-width:690px) 29vw, 17vw":"(max-width:690px) 29vw, 18vw";
    const variants=originalWidths[file]?` data-sources="media/commission-small/${file}.webp 320w, ${full} ${originalWidths[file]}w" sizes="${sizes}"`:"";
    return `<img data-file="${full}"${variants} alt="${alt}" decoding="async" draggable="false">`;
  };
  const willow=`<div class="cm-art cm-willow"><i class="cm-ring" aria-hidden="true"></i><span class="cm-glyphs" aria-hidden="true">柳　燕</span>
    <div class="cm-pair"><button type="button" class="cm-character" aria-label="认识杨柳">${img("willow-boy","杨柳男孩，柳枝发饰与淡绿长袍")}</button><button type="button" class="cm-character" aria-label="认识燕妮">${img("willow-girl","燕妮的跃起姿态与绕身飘带")}</button></div>
    <span class="cm-colophon">校园角色原稿</span></div>`;
  const porcelain=`<div class="cm-art cm-porcelain"><div class="cm-prints">${[["han","汉"],["song","宋"],["ming","明"]].map(([k,n])=>`<figure>${img(k,"冠灵·"+n+"，玉漱角色设计原稿")}</figure>`).join("")}</div><span class="cm-colophon">冠灵系列 · 汉 / 宋 / 明</span></div>`;
  const pairs = [
    [["tiger","虎"],["monkey","猴"]],
    [["rabbit","兔"],["pig","猪"]],
    [["goat","羊"],["ox","牛"]],
    [["dragon","龙"],["snake","蛇"]],
    [["dog","狗"],["rooster","鸡"]],
    [["rat","鼠"],["horse","马"]]
  ];
  const pool = `<div class="cm-art cm-pool">
    ${[["blue","蓝色"],["pink","粉色"]].map(([color,label])=>`<figure class="cm-front-card cm-swim-card">
      <div class="cm-artwork"><i class="cm-water" aria-hidden="true"></i><i class="cm-lane" aria-hidden="true"></i>${img("seal-"+color+"-front",label+"泳镜和脚蹼的海豹吉祥物正面")}</div>
    </figure>`).join("")}</div>`;
  const squeeze = `<div class="cm-art cm-squeeze">
    ${pairs[0].map(([file,name])=>`<figure class="cm-front-card cm-toy-card"><div class="cm-artwork"><i class="cm-moon" aria-hidden="true"></i><i class="cm-hills" aria-hidden="true"></i><i class="cm-plinth" aria-hidden="true"></i>${img("zodiac-"+file,"生肖"+name+"捏捏乐正面")}</div></figure>`).join("")}
    <div class="cm-pager" role="group" aria-label="切换生肖组合">
      ${pairs.map(([left,right],i)=>`<button type="button" aria-pressed="${i===0}" aria-label="展示${left[1]}与${right[1]}" data-pair="${i}">${left[1]}${right[1]}</button>`).join("")}
    </div></div>`;
  const storyPages = [
    {page:"01",label:"封面",alt:"《一席炉火》封面，红鬃蓝蹄的趁热跑托起一簇火"},
    {page:"03",label:"造型",alt:"趁热跑的正面、侧面和背面造型"},
    {page:"13",label:"等位",alt:"揣火团抱着软火苗，在窗边给客人留了半张长椅"},
    {page:"25",label:"领座",alt:"雾靛领座伸手指向窗边的空桌"}
  ];
  const pageSource = page => "boards/hearth-story/"+page+".webp";
  const keys = projects.map(project=>project.key);
  const crownPages = [6,8,9];
  const bookSources = page => `media/commission-small/hearth-${page}.webp 640w, boards/hearth-story/screen/${page}.webp 1152w, ${pageSource(page)} 1680w`;
  const bookSizes="(max-width:690px) calc(100vw - 36px), (max-width:950px) 56vw, min(60vw,1100px)";
  const hearth = `<div class="cm-art cm-book">
    <figure class="cm-proof"><img alt="${storyPages[0].alt}" data-file="${pageSource("01")}" data-sources="${bookSources("01")}" sizes="${bookSizes}" width="960" height="540" decoding="async" draggable="false"></figure>
    <div class="cm-book-bar"><div class="cm-book-pages" role="group" aria-label="故事集选页">
      ${storyPages.map(({page,label},i)=>`<button type="button" aria-pressed="${i===0}" aria-label="选读第${Number(page)}页，${label}">${label}</button>`).join("")}
    </div><span class="cm-book-folio" aria-live="polite" aria-atomic="true">01 / 26</span></div>
  </div>`;
  function wireBook(art,reduced,changed) {
    const image = art.querySelector("img");
    const folio = art.querySelector(".cm-book-folio");
    const buttons = [...art.querySelectorAll(".cm-book-pages button")];
    const panel=art.closest(".cm-panel");
    const link=panel.querySelector(".cm-book-link");
    let request=0;
    async function select(index,fromLink=false){
      const ticket=++request;
      const {page,alt}=storyPages[index];
      buttons.forEach((item,i)=>item.setAttribute("aria-pressed",String(i===index)));
      folio.textContent=page+" / 26";
      panel.dataset.plate=String(Number(page));
      link.href="boards.html#hearth-story"+(index?"/"+Number(page):"");
      link.firstChild.textContent=index?"从第 "+Number(page)+" 页读故事集 ":"翻阅完整故事集 ";
      if(!fromLink)changed();
      if(!image.hasAttribute("src")){
        image.dataset.file=pageSource(page);
        image.dataset.sources=bookSources(page);
        image.alt=alt;
        return;
      }
      if(image.alt===alt&&image.complete&&image.naturalWidth)return;
      const next=new Image();
      next.sizes=bookSizes;
      next.srcset=bookSources(page);
      next.src=pageSource(page);
      try{await next.decode()}catch{
        next.removeAttribute("srcset");
        next.src=pageSource(page);
        try{await next.decode()}catch{
          if(ticket===request)folio.textContent="载入失败，请重试";
          return;
        }
      }
      if(ticket!==request)return;
      if(next.srcset)image.srcset=next.srcset;else image.removeAttribute("srcset");
      image.src=next.src;
      image.removeAttribute("data-file");
      image.alt=alt;
      if(!fromLink&&!reduced.matches&&image.animate){
        image.getAnimations().forEach(animation=>animation.cancel());
        image.animate([{opacity:.5},{opacity:1}],{duration:240,easing:"ease-out"});
      }
    }
    buttons.forEach((button,index)=>button.addEventListener("click",()=>select(index)));
    return page=>select(Math.max(0,storyPages.findIndex(item=>Number(item.page)===page)),true);
  }
  function wirePairs(host) {
    const stage=host.querySelector(".cm-squeeze");
    const buttons=[...stage.querySelectorAll("[data-pair]")];
    const pictures=stage.querySelectorAll("img");
    let request=0;
    buttons.forEach((btn,i)=>btn.addEventListener("click",async()=>{
      const version=++request;
      if(btn.getAttribute("aria-pressed")==="true")return;
      const next=pairs[i].map(([file])=>{const im=new Image();im.src="media/commission-zodiac-"+file+".webp";return im;});
      try{await Promise.all(next.map(im=>im.decode()))}catch{if(version===request)stage.closest(".cm-panel").querySelector(".cm-response").textContent="这对生肖尚未载入，可再点一次。";return;}
      if(version!==request)return;
      pairs[i].forEach(([,name],index)=>{
        pictures[index].alt="生肖"+name+"捏捏乐正面";pictures[index].src=next[index].src;
        pictures[index].removeAttribute("data-file");
        pictures[index].closest(".cm-artwork").classList.remove("cm-imprint");
        pictures[index].closest(".cm-artwork").querySelector(".cm-activate").setAttribute("aria-label","轻捏生肖"+name);
      });
      buttons.forEach((other,index)=>other.setAttribute("aria-pressed",String(index===i)));
      stage.closest(".cm-panel").querySelector(".cm-response").textContent="轻捏"+pairs[i].map(p=>p[1]).join("或")+"，看看手感。";
    }));
  }
  function wireSoftPress(button,sheet) {
    let contact=null;
    const release=()=>{contact=null;sheet.classList.remove("cm-held")};
    button.addEventListener("pointerdown",e=>{
      if(!e.isPrimary||e.button!==0)return;
      sheet.querySelector("img").getAnimations?.().forEach(animation=>animation.cancel());
      contact={id:e.pointerId,x:e.clientX,y:e.clientY};
      sheet.classList.add("cm-held");
    });
    button.addEventListener("pointermove",e=>{
      if(contact?.id===e.pointerId&&Math.hypot(e.clientX-contact.x,e.clientY-contact.y)>12)release();
    });
    for(const type of ["pointerup","pointercancel","pointerleave","blur"])button.addEventListener(type,release);
    button.addEventListener("keydown",e=>{
      if(e.key!==" "&&e.key!=="Enter")return;
      e.preventDefault();
      if(!e.repeat)sheet.classList.add("cm-held");
    });
    button.addEventListener("keyup",e=>{
      if(!sheet.classList.contains("cm-held")||(e.key!==" "&&e.key!=="Enter"))return;
      e.preventDefault();release();button.click();
    });
  }
  function wireArt(panel,reduced,changed) {
    const art=panel.querySelector(".cm-art"),response=panel.querySelector(".cm-response"),theme=panel.dataset.theme;
    if(theme==="hearth")return wireBook(art,reduced,changed);
    const frames=(node,keys,options)=>{if(!reduced.matches&&node.animate){node.getAnimations().forEach(a=>a.cancel());node.animate(keys,options)}};
    const sheets=Array.from(art.querySelectorAll(theme==="willow"?".cm-character":theme==="porcelain"?".cm-prints figure":".cm-artwork"));
    sheets.forEach((sheet,i)=>{
      const im=sheet.querySelector("img");
      const btn=theme==="willow"?sheet:document.createElement("button");
      if(btn!==sheet){
        btn.type="button";btn.className="cm-activate";
        const label=theme==="pool"?["湖蓝海豹起跳","玫粉海豹起跳"][i]:theme==="porcelain"?"查看"+["汉","宋","明"][i]+"代冠灵原稿":"轻捏生肖"+pairs[0][i][1];
        btn.setAttribute("aria-label",label);sheet.append(btn);
      }
      if(theme==="porcelain"||theme==="willow")btn.setAttribute("aria-pressed","false");
      if(theme==="squeeze")wireSoftPress(btn,sheet);
      btn.addEventListener("click",()=>{
        const options={duration:540,easing:"cubic-bezier(.24,.69,.23,1)"};
        if(theme==="willow"||theme==="porcelain"){
          sheets.forEach((s,j)=>{s.classList.toggle("cm-current",i===j);(s.matches("button")?s:s.querySelector(".cm-activate")).setAttribute("aria-pressed",String(i===j))});
          const isWillow=theme==="willow";
          const names=isWillow?["杨柳","燕妮"]:["冠灵 · 汉","冠灵 · 宋","冠灵 · 明"];
          const notes=isWillow?["柳枝藏进发饰，淡绿的长袍取色于春柳。","燕妮腾身时，飘带顺着飞燕的弧线扬起。"]:["赭红卷纹沿着衣摆向上，呼应高冠上的红色。","浅青与米白收在交领和衣褶间，腰身留出大片素色。","深蓝花纹落在白色袍面，和身后的青花瓷相呼应。"];
          art.querySelector(".cm-colophon").textContent=names[i];
          response.textContent=notes[i];
          if(theme==="porcelain"){
            const link=panel.querySelector(".cm-book-link");
            panel.dataset.plate=String(crownPages[i]);
            link.href="boards.html#yushu-ip/"+crownPages[i];
            link.firstChild.textContent="翻阅《"+names[i]+"》原稿 ";
            changed();
          }
          if(theme==="willow")frames(im,[{transform:"translateY(0) rotate(0)"},{transform:i?"translateY(-12px) rotate(4deg)":"translateY(-7px) rotate(-4deg)",offset:.36},{transform:"none"}],options);
          return;
        }
        if(theme==="pool"){
          sheets.forEach(s=>s.classList.toggle("cm-imprint",s===sheet));
          frames(im,[{transform:"none"},{transform:"translateY(3%) rotate(-4deg)",offset:.16},{transform:"translate(3%,-12%) rotate(6deg)",offset:.52},{transform:"none"}],{...options,duration:700});
          const lane=sheet.querySelector(".cm-lane");frames(lane,[{backgroundPositionX:"0px"},{backgroundPositionX:"32px"}],{duration:710,easing:"ease-out"});
          const water=sheet.querySelector(".cm-water");frames(water,[{translate:"0 0"},{translate:"-1% 6%",offset:.3},{translate:"1% -5%",offset:.64},{translate:"0 0"}],options);
          response.textContent=(i?"玫粉":"湖蓝")+"海豹 · 越过泳道线";
        }else if(theme==="squeeze"){
          sheets.forEach(s=>s.classList.toggle("cm-imprint",s===sheet));
          frames(im,[{transform:"translateY(1.5%) scale(1.08,.8)"},{transform:"translateY(-2%) scale(.97,1.04)",offset:.42},{transform:"scale(1.015,.98)",offset:.72},{transform:"none"}],{...options,duration:420});
          response.textContent=im.alt.replace("正面","")+" · 回弹";
        }
      });
    });
  }
  function mount() {
    let host=document.getElementById("journey");
    if(!host){const works=document.getElementById("works");if(!works)return;host=document.createElement("section");host.id="journey";works.before(host)}
    if(host.hasAttribute("data-commissions"))return;
    host.dataset.commissions="";host.setAttribute("aria-labelledby","cm-title");
    const art={willow,pool,porcelain,squeeze,hearth};
    host.innerHTML=`<div class="cm-shell"><header class="cm-head"><div><p class="cm-eyeline" lang="en">Selected commissions</p><h2 id="cm-title">委托设计经历</h2></div>
      <div class="cm-tabs" role="tablist" aria-label="选择委托案例">${projects.map(p=>`<button id="${p.tabId}" type="button" role="tab" aria-controls="${p.panelId}">${p.tab}</button>`).join("")}</div></header>
      <div class="cm-panels">${projects.map(p=>`<section id="${p.panelId}" data-theme="${p.theme}" class="cm-panel" tabindex="0" role="tabpanel" aria-labelledby="${p.tabId}" hidden><div class="cm-copy">
        <p class="cm-meta"><time datetime="${p.year.replace(".","-")}">${p.year}</time><span>${p.category}</span></p><h3>${p.title}</h3>
        <p class="cm-client">${p.client}</p><p class="cm-description">${p.description}</p>
        <dl><dt>交付内容</dt><dd>${p.output}</dd></dl>
        <div class="cm-actions">${p.theme==="hearth"?'<a class="cm-book-link" href="boards.html#hearth-story">翻阅完整故事集 <span aria-hidden="true">↗</span></a>':p.theme==="porcelain"?'<a class="cm-book-link" href="boards.html#yushu-ip">翻阅玉漱提案 <span aria-hidden="true">↗</span></a>':""}<button type="button" class="cm-share" data-share-view="commission">分享此委托</button></div></div>
        <div class="cm-sample">${art[p.theme]}${p.cue?`<p class="cm-response" role="status" aria-live="polite">${p.cue}</p>`:""}</div></section>`).join("")}</div></div>`;
    const buttons=[...host.querySelectorAll('[role="tab"]')],panels=[...host.querySelectorAll('[role="tabpanel"]')];
    wirePairs(host);
    const reduced=matchMedia("(prefers-reduced-motion:reduce)");
    let active=-1,visible=false;
    const restorers=panels.map(panel=>wireArt(panel,reduced,rememberChoice));
    function selectedURL(){
      const url=new URL(location.href);
      url.searchParams.set("commission",keys[active]);
      const plate=Number(panels[active].dataset.plate);
      if(plate>1)url.searchParams.set("plate",plate);
      else url.searchParams.delete("plate");
      url.hash="journey";
      return url;
    }
    function shareAddress(){
      const url=selectedURL();
      const share=panels[active].querySelector(".cm-share");
      const copy=new URL(location.pathname,location.origin);
      for(const key of ["commission","plate"])if(url.searchParams.has(key))copy.searchParams.set(key,url.searchParams.get(key));
      copy.hash="journey";
      share.dataset.sharePath=copy.href;
      share.dataset.shareTitle=projects[active].title+" · 何星霆的委托设计";
      return url;
    }
    function rememberChoice(){
      const url=shareAddress();
      if(url.href!==location.href)history.replaceState(history.state,"",url);
    }
    const load=i=>{
      panels[i].querySelectorAll("img[data-file]").forEach(im=>{
        if(im.dataset.sources){im.srcset=im.dataset.sources;im.removeAttribute("data-sources")}
        im.src=im.dataset.file;im.removeAttribute("data-file");
      });
    };
    function show(index,focus=false,animate=true) {
      if (active===index)return;
      const direction=active<0||index>active?1:-1;
      active=index;
      shareAddress();
      if(visible)load(index);
      buttons.forEach((btn,i)=>{btn.setAttribute("aria-selected",String(i===index));btn.tabIndex=i===index?0:-1;panels[i].hidden=i!==index});
      if(focus)buttons[index].focus({preventScroll:true});
      if(animate&&!reduced.matches){
        const surface=panels[index].querySelector(".cm-art");
        surface.getAnimations().forEach(a=>a.cancel());
        surface.animate?.([{opacity:.22,transform:"translateX("+direction*18+"px)"},{opacity:1,transform:"none"}],{duration:360,easing:"cubic-bezier(.2,.8,.18,1)"});
        const copy=panels[index].querySelector(".cm-copy");copy.getAnimations().forEach(a=>a.cancel());
        copy.animate?.([{opacity:.22,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:330,easing:"ease-out"});
      }
    }
    buttons.forEach((btn,i)=>{
      btn.addEventListener("click",()=>{show(i);rememberChoice()});
      btn.addEventListener("keydown",event=>{
        const count=buttons.length;
        const next={ArrowLeft:(i+count-1)%count,ArrowRight:(i+1)%count,Home:0,End:count-1}[event.key];
        if(next!==undefined){event.preventDefault();show(next,true);rememberChoice()}
      });
    });
    // Swipe through the paper samples while leaving vertical page gestures native.
    let start,swipedAt=-1000;
    host.addEventListener("click",e=>{
      if(e.detail && performance.now()-swipedAt<250 && e.target.closest(".cm-art")){
        e.preventDefault();e.stopPropagation();
      }
    },true);
    host.querySelector(".cm-panels").addEventListener("pointerdown",e=>{
      if(e.pointerType==="touch"&&e.target.closest(".cm-art")&&!e.target.closest(".cm-pager,.cm-book-bar"))start=[e.pointerId,e.clientX,e.clientY];
    });
    host.addEventListener("pointerup",e=>{
      if(!start||start[0]!==e.pointerId)return;
      const dx=e.clientX-start[1],dy=e.clientY-start[2];start=null;
      if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.5){
        swipedAt=performance.now();
        show((active+(dx<0?1:buttons.length-1))%buttons.length);
        rememberChoice();
      }
    });
    host.addEventListener("pointercancel",()=>{start=null});
    function selectFromHash() {
      const addr=new URL(location.href);
      const chosen=keys.indexOf(addr.searchParams.get("commission"));
      if(addr.hash==="#journey"&&chosen!==-1){
        show(chosen,false,false);
        const plate=Number(addr.searchParams.get("plate"));
        if(restorers[chosen])restorers[chosen](plate);
        if(projects[chosen].theme==="porcelain"&&crownPages.includes(plate)){
          panels[chosen].querySelectorAll(".cm-activate")[crownPages.indexOf(plate)].click();
        }
        shareAddress();
        return true;
      }
      if(addr.hash!=="#journey"&&addr.searchParams.has("commission")){
        addr.searchParams.delete("commission");addr.searchParams.delete("plate");
        history.replaceState(history.state,"",addr);
      }
      const anchor=location.hash.slice(1);
      const index=projects.findIndex(project=>project.tabId===anchor||project.panelId===anchor);
      if(index<0)return false;
      show(index);
      requestAnimationFrame(()=>host.scrollIntoView({block:"start",behavior:"instant"}));
      return true;
    }
    host.addEventListener("click",e=>{
      const link=e.target.closest(".cm-book-link");
      if(!link||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const selected=panels[active].querySelector('.cm-book-pages [aria-pressed="true"],.cm-prints [aria-pressed="true"]');
      const picks=[...panels[active].querySelectorAll(".cm-book-pages button,.cm-prints .cm-activate")];
      history.replaceState({...history.state,commissionReturn:{key:keys[active],pick:picks.indexOf(selected),top:link.getBoundingClientRect().top}},"");
    });
    const back=performance.getEntriesByType("navigation")[0]?.type==="back_forward"&&history.state?.commissionReturn;
    const explicit=location.hash==="#journey"&&keys.includes(new URL(location.href).searchParams.get("commission"));
    const positionKey="atlas.commission-position";
    let saved=null;
    try{saved=JSON.parse(sessionStorage.getItem(positionKey))}catch{}
    window.addEventListener("pagehide",()=>{
      const rect=host.getBoundingClientRect();
      if(location.hash!=="#journey")return;
      const top=rect.top<innerHeight&&rect.bottom>0?Math.round(rect.top):null;
      try{sessionStorage.setItem(positionKey,JSON.stringify({href:location.href,top}))}catch{}
    });
    // Older history entries stored the former tab index. Only these two cases link to a book.
    const returnKey=back && (back.key || ({2:"yushu",4:"liuli"})[back.tab]);
    const returnIndex=keys.indexOf(returnKey);
    if(returnKey==="yushu"||returnKey==="liuli"){
      show(returnIndex,false,false);
      load(returnIndex);
      panels[returnIndex].querySelectorAll(".cm-book-pages button,.cm-prints .cm-activate")[back.pick]?.click();
      const link=panels[returnIndex].querySelector(".cm-book-link");
      window.addEventListener("pageshow",()=>requestAnimationFrame(()=>{
        const top=Number.isFinite(back.top)?Math.max(0,Math.min(innerHeight-44,back.top)):0;
        window.scrollBy({top:link.getBoundingClientRect().top-top,behavior:"instant"});
        link.focus({preventScroll:true});
      }),{once:true});
    }else if(!selectFromHash())show(0);
    if(explicit&&!back){
      const isRestore=performance.getEntriesByType("navigation")[0]?.type!=="navigate";
      window.addEventListener("pageshow",()=>requestAnimationFrame(()=>{
        if(isRestore&&saved?.href===location.href&&saved.top===null)return;
        const margin=parseFloat(getComputedStyle(host).scrollMarginTop)||0;
        const top=isRestore&&saved?.href===location.href&&Number.isFinite(saved.top)?saved.top:margin;
        window.scrollBy({top:host.getBoundingClientRect().top-top,behavior:"instant"});
      }),{once:true});
    }
    window.addEventListener("pageshow",()=>{
      if(!history.state?.commissionReturn)return;
      const state={...history.state};
      delete state.commissionReturn;
      history.replaceState(state,"");
    });
    window.addEventListener("hashchange",selectFromHash);
    if("IntersectionObserver" in window){
      const watcher=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){visible=true;load(active);watcher.disconnect()}},{rootMargin:"250px"});
      watcher.observe(host);
    }else{visible=true;load(active)}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
