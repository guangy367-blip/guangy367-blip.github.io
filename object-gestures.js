(() => {
  "use strict";
  const covers = {
    monkey: { action: "移动朱猴", title: "猴山", build: magneticRock },
    cabinet: { action: "拉开抽屉", title: "开柜抓现行", build: drawer },
    beasts: { action: "换枚愿牌", title: "怪兽很灵", build: wishes },
    dufu: { action: "抽一张诗", title: "杜甫的屋顶又飞了", build: poem }
  };
  const memories = new WeakMap();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const image = (name, className, alt="") => {
    const im = new Image();
    im.className = className;
    im.src = "media/" + name;
    im.alt = alt;
    im.draggable = false;
    return im;
  };
  function button(className, label) {
    const b = document.createElement("button");
    b.type = "button"; b.className = className; b.setAttribute("aria-label", label);
    return b;
  }
  function element(className) {
    const el = document.createElement("div"); el.className = className; return el;
  }
  function animate(el, keys, duration=350) {
    if (reduced.matches || !el.animate) return;
    el.getAnimations().forEach(anim => anim.cancel());
    el.animate(keys, {duration, easing:"cubic-bezier(.2,.7,.2,1)"});
  }
  // Native clicks also cover touch taps, keyboard and switch control. A dragged
  // grip consumes only the compatibility click belonging to that same drag.
  function grip(el, {move, release, tap}) {
    let pointer = null, consume = false;
    el.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || pointer) return;
      consume = false;
      pointer = {id:e.pointerId, x:e.clientX, y:e.clientY, changed:false};
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", e => {
      if (!pointer || pointer.id !== e.pointerId) return;
      const x=e.clientX-pointer.x, y=e.clientY-pointer.y;
      if (Math.hypot(x,y)>5) pointer.changed=true;
      if (pointer.changed) move(x,y);
    });
    function end(e,cancelled) {
      if (!pointer || pointer.id !== e.pointerId) return;
      const p=pointer;pointer=null;
      if (el.hasPointerCapture(p.id)) el.releasePointerCapture(p.id);
      if (p.changed) {consume=true;release(e.clientX-p.x,e.clientY-p.y,cancelled);}
    }
    el.addEventListener("pointerup", e=>end(e,false));
    el.addEventListener("pointercancel", e=>end(e,true));
    el.addEventListener("lostpointercapture", e=>end(e,true));
    el.addEventListener("click", e => {
      if (!consume || e.detail===0) tap();
      consume=false;
    });
  }
  function magneticRock({art, report, relabel}) {
    const stone = element("og-stone");
    const base = image("play-rock-front.webp","og-rock","太湖石磁吸山体");
    stone.append(base);
    const fixed = [["prone",54,3.5,27,-44,-80],["inverted",35,50,16,-51,-2],["reach",69,73,24,-4,-17]];
    for(const [name,x,y,w,ax,ay] of fixed) {
      const im=image("play-"+name+".webp","og-fixed-monkey");
      Object.assign(im.style,{left:x+"%",top:y+"%",width:w+"%",transform:"translate("+ax+"%,"+ay+"%)"});
      stone.append(im);
    }
    const holes=[["左侧崖口",20.4,29],["右上洞口",74.4,22.7],["山腰右缘",86,55]];
    let at=0;
    const figure=button("og-monkey-grip","移动朱猴");
    figure.append(image("play-hanger.webp","og-monkey","悬挂猴"));
    const points=holes.map(([name,x,y],i)=>{
      const b=button("og-socket","吸附到"+name);
      b.style.left=x+"%";b.style.top=y+"%";
      b.addEventListener("click",()=>attach(i));stone.append(b);return b;
    });
    function attach(i) {
      const before=figure.getBoundingClientRect();
      at=i;const [name,x,y]=holes[i];
      figure.style.left=x+"%";figure.style.top=y+"%";
      figure.style.translate="";
      points.forEach((b,n)=>{b.hidden=n===i;});
      figure.setAttribute("aria-label","悬挂在"+name+"的朱猴，点按换位或拖到另一处石眼");
      report(name,"把朱猴拖到另一处石眼。");
      const after=figure.getBoundingClientRect();
      if (before.width && after.width) {
        animate(figure,[{translate:(before.x-after.x)+"px "+(before.y-after.y)+"px"},{translate:"0 0"}],370);
      }
      relabel("再换一处");
    }
    function advance() {attach((at+1)%holes.length);}
    grip(figure,{
      move(x,y){figure.getAnimations().forEach(a=>a.cancel());figure.style.translate=x+"px "+y+"px";},
      release(dx,dy,cancelled){
        if(cancelled){attach(at);return;}
        const rect=stone.getBoundingClientRect();
        const px=holes[at][1]*rect.width/100+dx, py=holes[at][2]*rect.height/100+dy;
        const dist=holes.map(([,x,y])=>Math.hypot(px-x*rect.width/100,py-y*rect.height/100));
        attach(dist.indexOf(Math.min(...dist)));
      },tap:advance
    });
    figure.style.left=holes[0][1]+"%";figure.style.top=holes[0][2]+"%";
    stone.append(figure);art.append(stone);
    return advance;
  }
  function drawer({art, report, relabel}) {
    const box=element("og-cabinet"), well=element("og-drawer-well"), cast=element("og-cast");
    for (const [id,label] of [["lookout","放哨的"],["thief","偷东西的"],["innocent","装无辜的"],["sleeper","睡着的"]]) {
      cast.append(image("caseplay-"+id+".webp","og-actor",label));
    }
    well.append(cast);
    const face=button("og-drawer-face","拉开抽屉");
    face.append(image("caseplay-brass.webp","og-brass"));
    box.append(well,face);art.append(box);
    let open=false;
    function set(value) {
      open=value;
      box.style.setProperty("--og-pull",value?1:0);
      const action=value?"推回抽屉":"拉开抽屉";
      face.setAttribute("aria-label",action);face.setAttribute("aria-expanded",String(value));
      relabel(action);
      report(value?"抓个现行":"合上木柜",value?"放哨、行窃、装无辜，还有一个睡着了。":"向下拉动铜环，看看柜子里藏着谁。");
    }
    const toggle=()=>set(!open);
    grip(face,{
      move(x,y){box.classList.add("og-dragging");box.style.setProperty("--og-pull",Math.min(1,Math.max(0,Number(open)+y/Math.max(1,box.clientHeight*.49))));},
      release(x,y,cancelled){box.classList.remove("og-dragging");set(cancelled||Math.abs(y)<8?open:y>0);},
      tap:toggle
    });
    return toggle;
  }
  function wishes({art, report, relabel}) {
    const display=element("og-pet");
    display.append(image("caseplay-qilin.webp","og-qilin","麒麟"));
    const token=button("og-token","换一枚心愿牌");
    const words=["自在","平安","如意","顺心","安定","喜乐"];
    let index=-1;
    function advance() {
      index=(index+1)%words.length;
      const im=image("caseplay-token-"+index+".svg","og-coin",words[index]+"愿牌");
      token.replaceChildren(im);token.setAttribute("aria-label","当前"+words[index]+"，点按换一枚");
      report(words[index],"为掌心的麒麟换一枚心愿牌。");
      relabel("换枚愿牌");
      animate(im,[{opacity:0,transform:"translate(-20%,18%) rotate(-36deg) scale(.7)"},{opacity:1,transform:"translate(0,-3%) rotate(4deg) scale(1.03)",offset:.72},{transform:"none"}],410);
    }
    token.addEventListener("click",advance);display.append(token);art.append(display);
    return advance;
  }
  function poem({art,report,relabel}) {
    const house=element("og-house");
    const shape=image("caseplay-cottage.webp","og-hut","杜甫伏在屋脊上的茅屋纸巾盒");
    const sheet=image("caseplay-tissue.webp","og-tissue");
    const reserve=image("caseplay-tissue.webp","og-tissue-reserve");
    const handle=button("og-tissue-grip","向上抽一张诗");
    house.append(reserve,sheet,shape,handle);art.append(house);
    const verses=[["八月秋高风怒号","卷我屋上三重茅"],["茅飞渡江洒江郊","高者挂罥长林梢"],["安得广厦千万间","大庇天下寒士俱欢颜"]];
    let page=0;
    function advance(){
      const [first,last]=verses[page++%verses.length];
      report(first+"，",last+"。");relabel("再抽一张");
      const offset=sheet.style.translate||"0 0";sheet.style.translate="";
      animate(sheet,[{translate:offset,opacity:1,rotate:"0deg"},{translate:"7% -25%",opacity:1,rotate:"-6deg",offset:.63},{translate:"15% -48%",opacity:0,rotate:"-9deg"}],650);
      animate(reserve,[{transform:"scale(.65,.28)",opacity:.2},{transform:"none",opacity:1}],580);
    }
    grip(handle,{move(x,y){sheet.getAnimations().forEach(a=>a.cancel());sheet.style.translate=(x*.25)+"px "+Math.min(0,y*.5)+"px";},
      release(x,y,cancelled){if(!cancelled && y < -9)advance();else sheet.style.translate="";},tap:advance});
    return advance;
  }

  function mount(stage) {
    const door=stage.querySelector(".object-door");
    const launcher=button("og-trigger","");
    const label=document.createElement("span");launcher.append(label);
    const room=element("og-room");room.hidden=true;room.id="object-gesture-room";
    room.setAttribute("role","region");
    const art=element("og-art");
    const copy=element("og-copy");
    const current=document.createElement("strong"), note=document.createElement("span");
    copy.append(current,note);copy.setAttribute("aria-live","polite");copy.setAttribute("aria-atomic","true");
    const finish=button("og-close","收起互动");finish.textContent="收起";
    room.append(art,copy,finish);stage.append(launcher,room);
    launcher.setAttribute("aria-controls",room.id);
    let key,advance;
    function relabel(value){label.textContent=value;launcher.setAttribute("aria-label",value);}
    function report(state,help){current.textContent=state;note.textContent=help;}
    function close(focus=false) {
      room.hidden=true;advance=null;art.replaceChildren();delete stage.dataset.playingCover;
      door.inert=false;
      launcher.setAttribute("aria-expanded","false");
      if(key)relabel(covers[key].action);
      if(focus)launcher.focus({preventScroll:true});
    }
    function select(id) {
      if(id===key || !covers[id])return;
      key=id;room.dataset.key=id;room.setAttribute("aria-label",covers[key].title+"封面互动");close();
    }
    launcher.addEventListener("click",()=>{
      if(!advance){
        stage.dispatchEvent(new Event("object-actuate"));
        room.hidden=false;stage.dataset.playingCover=key;launcher.setAttribute("aria-expanded","true");
        door.inert=true;
        advance=covers[key].build({art,report,relabel});
        // Commit the initial position before actuating the drawer or the monkey.
        art.getBoundingClientRect();
      }
      advance();
    });
    finish.addEventListener("click",()=>close(true));
    stage.addEventListener("keydown",e=>{if(e.key==="Escape" && !room.hidden){e.preventDefault();e.stopPropagation();close(true);}});
    return {close,select};
  }
  window.objectGestures = {
    select(stage, id) {
      if(!memories.has(stage))memories.set(stage,mount(stage));
      memories.get(stage).select(id);
    },
    close(stage) { memories.get(stage)?.close(); }
  };
})();
