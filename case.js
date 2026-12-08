(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const catalog = window.catalog || {};
  const playNames = {monkey:"磁吸猴山",cabinet:"拉开抽屉",beasts:"为瑞兽配愿",dufu:"抽纸起风"};
  // Centre/width percentages reproduce the original framing if a detail print is unavailable.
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
  const objectOpenings = {
    monkey: `<div class="case-opening case-opening-monkey">
  <section class="case-object-intro">
    <div class="case-object-heading"><p class="case-object-type">磁吸摆件</p><h2>猴山</h2><p class="case-object-lead">一块太湖石，五只朱猴。山石间的孔洞给每只猴子留了一个落脚处。</p></div>
    <figure class="case-object-view"><img src="media/index-object-monkey.webp" width="945" height="960" alt="灰色太湖石的完整造型，五只朱红色猴子从不同方向攀上山石" decoding="async" loading="lazy" draggable="false"></figure>
  </section>
  <section class="case-object-detail">
    <figure><img src="media/case-proof-monkey-2.webp" width="625" height="375" alt="弯曲的朱猴手臂绕过灰色石眼，身侧另一只猴子伸向石壁" decoding="async" loading="lazy" draggable="false"></figure>
    <div><h3>朱猴怎样挂上石眼？</h3><p>有的从洞口探出头，有的举着手臂攀在石腰。猴背和山石凹面各藏着一枚圆形磁扣，对准便能停稳。取下换个石眼，猴群的姿态也跟着变。</p><a href="case-play.html?p=monkey&amp;from=3&amp;reader=work">试着摆一座猴山</a></div>
  </section>
  <h3 class="case-board-heading">原作展板</h3>
</div>`,
    cabinet: `<div class="case-opening case-opening-cabinet">
  <section class="case-object-intro">
    <div class="case-object-heading"><p class="case-object-type">抽屉角色摆件</p><h2>开柜抓现行</h2><p class="case-object-lead">关上是木柜，拉开是一场小戏。四个小贼挤在同一个抽屉里，各忙各的。</p></div>
    <figure class="case-object-view"><img src="media/case-proof-cabinet-2.webp" width="864" height="518" alt="拉开的木抽屉中，蓝袍、红袍、黄袍与睡去的四个角色完整并排" decoding="async" loading="lazy" draggable="false"></figure>
  </section>
  <section class="case-object-detail">
    <figure><img src="media/case-proof-cabinet-1.webp" width="418" height="251" alt="木抽屉前板上的花形铜座和可以拉动的金色圆环" decoding="async" loading="lazy" draggable="false"></figure>
    <div><h3>从一枚拉环开场</h3><p>手指扣住木板上的铜环，向外一拉，四个角色一起露面。放哨、行窃、装无辜和打瞌睡的姿势，把被人撞见的一瞬间留在了柜子里。</p><a href="case-play.html?p=cabinet&amp;from=2&amp;reader=work">亲手拉开抽屉</a></div>
  </section>
  <h3 class="case-board-heading">原作展板</h3>
</div>`,
    beasts: `<div class="case-opening case-opening-beasts">
  <section class="case-object-intro">
    <div class="case-object-heading"><p class="case-object-type">瑞兽桌面摆件</p><h2>怪兽很灵</h2><p class="case-object-lead">张着圆口的是貔貅，顶着独角的是麒麟。它们与小龙、石狮和玄武一起，组成五只可以托在掌心的瑞兽。</p></div>
    <figure class="case-object-view"><img src="media/index-object-beasts.webp" width="960" height="561" alt="朱红色貔貅张开嘴坐在白色麒麟身旁，麒麟头顶立着一只青色的角，两件摆件的全身都清晰可见" decoding="async" loading="lazy" draggable="false"></figure>
  </section>
  <section class="case-object-detail">
    <figure><img src="media/case-proof-beasts-2.webp" width="1094" height="781" alt="手掌托起小龙，底部圆形磁座与另一只手中的自在祝愿牌相对" decoding="async" loading="lazy" draggable="false"></figure>
    <div><h3>把祝愿扣进掌心</h3><p>托起小龙，翻过来就能看见底面的磁座。把写着「自在」的圆牌轻轻吸上，再把瑞兽放回桌上，一句祝愿便藏在它脚下。</p><a href="case-play.html?p=beasts&amp;from=3&amp;reader=work">给瑞兽配一枚祝愿牌</a></div>
  </section>
  <h3 class="case-board-heading">原作展板</h3>
</div>`,
    dufu: `<div class="case-opening case-opening-dufu">
  <section class="case-object-intro">
    <div class="case-object-heading"><p class="case-object-type">茅屋纸巾盒</p><h2>杜甫的屋顶又飞了</h2><p class="case-object-lead">三层茅檐是一只纸巾盒的上盖。杜甫伏在屋顶，身旁露出一片白纸，等着下一阵风。</p></div>
    <figure class="case-object-view"><img src="media/index-object-dufu.webp" width="960" height="718" alt="完整的茅屋纸巾盒，杜甫趴在三层茅檐的屋顶，身旁探出一张白纸" decoding="async" loading="lazy" draggable="false"></figure>
  </section>
  <section class="case-object-detail">
    <figure><img src="media/case-proof-dufu-2.webp" width="648" height="559" alt="手指从趴在屋顶的杜甫身旁抽出白色纸巾" decoding="async" loading="lazy" draggable="false"></figure>
    <div><h3>从屋脊抽起一阵风</h3><p>纸巾从杜甫身旁的屋脊开口穿出来。抽走一张，下一张又在屋顶立起；等到纸巾用完，提起整个茅顶就能补纸。</p><a href="case-play.html?p=dufu&amp;from=2&amp;reader=work">亲手抽一张纸</a></div>
  </section>
  <h3 class="case-board-heading">原作展板</h3>
</div>`
  };
  const order = ["monkey", "cabinet", "beasts", "dufu"].filter(key => catalog[key]?.sections?.length);
  if (!order.length) { document.documentElement.classList.remove("reader-active"); $("pages").textContent = "作品暂时无法读取。请返回作品索引重试。"; return; }

  const fixedWork = document.body.dataset.work || "";
  const entries = [], plates = [], groups = new Map();
  const mobile = matchMedia("(max-width:780px)");
  const mobileBar=document.querySelector(".mobile-bar");
  let current = -1, positions = [], frame = 0, lastY = 0;
  const pages=$("pages");
  let pageWidth=0,pageHeight=0,viewHeight=0,barHeight=0,compact=mobile.matches;
  let place=null,navFocus=null;

  function node(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }
  function route(key, chapter = 1) {
    const url = new URL(location.href);
    if(fixedWork) {
      url.pathname=url.pathname.replace(/[^/]+$/,key+".html");
      url.searchParams.delete("p");
    }else url.searchParams.set("p", key);
    url.hash = chapter > 1 ? "chapter-" + chapter : "";
    return url;
  }
  function resolvedEntry() {
    const url = new URL(location.href);
    const requested=fixedWork ? url.pathname.split("/").pop().replace(/\.html$/,"") : url.searchParams.get("p");
    const key = groups.has(requested) ? requested : order[0];
    const n = Number(/^#chapter-(\d+)$/.exec(url.hash)?.[1] || 1);
    const group = groups.get(key);
    return group.start + Math.max(0, Math.min(group.count - 1, n - 1));
  }
  function setAddress(method, index) {
    const entry = entries[index];
    const url = route(entry.key, entry.number);
    if (url.href !== location.href) {
      const depth = (history.state?.caseDepth || 0) + (method === "pushState" ? 1 : 0);
      try { history[method]({...history.state, caseDepth:depth}, "", url); } catch (_) { /* file previews may restrict URL state. */ }
    }
  }
  function navigation(link, index) {
    link.addEventListener("click", e => {
      if (e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();jump(index, true);
    });
  }
  const indexURL = new URL("index.html",document.baseURI);
  function isIndex(href) {
    if (!href) return false;
    const url = new URL(href);
    return url.origin === indexURL.origin && (url.pathname === indexURL.pathname || url.pathname + "index.html" === indexURL.pathname);
  }
  document.addEventListener("click", event => {
    const link = event.target.closest?.("[data-work-index]");
    if (!link || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const nav = window.navigation;
    const prior = nav?.entries().slice(0,nav.currentEntry.index).reverse().find(item => isIndex(item.url));
    if (prior) {
      event.preventDefault();
      nav.traverseTo(prior.key).finished.catch(() => location.assign(link.href));
    } else if (isIndex(document.referrer)) {
      event.preventDefault();
      history.go(-1-(history.state?.caseDepth || 0));
    }
  });
  function workshopLink(key,chapter) {
    return "case-play.html?p="+key+"&from="+chapter+(fixedWork?"&reader=work":"");
  }
  function workshopProof(key, work, start, pending) {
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
    const action=node("a","chapter-workshop",sample.action);
    action.href=workshopLink(key,sample.chapter);
    const buttons=[], images=[];
    let selected=-1, requested=0;
    function requestView(index) {
      const img=images[index];
      if(!img.hasAttribute("src"))img.src="media/case-proof-"+key+"-"+(index+1)+".webp";
      select(index);
    }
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
      source.textContent="原展板 · "+work.sections[view.page-1].title;
      source.href=route(key,view.page).href;
    }
    sample.views.forEach((view,i)=>{
      const info=work.sections[view.page-1].images[0];
      const [cx,cy,width]=view.crop;
      const img=node("img","proof-print");
      img.alt=view.alt;img.draggable=false;
      img.decoding="async";
      img.addEventListener("load",()=>{if(requested===i)select(i)});
      img.addEventListener("error",()=>{
        if(!img.hasAttribute("data-original")){
          img.setAttribute("data-original","");
          img.style.width=(10000/width)+"%";
          img.style.height="auto";
          img.style.transform="translate("+(-cx)+"%,"+(-cy)+"%)";
          img.src=info.src;
        } else if(info.small && !img.src.endsWith(info.small)){
          img.src=info.small;
        } else if(requested===i){
          photo.setAttribute("aria-busy","false");
        }
      });
      photo.append(img);images.push(img);
      const button=node("button","",view.label);
      button.type="button";
      button.setAttribute("aria-controls",photo.id);
      button.addEventListener("click",()=>requestView(i));
      button.addEventListener("keydown",e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
        e.preventDefault();
        const next=e.key==="Home"?0:e.key==="End"?buttons.length-1:1-i;
        requestView(next);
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
    pending.push({element:photo,load:()=>requestView(requested)});
    return panel;
  }
  function loadImage(record) {
    if (record.loaded) return;
    record.loaded = true;
    const {info, img} = record;
    if (info.small) {
      const ratio = info.w / info.h;
      img.sizes = info.h >= info.w * .88
        ? "(max-width:780px) 100vw, (min-width:1050px) min(67vw, " + (90 * ratio).toFixed(1) + "svh), 75vw"
        : "(max-width:780px) 100vw, (min-width:1730px) 1440px, 84vw";
      img.srcset = info.small + " 720w, " + info.src + " " + info.w + "w";
    }
    img.src = info.src;
  }

  function readingNote(section, pending) {
    const reading = section.reading;
    if (!reading) return null;
    const note = node("div","plate-reading");
    const title = node("h2","",reading.heading);
    const text = node("p","",reading.text);
    note.append(title,text);
    if (reading.pair) {
      const related=node("a","plate-comparison","与《"+reading.pair.name+"》对读");
      related.href=reading.pair.href;
      note.append(related);
    }
    if (reading.detail) {
      const info = reading.detail;
      const detail = node("img","reading-detail");
      detail.width=info.w;detail.height=info.h;detail.alt=info.alt;
      detail.style.aspectRatio=info.w+" / "+info.h;
      detail.decoding="async";detail.draggable=false;
      note.append(detail);
      pending.push({element:detail,load:()=>{detail.src=info.src;}});
    }
    return note;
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
      const pending = [];
      const print = section.images[0];
      if (print.h >= print.w * .88) entry.classList.add("upright");
      entry.style.setProperty("--plate-ratio", String(print.w / print.h));
      if (number === 1) {
        entry.insertAdjacentHTML("afterbegin", objectOpenings[key]);
        if (!fixedWork) entry.querySelector(".case-object-detail a").href = workshopLink(key,workshopPages[key].chapter);
      }
      const note = number === 1 ? null : readingNote(section,pending);
      const longPrint = print.h > 1.8 * print.w;
      if (longPrint && note) entry.append(note);
      for (const info of section.images) {
        const img = node("img","plate-art");img.width=info.w;img.height=info.h;img.alt=info.alt||section.title;img.decoding="async";img.draggable=false;
        img.dataset.plate = plates.length;
        img.style.aspectRatio = info.w + " / " + info.h;
        const record={info,img,loaded:false};
        plates.push(record);
        pending.push({element:img,load:()=>loadImage(record)});
        entry.append(img);
      }
      if (note) {
        entry.classList.add("with-reading");
        if (longPrint) entry.classList.add("long-print");
        else entry.append(note);
      }
      const workshop = workshopPages[key];
      if (number === workshop.chapter) {
        entry.append(workshopProof(key, work, start, pending));
      }
      entries.push({key,number,entry,link,firstPlate,pending,title:section.title});
      $("pages").append(entry);
    }
  }

  const chromeHeight = () => mobile.matches ? mobileBar.offsetHeight : 0;
  function fitReaderToolbar(){
    if(!mobile.matches){mobileBar.removeAttribute("data-two-line");return;}
    const bar=getComputedStyle(mobileBar),select=getComputedStyle($("work-select"));
    const gap=parseFloat(bar.columnGap),padding=parseFloat(bar.paddingLeft)+parseFloat(bar.paddingRight);
    const actions=mobileBar.querySelector(".m-home").offsetWidth+$("mobile-play").offsetWidth;
    const minSelect=3.2*parseFloat(select.fontSize)+parseFloat(select.paddingLeft)+parseFloat(select.paddingRight);
    mobileBar.toggleAttribute("data-two-line",mobileBar.clientWidth-padding-actions-3*gap<2*minSelect);
  }
  function measure() {
    positions = entries.map(({entry}) => entry.getBoundingClientRect().top + window.scrollY);
    pageWidth=pages.clientWidth;
    pageHeight=pages.offsetHeight;
    viewHeight=innerHeight;
    barHeight=chromeHeight();
  }
  function chapterSpan(index){
    return Math.max(1,(positions[index+1]??(positions[0]+pageHeight))-positions[index]);
  }
  function remember(index,y){
    const ratio=(y+barHeight-positions[index])/chapterSpan(index);
    place={index,ratio:Math.max(0,Math.min(1,ratio))};
  }
  function preservePlace(){
    fitReaderToolbar();
    if(pageWidth===pages.clientWidth&&pageHeight===pages.offsetHeight&&viewHeight===innerHeight&&barHeight===chromeHeight())return;
    const wasCompact=compact;
    compact=mobile.matches;
    measure();
    if(!place)return;
    const {index,ratio}=place;
    const y=positions[index]+ratio*chapterSpan(index)-barHeight;
    window.scrollTo({top:Math.max(0,y),behavior:"instant"});
    lastY=scrollY;
    if(wasCompact!==compact && navFocus && [document.body,navFocus].includes(document.activeElement)){
      const chapter=navFocus.id==="section-select"||navFocus.classList.contains("chapter-link");
      const next=compact?$(chapter?"section-select":"work-select"):chapter?entries[index].link:groups.get(entries[index].key).project.querySelector(".project-link");
      next.focus({preventScroll:true});
    }
  }
  document.addEventListener("focusin",e=>{
    navFocus=e.target.matches("#work-select,#section-select,.project-link,.chapter-link")?e.target:null;
  });
  function mark(index) {
    if (current===index) return;
    const previous = entries[current], record = entries[index], group = groups.get(record.key);
    if (previous) previous.link.removeAttribute("aria-current");
    if (!previous || previous.key!==record.key) {
      if (previous) groups.get(previous.key).project.removeAttribute("data-active");
      group.project.setAttribute("data-active","");
      $("work-select").value=record.key;
      for(const link of document.querySelectorAll("[data-work-index]"))link.href="index.html?work="+record.key+"#works";
      document.querySelectorAll("[data-work-intro]").forEach(p=>{p.textContent=catalog[record.key].intro;});
      if(fixedWork) {
        document.body.dataset.work=record.key;
        document.querySelector(".skip").href=route(record.key).href+"#reader";
        const canonical=document.querySelector("link[rel=canonical]");
        const absolute=new URL(record.key+".html",canonical.href).href;
        canonical.href=absolute;
        const title=catalog[record.key].title+" · 何星霆作品长卷", description=catalog[record.key].intro;
        for(const [property,content] of Object.entries({"og:url":absolute,"og:title":title,"og:description":description,"og:image":new URL("../media/link-cover-"+record.key+".jpg",absolute).href,"og:image:alt":catalog[record.key].title+" · 何星霆作品"})) {
          document.querySelector('meta[property="'+property+'"]').content=content;
        }
        document.querySelector('meta[name="description"]').content=description;
      }
      $("section-select").replaceChildren();
      for(let n=0;n<group.count;n++) {
        const chapter=entries[group.start+n];
        $("section-select").add(new Option((n+1)+"/"+group.count+" · "+chapter.title,group.start+n));
      }
    }
    current=index;
    const playHref=workshopLink(record.key,record.number);
    for (const id of ["desktop-play","mobile-play"]) {
      $(id).href=playHref;
      $(id).setAttribute("aria-label",catalog[record.key].title+" · "+playNames[record.key]+"互动");
    }
    $("play-name").textContent=playNames[record.key];
    record.link.setAttribute("aria-current","location");
    $("section-select").value=String(index);$("read-name").textContent=catalog[record.key].title;
    $("read-step").textContent=record.number+" / "+group.count;
    document.title=record.number===1 ? catalog[record.key].title+" · 何星霆作品长卷" : catalog[record.key].title+" · "+record.title+" | 何星霆";
    if (!mobile.matches && !$("outline").matches(":hover")) {
      const a=record.link.getBoundingClientRect(), box=$("outline").getBoundingClientRect();
      if (a.top<box.top || a.bottom>box.bottom) $("outline").scrollTop+=a.top-box.top-box.height*.45;
    }
  }
  function chapterAt(y) {
    let lo=0,hi=entries.length;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(positions[mid]<=y)lo=mid;else hi=mid;}
    return lo;
  }
  function loadVisible(y, top) {
    const lastVisible=chapterAt(y+innerHeight-1);
    // Only anticipate forward scrolling within the same work. A direct jump starts at its own plate.
    const lead=y>lastY ? Math.min(160,innerHeight*.18) : 0;
    const end=chapterAt(y+innerHeight+lead-1);
    for(let i=chapterAt(y+top+1);i<=end;i++){
      const entry=entries[i];
      if(!entry.pending.length || (i>lastVisible && entry.key!==entries[lastVisible].key))continue;
      entry.pending=entry.pending.filter(media=>{
        const box=media.element.getBoundingClientRect();
        if(box.bottom<=top+1 || box.top>=innerHeight+lead-1)return true;
        media.load();
        return false;
      });
    }
    lastY=y;
  }
  function read() {
    frame=0;
    // A browser can scroll-anchor before delivering its resize notification.
    // Restore the last chapter against the new print sizes before changing its URL.
    if(pageWidth!==pages.clientWidth||pageHeight!==pages.offsetHeight||viewHeight!==innerHeight||barHeight!==chromeHeight())preservePlace();
    const y=window.scrollY, top=chromeHeight();
    loadVisible(y,top);
    let lo=chapterAt(y+top+Math.min(100,innerHeight*.12));
    // A short final board can be fully visible before its top reaches the reading line.
    if (window.scrollY > 0 && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) lo=entries.length-1;
    mark(lo);remember(lo,y);setAddress("replaceState",lo);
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
    window.scrollTo({top,behavior:"instant"});lastY=window.scrollY;mark(index);remember(index,lastY);schedule();
  }
  $("work-select").addEventListener("change",()=>jump(groups.get($("work-select").value).start,true));
  $("section-select").addEventListener("change",()=>jump(Number($("section-select").value),true));
  const mobileMenu=mobileBar.querySelector(".reader-menu");
  document.addEventListener("click",event=>{
    if(mobileMenu.open&&!mobileMenu.contains(event.target)&&!event.target.closest?.("dialog"))mobileMenu.open=false;
  });
  mobileMenu.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&mobileMenu.open){mobileMenu.open=false;mobileMenu.querySelector("summary").focus();}
  });
  $("reader").addEventListener("keydown",e=>{
    if(e.target!==$("reader") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !["ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();jump(Math.max(0,Math.min(entries.length-1,current+(e.key==="ArrowRight"?1:-1))),true);
  });
  if(fixedWork) {
    document.documentElement.classList.add("reader-active");
    $("static-reader")?.remove();
  }
  fitReaderToolbar();measure();
  const target=resolvedEntry();
  plates[entries[target].firstPlate].img.fetchPriority="high";
  jump(target,false);
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",()=>{preservePlace();schedule()},{passive:true});
  if("ResizeObserver" in window){
    let resizing=0;
    const observer=new ResizeObserver(()=>{
      if(!resizing)resizing=requestAnimationFrame(()=>{resizing=0;preservePlace();schedule()});
    });
    [pages,mobileBar,mobileBar.querySelector(".m-home"),$("mobile-play"),$("work-select")].forEach(node=>observer.observe(node));
  }
  addEventListener("popstate",()=>jump(resolvedEntry(),false));
  addEventListener("pageshow",()=>{preservePlace();schedule()});

})();
