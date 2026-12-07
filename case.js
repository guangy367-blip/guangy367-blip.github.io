(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const catalog = window.catalog || {};
  const playNames = {monkey:"磁吸猴山",cabinet:"拉开抽屉",beasts:"为瑞兽配愿",dufu:"抽纸起风"};
  // Crop centres and widths are percentages of the existing original plates.
  const workshopPages = {
    monkey:{chapter:3, question:"灵猴怎样挂上山石？", action:"亲手摆一座猴山", views:[
      {page:5,crop:[31.8,82.3,55],label:"看磁扣",copy:"山石的凹面和灵猴背部各嵌着一枚圆形磁扣。",alt:"并排的两个局部，灰色山石和红色猴背各有一个圆形磁扣"},
      {page:6,crop:[66,57,43.4],label:"看落点",copy:"五种猴姿分落在石眼与山腰，换个位置便是另一种组合。",alt:"红色灵猴从太湖石的石眼探出，或伸手攀住山腰"}
    ]},
    cabinet:{chapter:2, question:"抽屉是怎样变成舞台的？", action:"开一次抽屉", views:[
      {page:7,crop:[34.3,82.7,29],label:"看拉环",copy:"手指穿过铜环，向外拉动木质前板。",alt:"木纹前板上的金色圆环和花形五金底座"},
      {page:7,crop:[68.3,23.5,60],label:"看开柜",copy:"抽屉拉开，四位小官并排露面，各自的姿态成了一出小戏。",alt:"拉开的木抽屉里，并排站着蓝袍、红袍、黄袍与打瞌睡的四位小官"}
    ]},
    beasts:{chapter:3, question:"瑞兽在手里怎么玩？", action:"给瑞兽配一枚祝愿牌", views:[
      {page:9,crop:[79.9,19.6,39.2],label:"摸一摸",copy:"手掌托住小麒麟圆润的身体，指尖轻触头顶的独角。",alt:"一双手托住白色小麒麟，食指触到青绿色独角"},
      {page:9,crop:[61.7,60.4,76],label:"换一枚",copy:"翻起小龙，底面露出磁座，正好接住手里的「自在」祝愿牌。",alt:"小龙露出底部的圆形磁座，一只手拿着自在祝愿牌准备吸附"}
    ]},
    dufu:{chapter:2, question:"屋顶上的风从哪里来？", action:"亲手抽一张纸", views:[
      {page:4,crop:[78,45.5,43.8],label:"开盖补纸",copy:"把茅顶整个提起，下面的内腔刚好收进一叠纸巾。",alt:"屋顶被提起，露出小屋里盛放纸巾的内腔"},
      {page:4,crop:[24.6,46,45],label:"轻抽即取",copy:"从杜甫身旁的屋脊抽出纸巾，薄纸被手指带起，像一阵秋风。",alt:"一只手从茅屋顶上提起一张纸巾，杜甫伏在开口旁"}
    ]}
  };
  const order = ["monkey", "cabinet", "beasts", "dufu"].filter(key => catalog[key]?.sections?.length);
  if (!order.length) { $("pages").textContent = "作品暂时无法读取。请返回作品索引重试。"; return; }

  const entries = [], plates = [], groups = new Map();
  const mobile = matchMedia("(max-width:780px)");
  let current = -1, positions = [], frame = 0;

  function node(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }
  function route(key, chapter = 1) {
    const url = new URL(location.href);
    url.searchParams.set("p", key);
    url.hash = chapter > 1 ? "chapter-" + chapter : "";
    return url;
  }
  function resolvedEntry() {
    const url = new URL(location.href);
    const key = groups.has(url.searchParams.get("p")) ? url.searchParams.get("p") : order[0];
    const n = Number(/^#chapter-(\d+)$/.exec(url.hash)?.[1] || 1);
    const group = groups.get(key);
    return group.start + Math.max(0, Math.min(group.count - 1, n - 1));
  }
  function setAddress(method, index) {
    const entry = entries[index];
    const url = route(entry.key, entry.number);
    if (url.href !== location.href) {
      try { history[method](null, "", url); } catch (_) { /* file previews may restrict URL state. */ }
    }
  }
  function navigation(link, index) {
    link.addEventListener("click", e => {
      if (e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();jump(index, true);
    });
  }
  function workshopProof(key, work, start) {
    const sample=workshopPages[key];
    const panel=node("section","case-proof");
    panel.dataset.proof=key;
    const question=node("h2","proof-question",sample.question);
    question.id=key+"-proof-title";
    panel.setAttribute("aria-labelledby",question.id);
    const photo=node("div","proof-photo");
    photo.id=key+"-proof-photo";
    const notes=node("div","proof-notes");
    const choices=node("div","proof-choices");
    choices.setAttribute("role","group");
    choices.setAttribute("aria-label","选择要看的动作");
    const caption=node("p","proof-caption");
    caption.setAttribute("aria-live","polite");
    caption.setAttribute("aria-atomic","true");
    const source=node("a","proof-source");
    const action=node("a","chapter-workshop",sample.action+" ↗");
    action.href="case-play.html?p="+key+"&from="+sample.chapter;
    const buttons=[], images=[];
    let selected=-1, requested=0;
    function select(index) {
      requested=index;
      const ready=images[index].complete && images[index].naturalWidth>0;
      photo.setAttribute("aria-busy",String(!ready));
      if(selected===index)return;
      if(selected!==-1 && !ready)return;
      selected=index;
      const view=sample.views[index];
      buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(index===i)));
      images.forEach((img,i)=>{
        img.classList.toggle("on",index===i);
        img.setAttribute("aria-hidden",String(index!==i));
      });
      caption.textContent=view.copy;
      source.textContent="原展板 · "+work.sections[view.page-1].title+" ↗";
      source.href=route(key,view.page).href;
    }
    sample.views.forEach((view,i)=>{
      const info=work.sections[view.page-1].images[0];
      const [cx,cy,width]=view.crop;
      const img=node("img","proof-print");
      img.width=info.w;img.height=info.h;img.alt=view.alt;img.draggable=false;
      img.loading="lazy";img.decoding="async";
      img.style.width=(10000/width)+"%";
      img.style.transform="translate("+(-cx)+"%,"+(-cy)+"%)";
      if(info.small){
        img.sizes="(max-width:680px) "+Math.round(10000/width)+"vw, "+Math.round(50000/width)+"px";
        img.srcset=info.small+" 720w, "+info.src+" "+info.w+"w";
      }
      img.addEventListener("load",()=>{if(requested===i)select(i)});
      img.addEventListener("error",()=>{
        if(info.small && img.srcset){
          img.removeAttribute("srcset");
          img.src=info.small;
        } else if(requested===i){
          photo.setAttribute("aria-busy","false");
        }
      });
      img.src=info.src;
      photo.append(img);images.push(img);
      const button=node("button","",view.label);
      button.type="button";
      button.setAttribute("aria-controls",photo.id);
      button.addEventListener("click",()=>select(i));
      button.addEventListener("keydown",e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
        e.preventDefault();
        const next=e.key==="Home"?0:e.key==="End"?buttons.length-1:1-i;
        select(next);
        buttons[next].focus();
      });
      choices.append(button);buttons.push(button);
    });
    source.addEventListener("click",e=>{
      if(e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      e.preventDefault();
      jump(start+sample.views[selected].page-1,true);
      $("reader").focus({preventScroll:true});
    });
    const links=node("div","proof-links");
    links.append(action,source);
    notes.append(question,choices,caption,links);panel.append(photo,notes);select(0);
    return panel;
  }
  function loadImage(record) {
    if (record.loaded) return;
    record.loaded = true;
    const {info, img} = record;
    if (info.small) {
      img.sizes = "(max-width:780px) 100vw, (min-width:2000px) 1660px, 84vw";
      img.srcset = info.small + " 720w, " + info.src + " " + info.w + "w";
    }
    img.src = info.src;
  }

  for (const [groupIndex, key] of order.entries()) {
    const work = catalog[key], start = entries.length;
    const project = node("div", "projects");
    const header = node("a", "project-link"); header.href = route(key).href;
    header.append(node("small", "", String(groupIndex + 1).padStart(2,"0")), node("span","",work.title), node("i"));
    navigation(header,start);
    const list = node("div","project-chapters");project.append(header,list);$("outline").append(project);
    groups.set(key,{start,count:work.sections.length,project});
    $("work-select").add(new Option(work.title,key));

    for (const [pos, section] of work.sections.entries()) {
      const index = entries.length, number = pos + 1;
      const entry = node("section","chapter"); entry.id = key + "-" + number;
      entry.setAttribute("aria-label",work.title + " · " + section.title);
      const link = node("a","chapter-link",section.title);link.href=route(key,number).href;
      navigation(link,index);list.append(link);
      const firstPlate = plates.length;
      for (const info of section.images) {
        const img = node("img");img.width=info.w;img.height=info.h;img.alt=info.alt||section.title;img.decoding="async";img.draggable=false;
        img.dataset.plate = plates.length;
        img.style.aspectRatio = info.w + " / " + info.h;
        plates.push({info,img,loaded:false});
        entry.append(img);
      }
      const workshop = workshopPages[key];
      if (number === workshop.chapter) {
        entry.append(workshopProof(key, work, start));
      }
      entries.push({key,number,entry,link,firstPlate,title:section.title});
      $("pages").append(entry);
    }
  }

  const chromeHeight = () => mobile.matches ? document.querySelector(".mobile-bar").offsetHeight : 0;
  function measure() {
    positions = entries.map(({entry}) => entry.getBoundingClientRect().top + window.scrollY);
  }
  function mark(index) {
    if (current===index) return;
    const previous = entries[current], record = entries[index], group = groups.get(record.key);
    if (previous) previous.link.removeAttribute("aria-current");
    if (!previous || previous.key!==record.key) {
      if (previous) groups.get(previous.key).project.removeAttribute("data-active");
      group.project.setAttribute("data-active","");
      $("work-select").value=record.key;
      $("section-select").replaceChildren();
      for(let n=0;n<group.count;n++) {
        const chapter=entries[group.start+n];
        $("section-select").add(new Option((n+1)+"/"+group.count+" · "+chapter.title,group.start+n));
      }
    }
    current=index;
    const playHref="case-play.html?p="+record.key+"&from="+record.number;
    for (const id of ["desktop-play","mobile-play"]) {
      $(id).href=playHref;
      $(id).setAttribute("aria-label",catalog[record.key].title+" · "+playNames[record.key]+"互动");
    }
    $("play-name").textContent=playNames[record.key];
    record.link.setAttribute("aria-current","location");
    $("section-select").value=String(index);$("read-name").textContent=catalog[record.key].title;
    $("read-step").textContent=record.number+" / "+group.count;
    document.title=catalog[record.key].title+" · "+record.title+" | 何星霆";
    if (!mobile.matches && !$("outline").matches(":hover")) {
      const a=record.link.getBoundingClientRect(), box=$("outline").getBoundingClientRect();
      if (a.top<box.top || a.bottom>box.bottom) $("outline").scrollTop+=a.top-box.top-box.height*.45;
    }
  }
  function read() {
    frame=0;
    const sightline=window.scrollY+chromeHeight()+Math.min(100,innerHeight*.12);
    let lo=0,hi=entries.length;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(positions[mid]<=sightline)lo=mid;else hi=mid;}
    // A short final board can be fully visible before its top reaches the reading line.
    if (window.scrollY > 0 && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) lo=entries.length-1;
    mark(lo);setAddress("replaceState",lo);
    const group=groups.get(entries[lo].key);
    const start=positions[group.start], end=positions[group.start+group.count] ?? ($("pages").getBoundingClientRect().bottom+scrollY);
    const span=Math.max(1,end-start-innerHeight+chromeHeight());
    $("meter").value=Math.max(0,Math.min(100,(window.scrollY+chromeHeight()-start)/span*100));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(read)}
  function jump(index,write) {
    const rec=entries[index];if(!rec)return;
    if(write)setAddress("pushState",index);
    loadImage(plates[rec.firstPlate]);
    const top=Math.max(0,positions[index]-chromeHeight());
    window.scrollTo({top,behavior:"instant"});mark(index);schedule();
  }
  $("work-select").addEventListener("change",()=>jump(groups.get($("work-select").value).start,true));
  $("section-select").addEventListener("change",()=>jump(Number($("section-select").value),true));
  $("reader").addEventListener("keydown",e=>{
    if(e.target!==$("reader") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !["ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();jump(Math.max(0,Math.min(entries.length-1,current+(e.key==="ArrowRight"?1:-1))),true);
  });
  measure();
  const target=resolvedEntry();
  plates[entries[target].firstPlate].img.fetchPriority="high";
  jump(target,false);
  if ("IntersectionObserver" in window) {
    const lazy=new IntersectionObserver(hit=>{
      for(const change of hit)if(change.isIntersecting){
        loadImage(plates[Number(change.target.dataset.plate)]);lazy.unobserve(change.target);
      }
    },{rootMargin:mobile.matches?"45% 0px":"80% 0px"});
    plates.forEach(item=>lazy.observe(item.img));
  } else {
    // Native lazy-loading fallback for browsers without IntersectionObserver.
    plates.forEach(item=>{item.img.loading="lazy";loadImage(item)});
  }
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",()=>{measure();schedule()},{passive:true});
  addEventListener("popstate",()=>jump(resolvedEntry(),false));
  addEventListener("pageshow",()=>{measure();schedule()});

})();
