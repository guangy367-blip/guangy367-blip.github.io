(() => {
  "use strict";
  const top=document.querySelector("#top");
  if(!top)return;
  const nav=top.querySelector(".cover-nav"),footer=document.querySelector("body > footer");
  if(nav && footer && "IntersectionObserver" in window){
    const inView=new Map([[nav,true],[footer,false]]);
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>inView.set(entry.target,entry.isIntersecting));
      document.body.classList.toggle("music-away",!inView.get(nav)&&!inView.get(footer));
    });
    observer.observe(nav);
    observer.observe(footer);
  }
})();
