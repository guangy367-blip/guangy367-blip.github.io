// Image space uses the source portrait's 1774 × 887 registration. Z points to the visitor.
const H = 887;
const HOME_X = 1217;
const HOME_Y = 352;

export function buildAxis(T,stage,helpers={}) {
  const lift = new T.Group(), carriage = new T.Group();
  lift.name="Z lift · paired shaft carriage";
  carriage.name="X carriage · brushed alloy hot end";
  stage.add(lift);
  lift.add(carriage);

  const metal=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const bronze=metal(0x68503a,.45,.55);
  const couplingBronze=metal(0x795934,.32,.70);
  const paleBronze=metal(0x967650,.34,.55);
  const brushed=metal(0xc7bbb1,.32,.66);
  const iron=metal(0x29231f,.48,.49);
  const alloy=metal(0xf7f3ee,.34,.29);
  alloy.emissive.setHex(0x625d58);alloy.emissiveIntensity=.39;
  const rim=metal(0xf1e8da,.27,.28);
  rim.emissive.setHex(0x756b5e);rim.emissiveIntensity=.33;
  const inside=metal(0x191919,.79,.11);
  const brass=metal(0xb78137,.27,.65);
  const braid=metal(0x474642,.64,.08);
  const ptfe=metal(0xcfc1a5,.48,.05);
  const weave=document.createElement("canvas");weave.width=weave.height=32;
  const wc=weave.getContext("2d");
  wc.fillStyle="#808080";wc.fillRect(0,0,32,32);
  // Crossing fibres read as a textile sleeve when the camera turns across the light.
  for (const direction of [-1,1]) for(let offset=-32;offset<65;offset+=8){
    wc.strokeStyle=direction<0?"#b2b2b2":"#a4a4a4";wc.lineWidth=2.1;
    wc.beginPath();wc.moveTo(offset,0);wc.lineTo(offset+direction*32,32);wc.stroke();
  }
  const grain=new T.CanvasTexture(weave);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  braid.map=grain;braid.bumpMap=grain;braid.bumpScale=.39;

  // De-lit 64 × 16 luminance sample of the brushed panel below the fourth vent in
  // the supplied close-up. Only metal grain is tiled, so slots and screws never double.
  const packed=atob("VRahb6AAAqZYb5NTlgABYGZQECiIWiAANsrexWglhTIWUgEQBWnBAQAAEAABmAM43p3wCjIDloglJViFAiIzMQEQMQYAAlFtU8ZazapZ3/iI7vaf/sxVNWjN3/39YCJVAAAAABAAAAAgI2AoiP76rJMDhv/ZadmthjNQAAAABiL///////////mqmlAQEAIYapOFxgEBEgAxNTFlgxJpzgABAgAAAAAAAAAAVmUIA1AAAAAQADAJ2mUYzc+t/NiJ/////////6kAAQAAAAAAAGMyIAAQAAAd3vZQAAAImK6t///u/8rP//////////gAAAAAAAAAEgAQAAGIIVMAAf//7/z/VsnNEAAAra3/////////+aamjIYBAAAAAAY2AABW7////9VSne//3/6RAAAAACAY//qqUQb/7//v/f3aEQAAAAn//////////////////////////////////1Bmma5oUAAAADWc/////////w//////////////////bCYCI86v/elhJTAAAAAAABWoDTnv////+og6z6iP//820MzcWINjFRAAAAAAAAAAAAMgAAAAAAAAAAAAAAAAAP9oVsneZa7////+/6AAAAADIVWJwQAAAAIBggAgAwAAIqhaNVECIiAlIBaIOe3u2pn/6aqZytxmAQERU2IAMDI=");
  const metalPixels=new Uint8Array(64*16*4);
  for(let i=0;i<64*16;i++){
    const n=packed.charCodeAt(i>>1),shade=233+(i%2?n&15:n>>4)*.73;
    metalPixels.set([shade,shade,shade,255],i*4);
  }
  const brushing=new T.DataTexture(metalPixels,64,16,T.RGBAFormat);
  brushing.wrapS=brushing.wrapT=T.MirroredRepeatWrapping;
  brushing.generateMipmaps=true;brushing.minFilter=T.LinearMipmapLinearFilter;
  brushing.magFilter=T.LinearFilter;brushing.colorSpace=T.SRGBColorSpace;brushing.needsUpdate=true;
  alloy.map=brushing;alloy.roughnessMap=brushing;

  // The room is a photographic backdrop. Its soft window and warm floor still need
  // a reflection source on the unprinted metal when the viewer moves around it.
  const lightCard=document.createElement("canvas");lightCard.width=128;lightCard.height=64;
  const lc=lightCard.getContext("2d"),wash=lc.createLinearGradient(0,0,0,64);
  wash.addColorStop(0,"#938a80");wash.addColorStop(.39,"#58595e");
  wash.addColorStop(.63,"#332925");wash.addColorStop(1,"#725643");
  lc.fillStyle=wash;lc.fillRect(0,0,128,64);
  function reflectedWindow(x,y,rx,ry,centre) {
    lc.save();lc.translate(x,y);lc.scale(rx,ry);
    const glow=lc.createRadialGradient(0,0,0,0,0,1.0);
    glow.addColorStop(0,centre);glow.addColorStop(.65,centre);glow.addColorStop(1,"rgba(210,191,166,0)");
    lc.fillStyle=glow;lc.fillRect(-1,-1,2,2);lc.restore();
  }
  reflectedWindow(44,26,16,13,"#f9f3e5");reflectedWindow(94,24,8,17,"#d7d9da");
  const roomLight=new T.CanvasTexture(lightCard);
  roomLight.mapping=T.EquirectangularReflectionMapping;roomLight.colorSpace=T.SRGBColorSpace;
  for(const surface of [alloy,rim,couplingBronze,brass]){
    surface.envMap=roomLight;surface.envMapIntensity=surface===alloy?.48:.83;
  }
  alloy.addEventListener("dispose",()=>roomLight.dispose());

  function install(parent,name,geometry,material,x,y,z,project=false) {
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    mesh.position.set(x,H-y,z);
    parent.add(mesh);
    if(project) helpers.project?.(mesh);
    return mesh;
  }
  function rectPath(x,y,w,h,r) {
    const path=new T.Path(),top=H-y,bottom=top-h,end=x+w;
    path.moveTo(x+r,top);path.lineTo(end-r,top);
    path.quadraticCurveTo(end,top,end,top-r);path.lineTo(end,bottom+r);
    path.quadraticCurveTo(end,bottom,end-r,bottom);path.lineTo(x+r,bottom);
    path.quadraticCurveTo(x,bottom,x,bottom+r);path.lineTo(x,top-r);
    path.quadraticCurveTo(x,top,x+r,top);path.closePath();
    return path;
  }
  function extrude(parent,name,path,material,depth,front,bevel=.65,project=true,holes=[]) {
    const shape=new T.Shape(); shape.curves=path.curves;shape.holes=holes;
    const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:1,curveSegments:4,steps:1});
    return install(parent,name,geometry,material,0,H,front-depth,project);
  }
  function pad(parent,name,x,y,w,h,depth,front,material=bronze,bevel=.65,project=true) {
    return extrude(parent,name,rectPath(x,y,w,h,Math.min(1.4,w/5,h/5)),
      material,depth,front,bevel,project);
  }
  function brushUV(mesh) {
    const {position:p,normal:n,uv}=mesh.geometry.attributes;
    for(let i=0;i<p.count;i++){
      const side=Math.abs(n.getX(i))>.70,top=Math.abs(n.getY(i))>.70;
      uv.setXY(i,(side?p.getZ(i):p.getX(i))/17,(top?p.getZ(i):p.getY(i))/3.6);
    }
  }
  function screw(parent,x,y,z,r) {
    const body=install(parent,"Captive bronze fastener",new T.CylinderGeometry(r,r*.94,1.75,12),
      paleBronze,x,y,z);
    body.rotation.x=Math.PI/2;
    helpers.project?.(body);
  }
  function shaft(a,b,y,rad,patchOffset) {
    const rod=install(lift,"X shaft · turned steel",new T.CylinderGeometry(rad,rad,b-a,16),
      brushed,(a+b)/2,y,59);
    rod.rotation.z=Math.PI/2;
    // The centre is hidden behind the nozzle in the photograph. Project a neighbouring
    // unbroken length of the same shaft onto that section while keeping its real diameter.
    if (patchOffset) rod.position.x+=patchOffset;
    helpers.project?.(rod);
    if (patchOffset) rod.position.x-=patchOffset;
  }
  for(const [lo,hi,offset] of [[1028,1169,0],[1169,1265,99],[1265,1400,0]]) {
    shaft(lo,hi,300.4,4.1,offset);
    shaft(lo,hi,315.8,4.8,offset);
  }
  pad(lift,"Recessed drive belt",1029,304.1,370,6.1,8,54,iron,.2,false);

  for (const side of [
    {col:971,arm:981,housing:1016.5,ear:1007,width:34},
    {col:1445,arm:1416,housing:1373,ear:1399,width:43}
  ]) {
    pad(lift,"Lead-screw slider · upper bearing",side.housing,283,34,17,32,37,bronze,.85);
    pad(lift,"Lead-screw slider · lower bearing",side.housing,318.3,34,12,32,37,bronze,.65);
    pad(lift,"Lead-screw slider · shaft collar",side.ear,290,21,39.5,38,65,iron,.8);
    pad(lift,"Lift arm · shoulder",side.arm,299.6,side.width,20.3,36,64,bronze,.7);
    pad(lift,"Lift arm · column cheeks",side.col,290.1,12.8,39.1,39,65.5,bronze,.8);
    screw(lift,side.housing+15,289.5,38,2.1);
    screw(lift,side.housing+24,324.4,38,1.9);
  }
  pad(lift,"Left arm · return lip",960,297.4,11.5,26.3,35,57.2);
  pad(lift,"Right arm · return lip",1458,298.6,7.5,23.8,35,57.2);
  for(const x of [995.4,1019.6,1408.4,1432.3]) screw(lift,x,309.1,65.7,2.2);

  const backShape=new T.Path();
  [[1185,273.2],[1195.1,273.2],[1197.6,269.1],[1238.4,269.1],[1240.3,277.6],
    [1248.3,285.7],[1248.3,334.5],[1183.4,334.5],[1183.4,289.3],[1185,286.7]]
    .forEach(([x,y],i)=>i?backShape.lineTo(x,H-y):backShape.moveTo(x,H-y));backShape.closePath();
  extrude(carriage,"Sliding block · bevelled rear",backShape,bronze,35,69,.65,false);
  pad(carriage,"Sliding block · bearing saddle",1170.5,291.8,92.2,32.3,26,72.5,bronze,.75);
  pad(carriage,"Hot end · lower neck",1195.8,270.2,44.2,8.8,19,74.3,paleBronze,.7);
  for(const [cx,w] of [[1202.5,12.3],[1218.2,19.3]]) {
    const threadProfile=[[0,-8.2],[w*.48,-8.2],[w*.50,-7.5],[w*.50,-5.5],
      [w*.455,-5.1],[w*.455,4.9],[w*.49,5.2],[w*.49,7.4],[w*.46,8.1],
      [w*.34,8.1],[w*.34,5.8]].map(([radius,y])=>new T.Vector2(radius,y));
    install(carriage,"Antique bronze · tube collet",new T.LatheGeometry(threadProfile,20),
      couplingBronze,cx,262.5,66);
    const lipProfile=[[w*.44,0],[w*.485,.15],[w*.48,.78],[w*.43,.9]]
      .map(([r,y])=>new T.Vector2(r,y));
    install(carriage,"Collet · turned rim",new T.LatheGeometry(lipProfile,20),
      paleBronze,cx,255.4,66);
  }
  const setScrew=install(carriage,"Feed fitting · locking screw",
    new T.CylinderGeometry(1.05,1.1,1.2,6),inside,1222.7,267.9,73.9);
  setScrew.rotation.x=Math.PI/2;

  const corners=[[1198,278.9],[1237.7,278.9],[1245.1,286.1],[1245.1,324.1],
    [1237.7,332],[1198,332],[1190.1,324.1],[1190.1,286.1]];
  function roundedPanel(scale) {
    const p=new T.Path(), pts=corners.map(([x,y])=>[1217.6+(x-1217.6)*scale,H-(305.4+(y-305.4)*scale)]);
    pts.forEach(([x,y],i)=>{
      const prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length];
      const a=2.5/Math.hypot(prev[0]-x,prev[1]-y),b=2.5/Math.hypot(next[0]-x,next[1]-y);
      const ax=x+(prev[0]-x)*a,ay=y+(prev[1]-y)*a;
      if(i)p.lineTo(ax,ay);else p.moveTo(ax,ay);
      p.quadraticCurveTo(x,y,x+(next[0]-x)*b,y+(next[1]-y)*b);
    });
    p.closePath();return p;
  }
  const outline=roundedPanel(1);
  const opening=rectPath(1197.2,287.5,40.6,35.4,2.1);
  brushUV(extrude(carriage,"Hot end · radiused alloy housing",outline,alloy,17.3,83.9,1.05,false,[opening]));
  const vents=[291.6,299.35,306.9,314.45].map(y=>rectPath(1202.0,y,31.5,4.25,2.08));
  const screws=[[1195.8,286.6],[1239.4,286.6],[1195.8,324.4],[1239.4,324.4]];
  for(const [x,y] of screws) {
    const hole=new T.Path();hole.absarc(x,H-y,2.22,0,Math.PI*2,false);vents.push(hole);
    const head=new T.Path();head.absarc(x,H-y,1.94,0,Math.PI*2,false);
    const hex=new T.Path();
    for(let j=0;j<6;j++){const a=(j*60+19)*Math.PI/180;
      const xx=x+1.01*Math.cos(a),yy=H-y+1.01*Math.sin(a);
      if(j===0) hex.moveTo(xx,yy);else hex.lineTo(xx,yy);}
    hex.closePath();
    extrude(carriage,"Countersunk socket screw",head,paleBronze,1.35,87.97,.08,false,[hex]);
    pad(carriage,"Socket shadow",x-1.1,y-1.1,2.2,2.2,.45,85.9,inside,0,false);
  }
  // Registered to the four dark openings in the front-view source. Single milled
  // faceplate with genuine holes and a separate recessed plenum behind it.
  brushUV(extrude(carriage,"Hot end · four milled vents",outline,alloy,2.9,87.8,.38,false,vents));
  extrude(carriage,"Hot end · lapped perimeter",outline,rim,.29,88.32,.12,false,[roundedPanel(.966)]);
  pad(carriage,"Hot end · recessed plenum",1196.5,287.1,42.4,36.2,2,79.7,inside,.2,false);
  for(const y of [295.3,303.05,310.6,318.15]){
    const vane=install(carriage,"Heat sink · recessed vane",new T.BoxGeometry(29,.48,3.6),iron,1217.7,y,81.5);
    vane.rotation.x=-.31;
  }
  for(const x of [1179,1255.5]) screw(carriage,x,308.8,74,2.35);

  const shoulder=install(carriage,"Nozzle · hexagonal wrench flats",
    new T.CylinderGeometry(9.3,8.7,9.8,6),brass,HOME_X,336.3,69);
  shoulder.rotation.y=Math.PI/6;helpers.project?.(shoulder);
  const tipShape=[[.25,0],[.9,.5],[4.9,7.4],[5.4,9.1],[5.4,12.0],[0,12.0]]
    .map(([r,y])=>new T.Vector2(r,y));
  const tip=install(carriage,"Nozzle · extrusion tip",new T.LatheGeometry(tipShape,18),
    brass,HOME_X,HOME_Y,69);
  helpers.project?.(tip);

  // Continuous indexed tubes keep their circular side wall during travel. The unlocked
  // Bowden feed pays out from a fixed lead, while the braided harness is fixed to the lift.
  const whiteLine=[
    [1057.6,175,-7],[1073,161,9],[1093,148.4,23],[1113,141.3,39],
    [1133,139.5,54],[1153,144.2,66],[1173,155.4,74],[1193,176.7,79],
    [1205.4,196.4,79],[1213.3,219.4,76],[1217.3,243.3,69],[1218.2,258,66]
  ];
  const blackLine=[
    [1047.8,293.5,44],[1072,294,43],[1088,294.2,44],[1105,291.4,49],
    [1121,282.1,56],[1136,268.3,62],[1151,254.1,68],[1166,245,73],
    [1179,242.7,76],[1191,247,74],[1201,254,69],[1202.5,258.3,66]
  ];
  function tube(name,rest,material,r,steps,radial,feed) {
    const points=rest.map(([x,y,z])=>new T.Vector3(x,H-y,z));
    const curve=new T.CatmullRomCurve3(points,false,"centripetal");
    const geometry=new T.BufferGeometry();
    const stride=radial+1,rows=(steps+1)*stride;
    const positions=new Float32Array(rows*3),normals=new Float32Array(rows*3),uv=new Float32Array(rows*2);
    const pos=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
    const norm=new T.BufferAttribute(normals,3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute("position",pos);geometry.setAttribute("normal",norm);
    const ids=[],cos=[],sin=[];
    for(let j=0;j<=radial;j++){cos[j]=Math.cos(2*Math.PI*j/radial);sin[j]=Math.sin(2*Math.PI*j/radial);}
    for(let i=0;i<=steps;i++)for(let j=0;j<=radial;j++) {
      const k=2*(i*stride+j);uv[k]=i/steps*17;uv[k+1]=j/radial*2.5;
    }
    geometry.setAttribute("uv",new T.BufferAttribute(uv,2));
    for(let i=0;i<steps;i++)for(let j=0;j<radial;j++) {
      const a=i*stride+j,b=a+1;
      ids.push(a,b,a+stride,b,b+stride,a+stride);
    }
    geometry.setIndex(ids);
    const centers=Array.from({length:steps+1},()=>new T.Vector3());
    const tangent=new T.Vector3(),side=new T.Vector3(),around=new T.Vector3(),zAxis=new T.Vector3(0,0,1);
    const lengths=[0];
    for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+points[i].distanceTo(points[i-1]));
    const total=lengths[lengths.length-1];
    const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.frustumCulled=false;stage.add(mesh);
    return function bend(dx,dy,flex) {
      const q=feed?0:Math.max(0,Math.min(1,(-dx-26)/98)),loop=q*q*(3-2*q);
      const end=rest[rest.length-1],endX=end[0]+dx,endY=end[1]+dy;
      for (let i=0;i<points.length;i++) {
        const t=lengths[i]/total,w=t*t*(3-2*t),arch=Math.sin(Math.PI*t);
        const [x,y,z]=rest[i];
        let px=x+dx*w,py=y+(feed ? dy*t*t : dy)
            -arch*(feed ? Math.max(0,dy)*.11 : Math.max(0,-dx)*.18);
        // Near the left stop there is enough cable for an outward loop. A cubic bend
        // keeps the tangent aligned with the rail socket and the vertical power inlet.
        if (loop) {
          const k=1-t;
          const bx=k*k*k*rest[0][0]+3*k*k*t*(rest[0][0]+146)+3*k*t*t*(endX-2)+t*t*t*endX;
          const by=k*k*k*(rest[0][1]+dy)+3*k*k*t*(rest[0][1]+dy+1)+3*k*t*t*(endY-108)+t*t*t*endY;
          px+=(bx-px)*loop;py+=(by-py)*loop;
        }
        points[i].set(px,H-py,
            z+arch*(feed ? Math.max(0,dy)*.08 : Math.max(0,-dx)*.36)+arch*flex);
      }
      for(let i=0;i<=steps;i++)curve.getPoint(i/steps,centers[i]);
      for(let i=0;i<=steps;i++) {
        const c=centers[i];
        tangent.subVectors(centers[Math.min(steps,i+1)],centers[Math.max(0,i-1)]).normalize();
        side.crossVectors(tangent,zAxis).normalize();
        around.crossVectors(tangent,side).normalize();
        for(let j=0;j<=radial;j++) {
          const ix=3*(i*stride+j),cx=side.x*cos[j]+around.x*sin[j],
            cy=side.y*cos[j]+around.y*sin[j],cz=side.z*cos[j]+around.z*sin[j];
          positions[ix]=c.x+r*cx;positions[ix+1]=c.y+r*cy;positions[ix+2]=c.z+r*cz;
          normals[ix]=cx;normals[ix+1]=cy;normals[ix+2]=cz;
        }
      }
      pos.needsUpdate=true;norm.needsUpdate=true;
    };
  }
  const feed=tube("PTFE · continuous filament guide",whiteLine,ptfe,2.15,49,9,true);
  const harness=tube("Braided loom · flexible power return",blackLine,braid,4.95,46,10,false);
  let previousX,previousY,previousFlex;
  function move(x=HOME_X,y=HOME_Y,progress=1) {
    if (!Number.isFinite(x)||!Number.isFinite(y))return;
    const dx=Math.max(1070,Math.min(1365,x))-HOME_X,dy=Math.max(312,Math.min(598,y))-HOME_Y;
    const flex=progress>0&&progress<1 ? .65*Math.sin(6*Math.PI*progress) : 0;
    if(dx===previousX&&dy===previousY&&Math.abs(flex-previousFlex)<.04)return;
    previousX=dx;previousY=dy;previousFlex=flex;
    lift.position.y=-dy;carriage.position.x=dx;
    feed(dx,dy,flex);harness(dx,dy,-flex);
  }
  move();
  return move;
}
