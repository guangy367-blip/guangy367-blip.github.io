// The six views are chosen by the visitor. The initial photograph/3D view is rendered by the cover.
(() => {
  const base=new URL("./media/",document.currentScript?.src || document.baseURI);
  const views=[
    {key:"front",label:"正面",anchor:"68% 40%"},
    {key:"quarter",label:"左前",file:"pavilion-view-quarter",anchor:"61% 40%",focus:"59% 47%",sky:"#3b3229",floor:"#302119"},
    {key:"nozzle",label:"喷头近景",file:"pavilion-view-nozzle",anchor:"62% 47%",focus:"61% 46%",sky:"#302a24",floor:"#45392b"},
    {key:"above",label:"俯视",file:"pavilion-view-above",anchor:"61% 41%",focus:"61% 48%",sky:"#3f352a",floor:"#30291f"},
    {key:"rear",label:"背面",file:"pavilion-view-rear",anchor:"61% 39%",focus:"64% 48%",sky:"#2f2a22",floor:"#382a20"},
    {key:"outside",label:"亭外",file:"pavilion-arrival",anchor:"64% 52%",focus:"63% 50%",sky:"#30302a",floor:"#272922"}
  ];

  function init() {
    const room=document.getElementById("press-room");
    const cover=room?.closest("#top"), front=cover?.querySelector(".press-front");
    const button=front?.querySelector("#cover-view-next"),plate=room?.querySelector(".pavilion-frame");
    if(!button||!plate||!front)return;
    let film=document.getElementById("cover-film");
    if(!film){film=document.createElement("div");film.id="cover-film";room.append(film);}
    film.hidden=true;film.setAttribute("aria-hidden","true");
    button.setAttribute("aria-controls",film.id);
    const live=document.createElement("span");
    live.className="cover-film-state";live.setAttribute("role","status");front.append(live);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const listeners=new AbortController(),signal=listeners.signal;
    let active=0,wanted=0,serial=0,visible=true,pending=null,anim=null,activePhoto=null;
    let timeout=0;

    function announce() {
      const next=views[(active+1)%views.length];
      button.dataset.viewNext=next.key;
      button.setAttribute("aria-label","切换视角。当前为"+views[active].label+"，下一个为"+next.label);
      live.textContent="当前视角为"+views[active].label;
    }
    function release(image){if(image){image.remove();image.removeAttribute("src");}}
    function cancelMotion(){if(anim){anim.cancel();anim=null;}}
    function cancelPending(){clearTimeout(timeout);timeout=0;release(pending);pending=null;button.removeAttribute("aria-busy");}
    function stop(){
      serial++;wanted=active;cancelMotion();cancelPending();
    }
    function stage(index,image) {
      cancelMotion();
      const old=activePhoto,view=views[index];active=index;
      cover.dataset.coverView=view.key;
      if(image){
        film.style.setProperty("--film-plate",'url("'+image.src+'")');
        film.style.setProperty("--film-object",view.focus);
        film.style.setProperty("--film-sky",view.sky);
        film.style.setProperty("--film-floor",view.floor);
        film.replaceChildren(image);
        activePhoto=image;
      }else{
        film.style.removeProperty("--film-plate");
        film.replaceChildren();activePhoto=null;
      }
      film.hidden=!image||!visible;
      if(old!==image)release(old);
      announce();
    }
    function motion(node,from,to,ms,anchor,ease){
      if(!node.animate||reduced.matches||!visible)return Promise.resolve();
      const current=node.animate([{...from,transformOrigin:anchor},{...to,transformOrigin:anchor}],
        {duration:ms,easing:ease});
      anim=current;
      return current.finished.catch(()=>{}).finally(()=>{if(anim===current)anim=null;});
    }
    async function choose(index,restore=false) {
      const ticket=++serial;wanted=index;cancelMotion();cancelPending();
      if(index===active&&!restore)return;
      const view=views[index],prior=active;
      let photo=null;
      if(index){
        photo=new Image();photo.className="cover-film-picture";photo.alt="";
        photo.decoding="async";photo.draggable=false;photo.fetchPriority="high";
        const small=navigator.connection?.saveData||innerWidth<=680||
          (matchMedia("(pointer:coarse)").matches&&innerWidth<=1024);
        pending=photo;button.setAttribute("aria-busy","true");
        photo.src=new URL(view.file+(small?"-small":"")+".webp",base).href;
        try{
          await Promise.race([photo.decode(),new Promise((_,reject)=>{
            timeout=setTimeout(()=>reject(new Error("timeout")),14000);
          })]);
        }catch{
          if(ticket===serial){
            cancelPending();wanted=active;
            live.textContent="此视角暂时无法显示，可以再次切换。";
          }
          return;
        }
        if(ticket!==serial)return;
        clearTimeout(timeout);timeout=0;button.removeAttribute("aria-busy");
      }
      const animated=!restore&&visible&&!reduced.matches;
      if(animated){
        const exit=activePhoto||plate;
        await motion(exit,{scale:"1",translate:"0 0",filter:"brightness(1)"},
          {scale:"1.016",translate:"-.3% .12%",filter:"brightness(.89)"},110,
          views[prior].anchor,"cubic-bezier(.50,.05,.85,.65)");
      }
      if(ticket!==serial)return;
      pending=null;
      stage(index,photo);
      if(animated){
        // Cut on the movement of the shaft. There is only ever one view of the machine on screen.
        await motion(photo||plate,{scale:"1.033",translate:".4% -.14%",filter:"brightness(.94)"},
          {scale:"1",translate:"0 0",filter:"brightness(1)"},255,view.anchor,
          "cubic-bezier(.18,.65,.18,1)");
      }
    }

    button.addEventListener("click",()=>choose((wanted+1)%views.length),{signal});
    front.querySelector("#cover-enter")?.addEventListener("click",stop,{signal});
    reduced.addEventListener("change",cancelMotion,{signal});
    document.addEventListener("visibilitychange",()=>{
      if(document.hidden)stop();
    },{signal});
    const observer="IntersectionObserver"in window?new IntersectionObserver(([entry])=>{
      // A section sharing the viewport edge can be "intersecting" with zero visible pixels.
      visible=entry.isIntersecting&&entry.intersectionRatio>.025;
      if(!visible){
        stop();
        film.hidden=true;
        film.style.removeProperty("--film-plate");
        release(activePhoto);activePhoto=null;
      }else if(active&&!activePhoto&&!pending){
        choose(active,true);
      }else film.hidden=!activePhoto;
    },{threshold:[0,.025,.04]}):null;
    observer?.observe(front);
    window.addEventListener("pagehide",event=>{
      stop();stage(0,null);
      if(!event.persisted){observer?.disconnect();listeners.abort();}
    },{signal});
    stage(0,null);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
