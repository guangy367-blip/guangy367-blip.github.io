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
  const knot = top.querySelector(".branch-touch");
  const profile = top.querySelector('[data-lens="angle"]');
  if (knot && profile) {
    knot.addEventListener("click", event => {
      if (event.detail === 0) {
        const name = document.getElementById("cv-name");
        const finish = () => {
          if (name.closest("[inert]")) return;
          window.removeEventListener("film-progress",finish);
          if ([document.body,knot,profile].includes(document.activeElement)) name.focus({preventScroll:true});
        };
        window.addEventListener("film-progress",finish);
        setTimeout(() => window.removeEventListener("film-progress",finish),1800);
      }
      profile.click();
    });
  }
})();
