(() => {
  const room=document.querySelector("#press-room");
  const frame=room?.querySelector(".pavilion-frame");
  const title=frame?.querySelector(".pavilion-lettering");
  const rim=title?.querySelector("#pavilion-rim");
  const word=title?.querySelector(".pavilion-word");
  if(!rim||!word)return;
  const portrait=matchMedia("(orientation:portrait)");
  const width=1774,height=887;

  function align() {
    const bounds=frame.getBoundingClientRect(),viewport=room.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    const px=bounds.width/width;
    const margin=Math.max(18,viewport.width*.035);
    const left=(viewport.left+margin-bounds.left)/px;
    const right=(viewport.right-margin-bounds.left)/px;
    const tall=portrait.matches;
    const end=Math.min(right,tall?1508:953);

    // Orthographic ink follows the ellipse visible on the tabletop. The phone
    // edition occupies the front strip between the front feet and the lip.
    const centre=tall?1190:1088;
    function frontArc(x) {
      if(tall)return 769.5-19.7*((x-centre)/300)**2;
      const offset=(x-centre)/779;
      return 690+79*Math.sqrt(Math.max(.01,1-offset*offset));
    }
    // When an ultrawide window hides the apron, use the visible, deeper
    // strip of the same tabletop. Its perspective is correspondingly shallower.
    const lowerEdge=(viewport.bottom-bounds.top-10)/px;
    const inset=tall?0:Math.max(0,frontArc(end)+22+20/px-lowerEdge);
    const start=Math.max(left,tall?923:370+Math.min(210,inset*2.8));
    if(end<=start)return;
    const depth=Math.max(.31,.46-inset*.002);
    const y=x=>frontArc(x)-inset;
    const slope=x=>(y(x+.25)-y(x-.25))/.5;
    const middle=(start+end)/2;
    // Hermite interpolation gives the SVG a continuous tangent at the join.
    function segment(a,b) {
      const dx=(b-a)/3;
      return ' C '+(a+dx)+' '+((y(a)+slope(a)*dx)/depth)+' '+(b-dx)+' '+((y(b)-slope(b)*dx)/depth)+' '+b+' '+(y(b)/depth);
    }
    rim.setAttribute("d",'M '+start+' '+(y(start)/depth)+segment(start,middle)+segment(middle,end));
    const length=rim.getTotalLength();
    word.setAttribute("textLength",(length-.75).toFixed(2));
    title.style.setProperty("--ink-size",((end-start)/3.44).toFixed(2)+"px");
    title.style.setProperty("--ink-depth",depth);
    const markX=end-(tall?19:48);
    title.style.setProperty("--line-x",markX/width*100+"%");
    title.style.setProperty("--line-y",(y(markX)+(tall?34:22))/height*100+"%");
    title.style.setProperty("--line-angle",(Math.atan(slope(markX))*.65*180/Math.PI).toFixed(2)+"deg");
  }
  align();
  if(window.ResizeObserver) {
    const observer=new ResizeObserver(align);observer.observe(room);observer.observe(frame);
  }
  window.addEventListener("resize",align,{passive:true});
  window.addEventListener("pageshow",()=>requestAnimationFrame(align));
})();
