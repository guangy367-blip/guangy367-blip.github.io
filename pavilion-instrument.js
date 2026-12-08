/** Timber printing press in the reference photograph's 1774 × 887 coordinate system. */
export function buildInstrument(THREE, stage, helpers = {}) {
  const root = new THREE.Group();
  root.name = "榫接木架与金属打印床";
  stage.add(root);

  const height = 887;
  const tau = Math.PI * 2;
  const v = (x, imageY, z) => new THREE.Vector3(x, height - imageY, z);
  const up = new THREE.Vector3(0, 1, 0);
  const physical = (color, roughness, metalness = 0) =>
    new THREE.MeshStandardMaterial({color, roughness, metalness});
  const wood = physical(0x533122, .48);
  const endgrain = physical(0x372318, .58);
  const darkwood = physical(0x35251b, .54);
  const bronze = physical(0x906944, .43, .55);
  const brass = physical(0xb18b59, .35, .62);
  const oxidized = physical(0x544333, .57, .48);
  const iron = physical(0x3b3732, .39, .67);
  const machined = physical(0xb6aea0, .32, .67);
  const darkPlate = physical(0x605a53, .52, .43);
  const buildPlateRim = physical(0x736658, .38, .60);
  const socketShell = physical(0x28231f, .58, .16);
  const socketWell = physical(0x151311, .86);
  const screwSteel = physical(0x827465, .39, .72);
  const spoolWood = physical(0x70543b, .5);
  const filament = physical(0xcebc9e, .49);
  const filamentRidge = physical(0xd5c2a6, .44);
  filamentRidge.transparent = true;
  filamentRidge.opacity = .22;
  filamentRidge.depthWrite = false;

  // Keep fibre visible on the side cut and the underside as the camera moves.
  const grainWidth = 96, grainHeight = 64;
  const pixels = new Uint8Array(grainWidth * grainHeight * 4);
  for (let y = 0; y < grainHeight; y++) {
    for (let x = 0; x < grainWidth; x++) {
      const u = tau*x/grainWidth, w = tau*y/grainHeight;
      const drift = .65*Math.sin(u) + .46*Math.sin(u+w) + .2*Math.sin(2*u-w);
      const streak = Math.pow(Math.max(0, Math.sin(8*w+drift)), 7);
      const pore = Math.pow(Math.max(0, Math.sin(29*w+drift*2.3)), 6);
      const tone = Math.round(238+7*Math.sin(4*w+drift)-31*streak-15*pore);
      pixels.set([tone+3,tone,tone-3,255],4*(y*grainWidth+x));
    }
  }
  const grain = new THREE.DataTexture(pixels,grainWidth,grainHeight);
  grain.colorSpace = THREE.SRGBColorSpace;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  const woods = new Set([wood, darkwood, endgrain, spoolWood]);
  for (const material of woods) material.map = grain;

  function fibreUV(geometry) {
    geometry.computeBoundingBox();
    const span = geometry.boundingBox.getSize(new THREE.Vector3());
    const longitudinalZ = span.z > span.y && span.z > span.x;
    const vertical = span.y > span.x;
    const {position, normal, uv} = geometry.attributes;
    for (let i=0;i<uv.count;i++) {
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i));
      const length = longitudinalZ ? (nx>.6||ny>.6 ? z : x)
        : vertical ? (ny > .7 ? z : y) : (nx > .7 ? z : x);
      const across = longitudinalZ ? (ny>.7 ? x : y)
        : vertical ? (nx > .7 ? z : x) : (ny > .7 ? z : y);
      uv.setXY(i,length/162,across/45);
    }
  }

  function install(mesh, name, project, parent = root) {
    mesh.name = name;
    if (woods.has(mesh.material) && mesh.geometry.attributes.uv) fibreUV(mesh.geometry);
    parent.add(mesh);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (project && helpers.project) {
      mesh.updateWorldMatrix(true, false);
      helpers.project(mesh, project === true ? "clean" : project);
    }
    return mesh;
  }
  // Photo-calibrated front outline, including the joinery's irregular shoulders.
  // The closed extrusion has its own cut ends, back, underside, and curved edges.
  function extrusion(name, shape, back, front, material, project = true) {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: front - back, bevelEnabled: false, curveSegments: 22
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = back;
    return install(mesh, name, project);
  }
  function profile(name, points, back, front, material, project = true) {
    const shape = new THREE.Shape();
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      if (i === 0) shape.moveTo(x, height - y);
      else shape.lineTo(x, height - y);
    }
    shape.closePath();
    return extrusion(name, shape, back, front, material, project);
  }
  function block(name, x0, y0, x1, y1, back, front, material, project = true) {
    const geometry = new THREE.BoxGeometry(x1 - x0, y1 - y0, front - back);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(v((x0 + x1) / 2, (y0 + y1) / 2, (back + front) / 2));
    return install(mesh, name, project);
  }
  function cylinder(name, a, b, radius, material, sides = 20, project = false) {
    const direction = b.clone().sub(a);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), sides), material);
    mesh.position.copy(a).lerp(b, .5);
    mesh.quaternion.setFromUnitVectors(up, direction.normalize());
    return install(mesh, name, project);
  }
  function stud(name, x, y, z, radius, material) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 8), material);
    mesh.scale.z = .43;
    mesh.position.copy(v(x, y, z));
    return install(mesh, name, true);
  }
  // Carved crescent crown. The tips and underside are curved on the same solid.
  const crown = new THREE.Shape();
  crown.moveTo(892.9, height - 148.1);
  crown.lineTo(904.4, height - 145.3);
  crown.bezierCurveTo(915.1, height-161.6, 930.8, height-170.5, 951.6, height-172.8);
  crown.bezierCurveTo(973.1, height-174.4, 990.8, height-172.4, 1012.5, height-173.5);
  crown.lineTo(1014.1, height-175.6);
  crown.lineTo(1414.4, height-175.6);
  crown.lineTo(1415.2, height-173.6);
  crown.bezierCurveTo(1461.6, height-174.2, 1489.8, height-177.9, 1514.5, height-157.0);
  crown.lineTo(1522.9, height-147.3);
  crown.lineTo(1526.1, height-145.6);
  crown.lineTo(1534.4, height-147.8);
  crown.bezierCurveTo(1529.8, height-170.0, 1517.5, height-190.4, 1491.4, height-199.2);
  crown.lineTo(1487.5, height-199.3);
  crown.lineTo(1487.5, height-203.4);
  crown.lineTo(939.9, height-203.4);
  crown.lineTo(939.2, height-199.1);
  crown.bezierCurveTo(915.4, height-194.1, 899.6, height-173.4, 892.9, height-148.1);
  crown.closePath();
  extrusion("硬木翘檐 · 整料", crown, -28, 24, wood);
  profile("梁底收边", [[939,199],[1487,199],[1484,208],[1411,209],[1408,212],[1016,212],[1013,209],[943,209]], -20, 14, darkwood);
  for (const x of [974.1,1454.5]) stud("冠梁铜钉", x, 188.4, 24.4, 5.2, brass);

  function column(cx, screwX, inner) {
    const left = cx-17, right = cx+17;
    profile("方木立柱", [[left,231],[right,231],[right+1,592],[right-1,605],
      [left-1,605],[left,590]], -28, 20, wood);
    block("立柱背榫", left+2, 218, right-2, 598, -54, -28, darkwood);
    // The bracket steps are separate blocks with progressively shorter overhangs.
    block("横枋承木", cx-42,198.1,cx+40,214.5,-31,21,endgrain);
    block("斗栱 · 栱臂",cx-35.5,211.2,cx+34.5,226,-34,24,wood);
    block("斗栱 · 坐斗",cx-27,224.3,cx+26,238.1,-33,19,darkwood);
    block("斗栱 · 柱帽",cx-20,236,cx+20,242,-30,15,endgrain);
    const outerEnd = screwX + inner*26;
    block("横枋内挑榫",Math.min(cx,outerEnd),201.2,Math.max(cx,outerEnd),216.4,-34,12.5,wood);
    const bearingEnd = screwX + inner*14.7;
    block("丝杠上承木",Math.min(cx,bearingEnd),215.5,Math.max(cx,bearingEnd),225.9,-26,11.7,darkwood);
    block("横穿銅箍",cx-37,201.8,cx+38,211.7,-26,27.8,oxidized);
    block("铜扣",cx-7,185.2,cx+17.2,212.1,22.8,30.5,bronze);
    block("铜扣下栓",cx-13.5,211.9,cx+7.2,231.9,24.1,32.3,bronze);
    const shoulder = inner > 0 ? cx+13 : cx-13;
    block("榫头搭扣",shoulder-7.5,200.5,shoulder+7.5,211.2,29.3,32.3,oxidized);
    // The cast foot wraps the post at all four sides.
    block("柱脚外包铜",left-4.1,593.2,right+3.8,625.5,-30,26.4,bronze);
    block("柱脚铜带",left-2.5,592.0,right+2.4,597.1,-32,28.5,brass);
    block("柱脚前角片",left+5.4,595.2,right-10.8,616.2,26.5,29.0,oxidized);
    stud("柱脚铜铆",left+1,598.7,27.3,1.7,brass);
    stud("柱脚铜铆",right-.8,598.7,27.3,1.6,brass);
    // Threaded lead screw, lead nut and parallel ground guide shaft.
    const screwZ = -3;
    cylinder("丝杠上轴套",v(screwX,223.7,screwZ),v(screwX,236.8,screwZ),8.8,oxidized,20,true);
    cylinder("丝杠芯轴", v(screwX,231,screwZ),v(screwX,583,screwZ),3.7, iron,20,true);
    const turns = 74;
    class LeadThread extends THREE.Curve {
      getPoint(t, out = new THREE.Vector3()) {
        const angle = turns * tau * t;
        return out.set(screwX + 4.3*Math.cos(angle),height-232-346*t,screwZ+4.3*Math.sin(angle));
      }
    }
    const helix = new THREE.Mesh(new THREE.TubeGeometry(new LeadThread(), turns*9, .87, 5, false), screwSteel);
    install(helix, "螺旋梯形丝牙", false);
    cylinder("直线光轴",v(screwX+inner*6,236,-9),v(screwX+inner*6,591,-9),1.65,machined,16,true);
    cylinder("丝杠底部轴承",v(screwX,560,-3),v(screwX,597,-3),11.8,bronze,24,true);
    cylinder("轴承端盖",v(screwX,561,-3),v(screwX,569,-3),13.1,brass,24,true);
    block("丝杠座",screwX-16,573.2,screwX+15.5,595.5,-22,9.7,oxidized);
    stud("丝杠座紧定钉",screwX,584,10.3,2.5,brass);
    block("丝杠座横接榫",Math.min(cx,screwX),569.4,Math.max(cx,screwX),583.2,-18,-5,iron);
  }
  column(992.2,1034.3,1);
  column(1432.2,1388.5,-1);

  // Feet are cut into a single load-bearing apron. The central through-notch is open.
  const apron = new THREE.Shape();
  apron.moveTo(966, height-633.8);
  apron.lineTo(1469.2,height-633.8);
  apron.lineTo(1469.2,height-697.8);
  apron.lineTo(1416,height-697.8);
  apron.bezierCurveTo(1414,height-689,1410,height-683,1400,height-682);
  apron.lineTo(1034,height-682);
  apron.bezierCurveTo(1026,height-682,1022,height-685,1020,height-692);
  apron.lineTo(1019.5,height-697.8);
  apron.lineTo(966,height-697.8);
  apron.closePath();
  extrusion("案座 · 正面透空牙条",apron,87,110.2,wood);
  extrusion("案座 · 后面透空牙条",apron,-82,-60,wood,false);
  for(const [x0,x1] of [[966.2,979.7],[1455.6,1469]]) {
    block("木侧板 · 顺纹",x0,633.2,x1,690.1,-81.8,109.8,wood,false);
    block("木侧板收边",x0,688.8,x1,692,-81.8,109.8,endgrain,false);
  }
  profile("底座台面",[[966,633.8],[977,625.8],[1457.5,625.8],[1469.4,633.8],[1468.3,637.2],[966,636.6]],-81,109.9,endgrain);
  // A slightly pitched deck shows the top surface even at the neutral orthographic view.
  const deck = new THREE.BufferGeometry();
  const deckCorners = [[966,633.8,110.6],[1469.2,633.8,110.6],[1457.5,625.6,-83],[977,625.6,-83]];
  deck.setAttribute("position",new THREE.Float32BufferAttribute(deckCorners.flatMap(([x,y,z])=>[x,height-y,z]),3));
  deck.setAttribute("uv",new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
  deck.setIndex([0,1,2,0,2,3]); deck.computeVertexNormals();
  install(new THREE.Mesh(deck,endgrain),"底座顶板",true);
  for(const [left,right] of [[966,1019.8],[1415.7,1469.2]]) {
    for(const [rear,front] of [[-81,-60],[88,111.4]]) {
      block("足部接榫",left,690.5,right,697.0,rear,front,wood,front>0);
      block("落地足垫",left,696,right,706.5,rear,front,darkwood,front>0);
      block("足垫上唇",left-.2,692.9,right+.1,696.5,rear-.5,front+.8,endgrain,front>0);
    }
  }
  for(const x of [998.6,1436.2]) stud("底座黄铜帽钉", x,650.3,111.9,5.9,brass);

  // The back panel's narrow routed slots expose a dark screen. The IEC inlet
  // is recessed between two wooden rails, as on the rear reference.
  const grille=new THREE.Shape();
  grille.moveTo(1066,height-649);grille.lineTo(1158,height-649);
  grille.lineTo(1158,height-672);grille.lineTo(1066,height-672);grille.closePath();
  for(let row=0;row<3;row++)for(let column=0;column<5;column++) {
    const x=1071+column*17+(row%2)*1.6, y=652+row*6.8, w=12.8, h=2.5;
    const port=new THREE.Path();port.moveTo(x,height-y);
    port.lineTo(x,height-y-h);port.lineTo(x+w,height-y-h);
    port.lineTo(x+w,height-y);port.closePath();grille.holes.push(port);
  }
  block("散热网内衬",1066,649,1158,672,-83.1,-81.8,socketWell,false);
  extrusion("背面 · 散热格栅",grille,-84.9,-83.7,endgrain,false);
  block("后置电源插座边框",1010,647.5,1046,672.5,-87.2,-81.8,socketShell,false);
  profile("电源插口",[[1014,652],[1018,649.9],[1038,649.9],[1042,653],[1042,669],[1014,669]],
    -87.8,-87.3,socketWell,false);
  for(const [x,y] of [[1022,661],[1034,661],[1028,654.4]])
    block("插座铜脚",x-1.6,y-1.25,x+1.6,y+1.25,-88.25,-87.7,oxidized,false);
  for(const x of [1005.5,1050.5]) cylinder("插座沉头紧定螺钉",v(x,660,-82.3),v(x,660,-83.9),1.9,bronze,10);

  // Bed levelling screws run between the deck and the floating print carriage.
  for (const x of [1033.5,1392.5]) {
    for(const z of [-51,54]) {
      cylinder("弹簧调平脚",v(x,604,z),v(x,625,z),4.2,iron,16,true);
      for (let y=608;y<=620;y+=3.8) {
        cylinder("调平螺母",v(x,y,z),v(x,y+1.7,z),6.4,screwSteel,12);
      }
    }
  }
  block("热床托座",1022,611.7,1406.9,620.8,-62,65,iron);
  profile("热床 · 金属承板前缘",[[1018,607],[1023.6,602.2],[1404.3,602.2],[1412.8,607.2],[1411.7,614.4],[1018.8,614.5]],68,73.2,buildPlateRim,"original");
  function plate(name,outline,thickness,material) {
    const top=outline.map(([x,y,z])=>[x,height-y,z]);
    const bottom=top.map(([x,y,z])=>[x,y-thickness,z]);
    const vertices=[];
    function quad(a,b,c,d) {vertices.push(...a,...b,...c,...a,...c,...d);}
    quad(top[0],top[1],top[2],top[3]);quad(bottom[3],bottom[2],bottom[1],bottom[0]);
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(top[i],bottom[i],bottom[j],top[j]);}
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    install(new THREE.Mesh(geometry,material),name,"original");
  }
  plate("热床 · 铝合金托盘",[[1018.5,607.4,74],[1412.2,607.4,74],
    [1387.1,587,-77],[1043.5,587,-77]],4.1,buildPlateRim);
  plate("热床 · 深色喷砂钢板",[[1044.5,602.2,62],[1387.5,602.2,62],
    [1358.4,581.2,-73],[1062.4,581.2,-73]],1.9,darkPlate);
  for (const x of [1029.8,1400.8]) stud("床板沉头钉",x,604.5,54,1.95,oxidized);

  // The reel sits on an actual horizontal axle cantilevered from the left upright.
  block("线轴悬臂立板",959,291,974,407,-21,16,oxidized);
  block("绕线架底横撑",897,395.3,964.2,404.5,-16,10.7,oxidized);
  stud("绕线架紧固件",967.8,396.7,17.5,2.8,brass);
  cylinder("线轴支承轴",v(884.6,313.5,1),v(976,313.5,1),8.4,iron,20,true);
  const axis = new THREE.Vector3(1,0,-.054).normalize();
  const reelCentre=v(930,317.3,-2);
  function reelCylinder(name, centreOffset, length, radius, material, project=true) {
    const start=reelCentre.clone().addScaledVector(axis,centreOffset-length/2);
    const end=reelCentre.clone().addScaledVector(axis,centreOffset+length/2);
    return cylinder(name,start,end,radius,material,64,project);
  }
  reelCylinder("木线轴芯",0,63,67,spoolWood);
  reelCylinder("线轴左侧圆盘",-29.8,6.3,83,spoolWood);
  reelCylinder("线轴右侧圆盘",27.8,5.6,82.6,spoolWood);
  // Turning marks and the stepped hub read on the exposed end of the reel.
  for(const radius of [21.4,44.5,64.3,79.2]) {
    const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.45,5,64),endgrain);
    ring.position.copy(reelCentre).addScaledVector(axis,-33.2);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),axis);
    install(ring,"木线轴端面 · 车削细纹",false);
  }
  reelCylinder("线轴轴承压环",-34.2,3.7,14.4,oxidized,false);
  reelCylinder("线轴轮毂",-37.3,5.5,10.9,bronze,false);
  reelCylinder("轮毂铜帽",-40.5,2.1,9.3,brass,false);
  reelCylinder("细线卷绕体",-.6,47.8,76.8,filament);
  class Winding extends THREE.Curve {
    getPoint(t, out = new THREE.Vector3()) {
      const angle= tau*22*t;
      return out.set(-24+t*47.7, 77.1*Math.sin(angle),77.1*Math.cos(angle));
    }
  }
  const reel = new THREE.Group();
  reel.name = "转动的绕丝";
  reel.position.copy(reelCentre);
  reel.rotation.y = Math.atan(.054);
  root.add(reel);
  const winding = new THREE.Mesh(new THREE.TubeGeometry(new Winding(),22*26,.61,5,false),filamentRidge);
  install(winding,"绕丝螺线",false,reel);
  return {
    root,
    tick(progress) {
      if(Number.isFinite(progress)) winding.rotation.x = -tau*5*progress;
    }
  };
}
