(() => {
  const bar = document.querySelector(".reading-bar");
  const book = document.querySelector(".contents-book");
  if (!bar || !book || typeof book.showModal !== "function") return;
  const entries = [
    ["#cover-reel","封面","media/link-cover-portfolio.jpg","何星霆 · 打印工作室"],
    ["#works","打印作品","media/gallery-monkey-01-s.webp","猴山 · 山石与灵猴"],
    ["#journey","委托设计","boards/hearth-story/cover.webp","一席炉火 · 琉璃兽"],
    ["#profile","设计师履历","media/badge-portrait.webp","何星霆"],
    ["#honors","荣誉与证书","boards/monkey-traffic/cover.webp","猴来猴往 · 中华设计奖概念组金奖"],
    ["#channels","创作主页","media/gallery-cabinet-01-s.webp","站酷作品 · 开柜抓现行"],
    ["boards.html","全部展板","boards/elephant/cover.webp","盲人摸象"]
  ];
  const list = book.querySelector(".contents-list");
  const preview = book.querySelector(".contents-picture img");
  const caption = book.querySelector("figcaption");
  const sectionName = bar.querySelector(".reading-place span");
  const sections = entries.filter(row=>row[0].startsWith("#")).map(row=>document.querySelector(row[0]));
  const buttons = [...document.querySelectorAll("[data-contents-open]")];
  const close = book.querySelector(".contents-close");
  let active = 1;
  let opener = null;
  let revision = 0;
  const links = entries.map(([href,title,src],index) => {
    const a = document.createElement("a");a.href=href;
    const img = new Image();img.alt="";img.draggable=false;img.dataset.src=src;img.width=42;img.height=32;
    a.append(img,document.createTextNode(title));list.append(a);
    for(const type of ["pointerenter","focus"])a.addEventListener(type,()=>selectPreview(index));
    return a;
  });
  function selectPreview(index){
    const [, ,src,label]=entries[index];
    caption.textContent=label;
    const token=++revision;
    if(matchMedia("(max-width:620px)").matches)return;
    const image=new Image();image.decoding="async";image.src=src;
    image.decode().then(()=>{if(revision===token){preview.src=image.src;preview.alt=label;}}).catch(()=>{});
  }
  function setActive(index){
    active=index;sectionName.textContent=entries[index][1];
    links.forEach((link,i)=>i===index?link.setAttribute("aria-current","location"):link.removeAttribute("aria-current"));
  }
  function findSection(){
    let i=0;
    for(let n=1;n<sections.length;n++){
      if(sections[n]&&sections[n].getBoundingClientRect().top<innerHeight*.32)i=n;
    }
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)i=sections.length-1;
    return i;
  }
  if("IntersectionObserver" in window) {
    const observer=new IntersectionObserver(()=>setActive(findSection()),{rootMargin:"-23% 0px -66% 0px"});
    sections.filter(Boolean).forEach(section=>observer.observe(section));
  }
  function open(event){
    opener=event.currentTarget;setActive(findSection());selectPreview(active);
    if(!book.open)book.showModal();
    if(matchMedia("(max-width:620px)").matches)links.forEach(link=>{const image=link.querySelector("img");if(!image.hasAttribute("src"))image.src=image.dataset.src;});
    links[active].focus({preventScroll:true});
  }
  buttons.forEach(button=>{button.hidden=false;button.addEventListener("click",open);});
  close.addEventListener("click",()=>book.close());
  book.addEventListener("click",event=>{
    if(event.target===book){const r=book.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)book.close();return;}
    const anchor=event.target.closest("a");
    if(!anchor||!anchor.hash||anchor.origin!==location.origin||anchor.pathname!==location.pathname||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    const section=document.getElementById(anchor.hash.slice(1));
    if(!section)return;
    book.close();
    section.tabIndex=-1;section.focus({preventScroll:true});
    if(location.hash===anchor.hash)section.scrollIntoView();
  });
  book.addEventListener("close",()=>{if(document.activeElement===document.body)opener?.focus({preventScroll:true});});
  setActive(findSection());
})();