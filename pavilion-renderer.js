import {GLTFLoader} from "./engine/GLTFLoader.js";

const W=1774,H=887;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>x*x*(3-2*x);
const rad=Math.PI/180;

// Camera targets refer to the same model, always in the pavilion's coordinates.
// The first two moves are about the rail/nozzle junction, whose screen position is framed below.
const views=[
  {yaw:0,pitch:0,zoom:1,screenX:1217/W,screenY:308/H,target:[1217,H-308,68]},
  {yaw:-31,pitch:5,zoom:1.105,screenX:.71,screenY:.375,target:[1217,H-308,68]},
  {yaw:-22,pitch:4.5,zoom:.76,screenX:.797,screenY:.401,target:[1217,H-308,68]},
  {yaw:-12,pitch:53,zoom:2.30,screenX:.50,screenY:.515,target:[1217,370,32]}
];
function cameraPose(chamber) {
  const a=Math.floor(chamber),b=Math.min(3,a+1),t=chamber-a;
  const p=views[a],q=views[b];
  return {yaw:mix(p.yaw,q.yaw,t),pitch:mix(p.pitch,q.pitch,t),zoom:mix(p.zoom,q.zoom,t),
    screenX:mix(p.screenX,q.screenX,t),screenY:mix(p.screenY,q.screenY,t),
    target:p.target.map((v,i)=>mix(v,q.target[i],t))};
}
async function decoded(src) {
  const im=new Image();im.src=src;await im.decode();return im;
}
function contactTexture(T) {
  const c=document.createElement("canvas");c.width=c.height=128;
  const ctx=c.getContext("2d"),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [where,a] of [[0,.96],[.35,.84],[.75,.3],[1,0]])g.addColorStop(where,"rgba(20,12,6,"+a+")");
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}
function studioEnv(T,renderer,img) {
  const c=document.createElement("canvas");c.width=256;c.height=128;
  const ctx=c.getContext("2d");ctx.filter="blur(6px)";ctx.drawImage(img,-12,-8,280,144);
  ctx.filter="none";const g=ctx.createLinearGradient(0,0,256,70);
  g.addColorStop(0,"#26211d");g.addColorStop(.57,"#50483e");g.addColorStop(.62,"#faead2");
  g.addColorStop(.72,"#ffefda");g.addColorStop(.76,"#575046");g.addColorStop(1,"#393a37");
  ctx.fillStyle=g;ctx.fillRect(0,0,256,24);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;
  const gen=new T.PMREMGenerator(renderer),rt=gen.fromEquirectangular(t);t.dispose();gen.dispose();return rt;
}
// A photographic room plate has very different depths at the rail, the wall and the tabletop.
// Register the texture to the contact point and apply a smaller displacement to the distant wall.
// The work camera sees the tabletop itself, reconstructed from the clean photographed ellipse.
function buildRoom(T,image,overhead) {
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  const room=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const uniforms={photo:{value:map},chamber:{value:0},anchor:{value:new T.Vector2()},zoom:{value:1},turn:{value:0}};
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D photo;uniform float chamber,zoom,turn;uniform vec2 anchor;varying vec2 v;
    void main(){
      vec2 uv=v;float foreground=1.-smoothstep(.12,.45,v.y);
      if(chamber<2.99){
        vec2 foot=vec2(.685,.205);
        vec2 anchorUV=clamp(foot+anchor,.05,.95);
        vec2 measured=foot+vec2(turn*.011*(1.-foreground),turn*.005);
        // Monotone projective translation retains the photographed boundaries and
        // every upright. The registered point on the deck stays beneath the frame.
        vec2 factor=measured*(1.-anchorUV)/(anchorUV*(1.-measured));
        uv=factor*v/(1.+(factor-1.)*v);
        float dolly=max(zoom-1.,0.)*.4;
        uv=measured+(uv-measured)/(1.+dolly);
      }else{
        uv=vec2(.64+(v.x-.5)*.64,.50+v.y*.49);
      }
      vec2 reflected=clamp(uv,0.,1.);\n      vec3 col=texture2D(photo,reflected).rgb;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material);plane.frustumCulled=false;room.add(plane);
  const tableGeom=new T.BufferGeometry(),pts=[1037,179.4,0],uvs=[1037/W,1-718/H],indices=[];
  for(let j=0;j<=120;j++){
    const theta=2*Math.PI*j/120,x=1037+713*Math.cos(theta),z=625*Math.sin(theta);
    pts.push(x,179.4,z);uvs.push(x/W,1-(718+Math.sin(theta)*65)/H);
    if(j)indices.push(0,j+1,j);
  }
  tableGeom.setAttribute("position",new T.Float32BufferAttribute(pts,3));tableGeom.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  tableGeom.setIndex(indices);tableGeom.computeVertexNormals();
  const sample=document.createElement("canvas");sample.width=416;sample.height=196;
  const ctx=sample.getContext("2d"),scale=overhead.naturalWidth/880;
  ctx.drawImage(overhead,177*scale,151*scale,146*scale,73*scale,0,0,416,196);
  const grain=new T.CanvasTexture(sample);
  grain.colorSpace=T.SRGBColorSpace;grain.wrapS=grain.wrapT=T.MirroredRepeatWrapping;grain.anisotropy=4;
  const wood=new T.MeshStandardMaterial({map:grain,color:0xedcba9,roughness:.49,metalness:.13,side:T.DoubleSide});
  // Sampled surface follows the physical depth of the desk, so the grain stays sharp from above.
  const tableUV=tableGeom.attributes.uv;
  for(let i=0;i<tableUV.count;i++)tableUV.setXY(i,(pts[3*i]-500)/320,pts[3*i+2]/185);
  const table=new T.Mesh(tableGeom,wood);table.receiveShadow=true;table.name="Worktop · photographed round tabletop";
  return {room,screen,uniforms,table};
}
export async function createInstrumentRenderer(T,canvas,originalImg,cleanImg) {
  const modelURL=new URL("./models/pavilion-printer.glb",import.meta.url);
  const plateURL=originalImg.currentSrc||originalImg.src;
  const [{scene:model},roomImage,overhead]=await Promise.all([new GLTFLoader().loadAsync(modelURL.href),
    decoded(plateURL.replace("pavilion-instrument","pavilion-courtyard")),decoded(plateURL.replace("pavilion-instrument","pavilion-view-above"))]);
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.autoClear=false;
  const scene=new T.Scene(),world=new T.Group(),camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,1,10000);
  scene.add(world);world.add(model);
  const assembly=model.children[0];assembly.position.set(0,0,0);assembly.scale.setScalar(1);
  const joints=Object.fromEntries(["TimberFrame","HeatedBed","Gantry","Carriage","Spool","Bowden","PowerLoom"].map(n=>[n,model.getObjectByName(n)]));
  const hemi=new T.HemisphereLight(0xffecda,0x6a5c50,1.45),sun=new T.DirectionalLight(0xffdeb5,1.34);
  sun.position.set(870,1120,930);scene.add(hemi,sun);const environment=studioEnv(T,renderer,originalImg);scene.environment=environment.texture;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  sun.castShadow=true;sun.target.position.set(1217,420,0);sun.position.copy(sun.target.position).add(new T.Vector3(530,920,380));scene.add(sun.target);
  const skylight=new T.DirectionalLight(0xffead8,.76);skylight.position.copy(sun.position);skylight.target=sun.target;scene.add(skylight);
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  Object.assign(sun.shadow.camera,{left:-570,right:570,top:570,bottom:-570,near:150,far:2600});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.8;sun.shadow.bias=-.00045;
  model.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});
  const set=buildRoom(T,roomImage,overhead);scene.add(set.table);
  const shadowMap=contactTexture(T);
  function contact(x,z,w,d,alpha) {
    const mat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:alpha,depthWrite:false});
    const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,179.9,z);m.renderOrder=-1;world.add(m);return m;
  }
  contact(1192,24,640,434,.74);
  for(const x of [993,1442])for(const z of [-138,191])contact(x,z,112,94,.9);
  // Orthographic front is almost level with the table; its narrow contact is registered separately.
  const seam=new T.Mesh(new T.PlaneGeometry(560,14),new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.74,depthWrite:false}));
  seam.position.set(1214,181,116);world.add(seam);seam.renderOrder=-1;

  const hoses=[];
  for(const name of ["Bowden","PowerLoom"]){
    joints[name].traverse(mesh=>{
      if(!mesh.isMesh)return;
      const buffer=mesh.geometry.attributes.position;
      buffer.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      hoses.push({buffer,rest:buffer.array.slice(),uv:mesh.geometry.attributes.uv,feed:name==="Bowden"});
    });
  }
  function mechanical(x,y,depth,spool){
    joints.Carriage.position.x=x-1217;joints.Gantry.position.y=y-(H-352);
    joints.HeatedBed.position.z=depth;joints.Spool.rotation.x=spool;
    for(const {buffer,rest,uv,feed} of hoses){
      for(let i=0;i<buffer.count;i++){
        const u=clamp(uv.getX(i)/17),w=smooth(u),a=Math.sin(u*Math.PI);
        buffer.setXYZ(i,rest[i*3]+(x-1217)*w,rest[i*3+1]+(y-(H-352))*(feed?u*u:1)+a*(feed?24:15)*Math.abs(depth)/128,rest[i*3+2]+a*Math.abs(depth)*.12);
      }buffer.needsUpdate=true;
    }
  }
  const direction=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),look=new T.Vector3(),foot=new T.Vector3();
  const ray=new T.Raycaster(),ndc=new T.Vector2();
  let artwork=null,face=null,photo=null,artWidth=0,artDepth=0,resourceSerial=0,bufferWidth=0,lastKey="",lastProgress=0;

  const rows=10;
  const ink={value:0};
  function setArtwork(art){
    if(artwork===art)return;
    if(face){joints.HeatedBed.remove(face);face.geometry.dispose();face.material.dispose();photo.dispose();face=null;}
    artwork=art;resourceSerial++;
    if(!art)return;
    const k=Math.min(297/art.canvas.width,201/art.canvas.height);
    artWidth=art.canvas.width*k;artDepth=art.canvas.height*k;
    photo=new T.CanvasTexture(art.canvas);photo.colorSpace=T.SRGBColorSpace;photo.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const mat=new T.MeshBasicMaterial({map:photo,transparent:true,alphaTest:.02,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.scan=ink;
      shader.fragmentShader="uniform float scan;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        float y=clamp(1.-vMapUv.y,0.,.99999);
        float band=floor(y*10.);
        float cursor=mix(vMapUv.x,1.-vMapUv.x,mod(band,2.));
        if ((band+cursor)/10.>scan) discard;
      `);
    };
    const points=[],uvs=[0,1,1,1,1,0,0,0];
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const z=-11+(v-.5)*artDepth;points.push(1217+(u-.5)*artWidth,bedY(z)+.82,z);
    }
    const geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(points,3));geom.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));geom.setIndex([0,2,1,0,3,2]);geom.computeVertexNormals();
    face=new T.Mesh(geom,mat);face.name="Product photograph on travelling build plate";face.renderOrder=2;joints.HeatedBed.add(face);
  }
  function bedY(z){return H-(581.2+(z/1.95+73)*(21/135));}
  function trace(progress) {
    const time=progress*3.32,f=clamp((time-.46)/2.56);
    const r=Math.min(rows-1,Math.floor(f*rows)),step=f*rows-r;
    const u=(r%2===0?step:1-step),v=(r+.5)/rows;
    const localZ=-11+(v-.5)*artDepth;
    const start=smooth(clamp(time/.39)),finish=smooth(clamp((time-3.02)/.30));
    return {x:mix(mix(1217,1217+(u-.5)*artWidth,start),1360,finish),
      y:mix(mix(H-352,bedY(localZ)+1.8,start),H-326,finish),
      z:mix((69-localZ)*start,4,finish),fill:f,spool:-f*Math.PI*.95};
  }
  let previousMech="";
  function render(pose={}) {
    const chamber=clamp(pose.camera??(pose.scene==="work"?3:pose.chamber??0),0,3),progress=clamp(pose.progress??0);
    const width=clamp(Math.round((canvas.clientWidth||W)*Math.min(devicePixelRatio||1,1.55)),320,2420);
    if(width!==bufferWidth){renderer.setSize(width,Math.round(width/W*H),false);bufferWidth=width;}
    const key=[width,resourceSerial,chamber,progress].join("/");
    if(key===lastKey)return;lastKey=key;lastProgress=progress;
    const work=chamber>=2.99,c=cameraPose(chamber);
    const yaw=c.yaw*rad,pitch=c.pitch*rad;
    direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    right.set(Math.cos(yaw),0,-Math.sin(yaw));up.crossVectors(direction,right);
    look.fromArray(c.target).addScaledVector(right,-(c.screenX-.5)*W/c.zoom).addScaledVector(up,-(.5-c.screenY)*H/c.zoom);
    camera.position.copy(look).addScaledVector(direction,4500);camera.up.copy(up);camera.lookAt(look);camera.zoom=c.zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const tracing=work&&artwork?trace(progress):{x:1217,y:H-352,z:0,fill:0,spool:0};
    const mechKey=[tracing.x,tracing.y,tracing.z].join("/");
    if(mechKey!==previousMech){mechanical(tracing.x,tracing.y,tracing.z,tracing.spool);previousMech=mechKey;renderer.shadowMap.needsUpdate=true;}
    if(face){face.visible=work&&tracing.fill>0;ink.value=tracing.fill;}
    set.table.visible=work;seam.visible=!work;
    renderer.clear();
    if(chamber>.0001){
      foot.set(1217,180,0).project(camera);set.uniforms.chamber.value=chamber;set.uniforms.zoom.value=c.zoom;
      set.uniforms.anchor.value.set((foot.x+1)/2-.685,(foot.y+1)/2-.205);set.uniforms.turn.value=-Math.sin(yaw);
      renderer.render(set.room,set.screen);renderer.clearDepth();
    }
    renderer.render(scene,camera);
  }
  function hit(x,y) {
    if(!face?.visible||lastProgress<.999)return false;
    ndc.set(x/W*2-1,1-y/H*2);ray.setFromCamera(ndc,camera);
    const found=ray.intersectObject(face,false)[0];return !!found?.uv&&artwork.alphaAt(found.uv.x,1-found.uv.y)>12;
  }
  function pickPoint() {
    if(!face?.visible)return null;
    const p=new T.Vector3();
    for(let j=0;j<18;j++)for(let i=0;i<16;i++){
      const u=.5+(i%2?1:-1)*Math.ceil(i/2)/18,v=.54+(j%2?1:-1)*Math.ceil(j/2)/21;
      if(artwork.alphaAt(u,v)<90)continue;
      const z=-11+(v-.5)*artDepth;p.set(1217+(u-.5)*artWidth,bedY(z)+.82,z);
      face.localToWorld(p).project(camera);return {x:(1+p.x)*W/2,y:(1-p.y)*H/2};
    }return null;
  }
  function dispose(){const materials=new Set(),maps=new Set();
    for(const graph of [scene,set.room])graph.traverse(n=>{n.geometry?.dispose();if(n.material)materials.add(n.material);});
    for(const m of materials){for(const property of Object.values(m))if(property?.isTexture)maps.add(property);m.dispose();}
    for(const m of maps)m.dispose();environment.dispose();renderer.dispose();
  }
  render();return {setArtwork,render,hit,pickPoint,dispose};
}