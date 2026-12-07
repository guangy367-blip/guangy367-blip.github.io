(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const menu = document.querySelector(".cover-menu-button");
  const links = document.querySelector("#cover-links");
  const compact = matchMedia("(max-width:860px)");
  function closeMenu(focus = false) {
    if(menu.getAttribute("aria-expanded") !== "true") return;
    menu.setAttribute("aria-expanded","false");
    if(focus) menu.focus({preventScroll:true});
  }
  menu.addEventListener("click",()=>menu.setAttribute("aria-expanded",String(menu.getAttribute("aria-expanded")!=="true")));
  links.addEventListener("click",event=>{if(event.target.closest("a,button"))closeMenu()});
  document.addEventListener("pointerdown",event=>{if(!menu.contains(event.target)&&!links.contains(event.target))closeMenu()});
  document.addEventListener("focusin",event=>{if(!menu.contains(event.target)&&!links.contains(event.target))closeMenu()});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu(true)});
  compact.addEventListener("change",()=>closeMenu());
  const modes = [...document.querySelectorAll("[data-view]")];
  modes.forEach(button => button.addEventListener("click",() => {
    if (button.closest(".view-switch")?.hasAttribute("data-proof-ready")) return;
    document.querySelector("#cards").classList.toggle("list",button.dataset.view === "list");
    modes.forEach(el => el.setAttribute("aria-pressed",String(el === button)));
  }));
  const box=document.querySelector("#contact"), status=document.querySelector("#copy-status");
  const copyRequests=new WeakMap();
  let contactOpener,priorOverflow;
  document.querySelectorAll("[data-contact]").forEach(link=>{
    if(typeof box.showModal!=="function")return;
    link.setAttribute("aria-haspopup","dialog");
    link.setAttribute("aria-controls",box.id);
    link.addEventListener("click",event=>{
      if(event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return;
      event.preventDefault();
      if(box.open)return;
      contactOpener=link;
      priorOverflow=document.body.style.overflow;
      status.textContent="";
      box.showModal();
      document.body.style.overflow="hidden";
    });
  });
  box.addEventListener("close",()=>{
    box.querySelectorAll("[data-copy]").forEach(button=>copyRequests.delete(button));
    document.body.style.overflow=priorOverflow || "";
    if(compact.matches && links.contains(contactOpener))menu.focus({preventScroll:true});
    contactOpener=null;
  });
  const code=document.querySelector(".channel-qr");
  code?.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&code.open){
      code.open=false;
      code.querySelector("summary").focus({preventScroll:true});
    }
  });
  box.addEventListener("click",e=>{if(e.target===box)box.close();});
  document.querySelector("#dismiss").addEventListener("click",()=>box.close());
  const sealButton=box.querySelector(".calling-seal");
  const sealPrint=box.querySelector(".seal-print");
  const projectLink=box.querySelector(".calling-project");
  const imprints=[
    {print:"猴山",title:"猴山",key:"monkey"},
    {print:"开柜",title:"开柜抓现行",key:"cabinet"},
    {print:"瑞兽",title:"怪兽很灵",key:"beasts"},
    {print:"茅屋",title:"杜甫的屋顶又飞了",key:"dufu"}
  ];
  let nextImprint=0;
  sealButton.addEventListener("click",()=>{
    const imprint=imprints[nextImprint];
    sealPrint.textContent=imprint.print;
    sealPrint.dataset.shape=imprint.key;
    sealButton.querySelector(".seal-label").textContent="换枚印章";
    projectLink.href="works/"+imprint.key+".html";
    projectLink.textContent="看《"+imprint.title+"》 ↗";
    projectLink.hidden=false;
    status.textContent="已盖上《"+imprint.title+"》作品印";
    nextImprint=(nextImprint+1)%imprints.length;
    if(!motion.matches){
      sealPrint.getAnimations().forEach(animation=>animation.cancel());
      sealPrint.animate([{opacity:.15,transform:"scale(1.2) rotate(-13deg)"},{opacity:1,transform:"scale(.97) rotate(-6deg)",offset:.65},{transform:"scale(1) rotate(-6deg)"}],{duration:260,easing:"ease-out"});
    }
  });


  // In WebViews without intrinsic field sizing, let a measuring line wrap
  // in the same typeface while the read-only field stays selectable.
  if (!CSS.supports("field-sizing", "content")) {
    document.querySelectorAll("textarea[data-copy-field]").forEach(field => {
      const wrapper = document.createElement("span");
      wrapper.className = "copy-fit";
      wrapper.dataset.value = field.value;
      field.replaceWith(wrapper);
      wrapper.append(field);
    });
  }


  document.querySelectorAll("[data-copy]").forEach(button => {
    button.hidden=false;
    button.addEventListener("click", async () => {
      const field = document.getElementById(button.dataset.copy);
      const notice = button.closest(".channel-link")?.querySelector(".channel-feedback") || status;
      const name = field.getAttribute("aria-label") || field.labels?.[0]?.textContent || "内容";
      const ticket = {};
      copyRequests.set(button, ticket);
      let copied = false;
      try {
        await navigator.clipboard.writeText(field.value);
        copied = true;
      } catch {
        if (copyRequests.get(button)!==ticket || !field.isConnected || field.closest("dialog:not([open])")) return;
        field.focus({preventScroll:true});
        field.select();
        try { copied = document.execCommand("copy"); } catch {}
      }
      if (copyRequests.get(button) !== ticket) return;
      if (copied) {
        if (document.activeElement === field) button.focus({preventScroll:true});
        notice.textContent = name + (field.id === "douyin-id" ? "已复制，可粘贴到抖音搜索。" : "已复制");
      } else {
        notice.textContent = "已选中" + name + "，可使用系统复制。";
      }
    });
  });
  if("IntersectionObserver" in window && !motion.matches){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(!entry.isIntersecting)return;
        if(entry.target.matches(".card") && entry.target.closest("#works")?.hasAttribute("data-index-view")){
          observer.unobserve(entry.target);return;
        }
        entry.target.animate([{transform:"translateY(16px)",opacity:.58},{transform:"none",opacity:1}],{duration:480,easing:"cubic-bezier(.2,.75,.2,1)"});
        observer.unobserve(entry.target);
      });
    },{threshold:.12});
    document.querySelectorAll(".card,.bio").forEach(el=>observer.observe(el));
  }
})();
