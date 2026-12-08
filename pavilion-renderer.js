import {buildInstrument} from "./pavilion-instrument.js";
import {buildAxis} from "./pavilion-axis.js";

const W=1774, H=887;
const clamp=(n,low,high)=>Math.min(high,Math.max(low,n));

/** Each link has a physical side/back material and a calibrated, unlit photographic face. */
export function createInstrumentRenderer(THREE,canvas,originalImg,cleanImg) {
  const T=THREE;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NoToneMapping;
  renderer.localClippingEnabled=true;
  const scene=new T.Scene(),stage=new T.Group();
  scene.add(stage);
  const camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,1,12000);
  scene.add(new T.HemisphereLight(0xffebce,0x7a706a,1.75));
  const sun=new T.DirectionalLight(0xffdfba,2.2);
  sun.position.set(866,1120,1020);scene.add(sun);
  const cool=new T.DirectionalLight(0xb9cbd1,.62);
  cool.position.set(-430,430,-650);scene.add(cool);
  const textures=new Set(), materials=new Set();

  function photoMaterial(image) {
    const texture=new T.Texture(image);
    texture.colorSpace=T.SRGBColorSpace;
    texture.needsUpdate=true;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const material=new T.MeshBasicMaterial({map:texture,toneMapped:false});
    textures.add(texture);materials.add(material);
    return material;
  }
  const original=photoMaterial(originalImg),clean=photoMaterial(cleanImg);
  const vertex=new T.Vector3(),faceNormal=new T.Vector3(),normalMatrix=new T.Matrix3();
  function project(mesh,source) {
    mesh.updateWorldMatrix(true,false);
    const sourceGeometry=mesh.geometry;
    const expanded=sourceGeometry.index ? sourceGeometry.toNonIndexed() : sourceGeometry;
    const {position,normal}=expanded.attributes;
    const uv=expanded.attributes.uv || new T.BufferAttribute(new Float32Array(position.count*2),2);
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    const edges=[],face=[];
    for(let i=0;i<position.count;i+=3) {
      // The average handles smooth turned shoulders and gently curved spool rims.
      faceNormal.set(normal.getX(i)+normal.getX(i+1)+normal.getX(i+2),
        normal.getY(i)+normal.getY(i+1)+normal.getY(i+2),
        normal.getZ(i)+normal.getZ(i+1)+normal.getZ(i+2)).applyNormalMatrix(normalMatrix);
      if(faceNormal.z<.085){edges.push(i,i+1,i+2);continue;}
      face.push(i,i+1,i+2);
      for(let j=i;j<i+3;j++) {
        vertex.fromBufferAttribute(position,j).applyMatrix4(mesh.matrixWorld);
        uv.setXY(j,vertex.x/W,vertex.y/H);
      }
    }
    expanded.clearGroups();
    expanded.setAttribute("uv",uv);
    expanded.setIndex(edges.concat(face));
    if(edges.length) expanded.addGroup(0,edges.length,0);
    if(face.length) expanded.addGroup(edges.length,face.length,1);
    mesh.geometry=expanded;
    if(expanded!==sourceGeometry) sourceGeometry.dispose();
    mesh.material=[mesh.material, source==="clean"?clean:original];
  }

  const instrument=buildInstrument(T,stage,{project});
  const moveAxis=buildAxis(T,stage,{project});

  // Batch rigid links by their shared parent, keeping independent transforms for
  // the lift, carriage, rotating reel, and the two live-deformed cable geometries.
  function batchRigid(parent) {
    const batches=new Map();
    for(const mesh of [...parent.children]) {
      if(mesh.isGroup){batchRigid(mesh);continue;}
      if(!mesh.isMesh || mesh.geometry.attributes.position.usage===T.DynamicDrawUsage ||
          mesh.material.transparent || mesh.geometry.attributes.position.count===0)continue;
      mesh.updateMatrix();
      const geometry=mesh.geometry, attrs=geometry.attributes, index=geometry.index;
      const ranges=Array.isArray(mesh.material) ? geometry.groups :
        [{start:0,count:index?.count ?? attrs.position.count,materialIndex:0}];
      const matrix=mesh.matrix;
      const normalTransform=new T.Matrix3().getNormalMatrix(matrix);
      for(const range of ranges) {
        const material=Array.isArray(mesh.material)?mesh.material[range.materialIndex]:mesh.material;
        let group=batches.get(material);
        if(!group){group={p:[],n:[],u:[]};batches.set(material,group);}
        for(let k=range.start;k<range.start+range.count;k++){
          const j=index?index.getX(k):k;
          vertex.fromBufferAttribute(attrs.position,j).applyMatrix4(matrix);
          group.p.push(vertex.x,vertex.y,vertex.z);
          faceNormal.fromBufferAttribute(attrs.normal,j).applyNormalMatrix(normalTransform);
          group.n.push(faceNormal.x,faceNormal.y,faceNormal.z);
          group.u.push(attrs.uv?.getX(j) ?? 0,attrs.uv?.getY(j) ?? 0);
        }
      }
      parent.remove(mesh);geometry.dispose();
    }
    for(const [material,b] of batches) {
      const geometry=new T.BufferGeometry();
      geometry.setAttribute("position",new T.Float32BufferAttribute(b.p,3));
      geometry.setAttribute("normal",new T.Float32BufferAttribute(b.n,3));
      geometry.setAttribute("uv",new T.Float32BufferAttribute(b.u,2));
      const mesh=new T.Mesh(geometry,material);mesh.name="Fixed surface batch";parent.add(mesh);
    }
  }
  batchRigid(stage);
  stage.traverse(node=>{
    if(!node.isMesh)return;
    for(const m of Array.isArray(node.material)?node.material:[node.material]){
      materials.add(m);if(m.map)textures.add(m.map);
    }
  });

  // These soft contact marks are local to the pieces that cast them, so the
  // courtyard photograph and the geometry can stay in independent layers.
  function shadeTexture() {
    const c=document.createElement("canvas");c.width=128;c.height=64;
    const ctx=c.getContext("2d");ctx.scale(2,1);
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,"rgba(25,15,9,.96)");
    g.addColorStop(.43,"rgba(27,16,9,.76)");
    g.addColorStop(.78,"rgba(30,17,10,.25)");g.addColorStop(1,"rgba(30,17,10,0)");
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;textures.add(texture);return texture;
  }
  const shadeMap=shadeTexture();
  function contact(x,y,width,height,opacity,z,map=shadeMap,floorDepth=0) {
    const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity,toneMapped:false});
    materials.add(m);
    const geometry=new T.PlaneGeometry(width,height);
    if(floorDepth) {
      // The table recedes upward across the neutral plate. Keep each shadow on
      // that receding surface while the camera can see the sides of the feet.
      const points=geometry.attributes.position;
      for(let i=0;i<points.count;i++)points.setZ(i,-points.getY(i)*floorDepth/height);
      geometry.computeVertexNormals();
    }
    const shadow=new T.Mesh(geometry,m);
    shadow.position.set(x,H-y,z);shadow.renderOrder=-2;stage.add(shadow);return shadow;
  }
  contact(1191,701.9,578,21,.57,8,shadeMap,220);
  contact(985,706.1,94,9.3,.80,101,shadeMap,58);
  contact(1438,706.2,87,8.3,.76,101,shadeMap,57);
  contact(1105,693.3,511,24,.24,-42,shadeMap,208);

  const cut=new T.Plane(new T.Vector3(0,-1,0),H);
  let current=null,print=null,printShadow=null,assetMaterials=[],assetTextures=[];
  let artSerial=0,renderedSerial=-1,lastPose=null,lastFill=1,bufferWidth=0,disposed=false;
  const target=new T.Vector3(),camOffset=new T.Vector3(),forward=new T.Vector3(),ray=new T.Raycaster(),ndc=new T.Vector2();
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");

  function releasePrint() {
    if(print){stage.remove(print);print.traverse(n=>n.geometry?.dispose());}
    if(printShadow){stage.remove(printShadow);printShadow.geometry.dispose();printShadow.material.dispose();}
    for(const m of assetMaterials)m.dispose();
    for(const texture of assetTextures)texture.dispose();
    print=printShadow=null;assetMaterials=[];assetTextures=[];
  }

  function artworkContact(art) {
    // Sample the lowermost part of the real silhouette. Separate feet leave
    // separate contact marks, while an edition with a straight base gets one.
    const n=128, rows=20;
    const c=document.createElement("canvas");c.width=n;c.height=rows;
    const ctx=c.getContext("2d",{willReadFrequently:true});
    const cropHeight=Math.max(1,Math.min(art.canvas.height,Math.ceil(art.canvas.height*.13)));
    ctx.drawImage(art.canvas,0,art.canvas.height-cropHeight,art.canvas.width,cropHeight,8,0,n-16,rows);
    const pixels=ctx.getImageData(0,0,n,rows),strength=new Float32Array(n);
    for(let x=0;x<n;x++)for(let y=0;y<rows;y++){
      const alpha=pixels.data[4*(y*n+x)+3]/255;
      strength[x]=Math.max(strength[x],alpha*Math.exp((y-rows+1)*.15));
    }
    for(let x=0;x<n;x++) {
      let value=0,weight=0;
      for(let k=-7;k<=7;k++){
        const w=Math.exp(-k*k/15);
        value+=strength[clamp(x+k,0,n-1)]*w;weight+=w;
      }
      for(let y=0;y<rows;y++){
        const i=4*(y*n+x);
        pixels.data[i]=31;pixels.data[i+1]=19;pixels.data[i+2]=10;
        pixels.data[i+3]=Math.round(237*value/weight*Math.exp(-.047*(y-rows/2)**2));
      }
    }
    ctx.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;assetTextures.push(map);
    return map;
  }

  function setArtwork(art) {
    if(disposed || (current===art && print))return;
    releasePrint();current=art;artSerial++;
    if(!art){if(lastPose)render(lastPose);return;}
    const width=art.width,height=art.height;
    const texture=new T.CanvasTexture(art.canvas);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    assetTextures.push(texture);
    const faceMaterial=new T.MeshBasicMaterial({map:texture,toneMapped:false,transparent:true,
      alphaTest:1/255,depthWrite:true,clippingPlanes:[cut]});
    assetMaterials.push(faceMaterial);
    const face=new T.Mesh(new T.PlaneGeometry(width,height),faceMaterial);
    face.name="Artwork · original transparent image";
    face.renderOrder=1;
    print=new T.Group();
    print.position.set(art.cx,H-art.bed+height/2,36);
    print.add(face);print.userData.face=face;stage.add(print);
    printShadow=contact(art.cx-1.6,art.bed+1.1,width*128/112,7.6,.53,35.4,artworkContact(art));
    // This material belongs to the selected work, unlike the shadow map shared with the feet.
    materials.delete(printShadow.material);
    if(lastPose)render(lastPose);
  }

  function render(pose={}) {
    if(disposed)return;
    const requestedWidth=canvas.clientWidth || canvas.parentElement?.clientWidth || W;
    const width=clamp(Math.round(requestedWidth*Math.min(window.devicePixelRatio||1,1.8)),256,2560);
    const resized=width!==bufferWidth;
    if(resized){bufferWidth=width;renderer.setSize(width,Math.round(width*H/W),false);}
    const x=Number.isFinite(pose.x)?pose.x:1217, y=Number.isFinite(pose.y)?pose.y:352;
    const fill=clamp(pose.fill??1,0,1),progress=clamp(pose.progress??fill,0,1),orbit=clamp(pose.orbit??0,-1,1);
    const still=reduced.matches;
    if(!resized&&artSerial===renderedSerial&&lastPose&&lastPose.x===x&&lastPose.y===y&&lastPose.fill===fill&&
        lastPose.progress===progress&&lastPose.orbit===orbit&&lastPose.still===still)return;
    lastPose={x,y,fill,progress,orbit,still};lastFill=fill;renderedSerial=artSerial;
    moveAxis(x,y,progress);instrument.tick(progress);
    target.set(current?.cx??1217,H-(current?.bed??599)+(current?.height??220)*.45,36);
    const arc=!still&&progress>0&&progress<1?Math.sin(Math.PI*progress)**2:0;
    const yaw=orbit*.04014*(1-.65*arc)-arc*.18326;
    const pitch=arc*.06458;
    const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    // Swing toward the spool, then settle exactly on the original optical
    // axis. The short rise shows the steel bed and keeps the product in place.
    const rotate=(p)=>{
      const dx=p.x-target.x,dy=p.y-target.y,dz=p.z-target.z;
      const tiltedDepth=cp*dz-sp*dy;
      return p.set(target.x+c*dx+s*tiltedDepth,target.y+cp*dy+sp*dz,target.z-s*dx+c*tiltedDepth);
    };
    camera.position.copy(rotate(camOffset.set(W/2,H/2,6000)));
    camera.lookAt(rotate(forward.set(W/2,H/2,0)));camera.updateMatrixWorld();
    if(print){
      print.visible=fill>0;
      cut.constant=H-current.bed+current.height*fill+.025;
      printShadow.visible=fill>0;printShadow.material.opacity=.53*Math.min(1,fill*7);
    }
    renderer.render(scene,camera);
  }
  function hit(x,y) {
    if(!print||!print.visible||!Number.isFinite(x)||!Number.isFinite(y))return false;
    ndc.set(2*x/W-1,1-2*y/H);ray.setFromCamera(ndc,camera);
    const h=ray.intersectObject(print.userData.face,false)[0];
    if(!h?.uv||h.uv.y>lastFill+.001)return false;
    const alpha=current.alphaAt?.(h.uv.x,1-h.uv.y) ?? true;
    return typeof alpha==="boolean"?alpha:alpha>=18;
  }
  function dispose() {
    if(disposed)return;
    disposed=true;releasePrint();
    scene.traverse(node=>node.geometry?.dispose());
    for(const m of materials)m.dispose();
    for(const texture of textures)texture.dispose();
    renderer.dispose();
  }
  render();
  return {setArtwork,render,hit,dispose};
}
