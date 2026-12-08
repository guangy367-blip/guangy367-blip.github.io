// All moving surfaces are cut from the supplied 1774 × 887 instrument portrait.
const WIDTH = 1774, HEIGHT = 887;
const TIP_X = 1217, TIP_Y = 352.5;

const HEAD = [
  [1195,269],[1195.5,256],[1197,254.8],[1207,255.2],[1208.5,253.8],
  [1225.5,254],[1227,255.4],[1227,269.3],[1238.2,269.5],[1239.3,272.3],
  [1240,277.6],[1245.8,283.7],[1248.4,284.1],[1250.3,286],[1250.4,291.4],
  [1261.8,291.6],[1263.5,293.5],[1263.5,323.8],[1249.5,323.8],
  [1249.3,334.9],[1233.1,335.1],[1225.8,335.5],[1225.6,340.8],
  [1222.4,342.8],[1218.7,350.8],[1217,352.5],[1215.1,350.2],
  [1211,342.7],[1206,341.8],[1205.6,335.6],[1182.5,335.4],
  [1182.5,325.4],[1170.2,325.4],[1170.1,292.9],[1171.8,291.6],
  [1180.4,291.6],[1181.5,287.4],[1184.2,286.5],[1184.3,274.6],
  [1186.2,273.2],[1194.3,273.2]
];
const LEFT_SLIDE = [
  [959.9,297.2],[965.4,297.2],[965.9,291.2],[970.1,291.1],[970.1,289.9],
  [982.5,289.9],[983.4,291.1],[983.4,299.4],[1006.4,299.4],[1007.2,290],
  [1017.7,290],[1017.8,284.1],[1020.1,282.6],[1047.4,282.7],
  [1050,284.4],[1050,298],[1029.6,299.8],[1029.6,319.3],[1049.8,319.3],
  [1049.8,330.7],[1027.2,330.7],[1027.2,335.8],[1015.7,335.8],
  [1015.7,329.9],[1007.2,329.8],[1007,320.5],[983.4,320.6],
  [983.4,329.1],[970,329.1],[970,324],[959.9,324]
];
const RIGHT_SLIDE = [
  [1369.4,294.6],[1372.7,292.9],[1373.2,284],[1375.1,282.6],
  [1400.9,282.8],[1402,284.6],[1402,289.6],[1415.2,289.8],
  [1415.2,299.5],[1444.1,299.4],[1444.4,290],[1458.8,290],
  [1459.5,291.2],[1459.5,297.4],[1465.7,297.8],[1466.6,300],
  [1466.6,320.9],[1464.5,323],[1459.6,324.2],[1459.4,328.5],
  [1455,331.4],[1444.1,331.4],[1444.1,320.8],[1415.2,320.8],
  [1415.2,329.7],[1405.8,329.7],[1405.8,334.9],[1390.1,334.9],
  [1390.1,330.3],[1373,330.2],[1373.1,320],[1399.4,319.1],
  [1399.4,297.5],[1369.4,297.5]
];

// Boundaries of the black braided sleeve where it emerges from behind the real guide rail.
const BRAID = [
  [1047.5,290,296.8],[1051,290.8,297],[1056,291,297],[1061,291.7,297],
  [1066,292,297],[1071,292,297],[1076,292.5,297],[1081,292.7,297],
  [1086,292.5,297],[1091,291.6,297],[1096,289.8,297],[1101,287.8,297],
  [1106,285.1,296.6],[1111,282.3,294.4],[1116,278.5,292.2],
  [1121,275.2,289.2],[1126,270.5,285.5],[1131,265.3,281.6],
  [1136,259.5,277.1],[1141,254.6,271.6],[1146,250.4,266.5],
  [1151,246.6,261.4],[1156,243.6,256.8],[1161,241,253.6],
  [1166,238.8,251.2],[1171,237.6,249.3],[1176,237.4,248],
  [1181,237.6,248.5],[1186,238.7,250.3],[1191,241.3,252.6],
  [1196,244.5,257.2],[1201,248.2,259.2],[1206,254.6,260]
];
const FEED = [
  [1057.6,175],[1063,169.3],[1073,161.2],[1083,153.7],[1093,148.4],
  [1103,144],[1113,141.3],[1123,139.8],[1133,139.5],[1143,141.1],
  [1153,144.2],[1163,148.8],[1173,155.4],[1183,164.1],[1193,176.7],
  [1199.8,185.9],[1205.4,196.4],[1209.5,208.3],[1213.3,219.4],
  [1215.5,231.2],[1217.3,243.3],[1218.1,256]
];

function surface(width,height) {
  const c=document.createElement("canvas");
  c.width=width; c.height=height;
  return c;
}
function polygon(points) {
  const path=new Path2D();
  points.forEach(([x,y],i)=>i ? path.lineTo(x,y) : path.moveTo(x,y));
  path.closePath();
  return path;
}

function snapshot(image,bounds,clip) {
  const [x,y,w,h]=bounds, c=surface(w,h), ctx=c.getContext("2d");
  ctx.translate(-x,-y);
  ctx.clip(clip);
  // The compact source is 1064 px wide and has the same logical registration.
  ctx.drawImage(image,0,0,WIDTH,HEIGHT);
  return {c,x,y};
}

// Bake a narrow, oriented atlas from the actual masked cord. Each slice keeps its
// diameter and original texture as its two endpoints move along the flexible span.
function ribbon(image,points,bounds,outline,halfWidth) {
  const stamp=snapshot(image,bounds,outline);
  const segments=[];
  const lengths=[0];
  let slot=0;
  for (let i=0;i<points.length-1;i++) {
    const [x,y]=points[i], dx=points[i+1][0]-x, dy=points[i+1][1]-y;
    const len=Math.hypot(dx,dy), pad=1.2, w=Math.ceil(len+pad*2);
    segments.push({x,y,dx,dy,len,pad,w,slot});
    lengths.push(lengths[i]+len);
    slot+=w+2;
  }
  const atlas=surface(slot,2*halfWidth), a=atlas.getContext("2d");
  for (const seg of segments) {
    const {x,y,dx,dy,len,pad,w,slot}=seg;
    const cos=dx/len,sin=dy/len;
    a.save();a.beginPath();a.rect(slot,0,w,2*halfWidth);a.clip();
    a.setTransform(cos,-sin,sin,cos,slot+pad-x*cos-y*sin,halfWidth+x*sin-y*cos);
    a.drawImage(stamp.c,stamp.x,stamp.y);a.restore();
  }
  const total=lengths[lengths.length-1];
  const weights=lengths.map(v=>v/total);
  const locations=points.map(()=>[0,0]);
  return function draw(ctx,dx,dy,feed) {
    for (let i=0;i<points.length;i++) {
      const t=weights[i],w=t*t*(3-2*t);
      const slack=feed ? 0 : Math.max(0,-dx-16)*Math.sin(Math.PI*t)*(.28+.44*Math.sin(2*Math.PI*t));
      locations[i][0]=points[i][0]+dx*w+slack;
      locations[i][1]=points[i][1]+(feed ? dy*t*t : dy)
          -Math.sin(Math.PI*t)*(feed ? Math.max(0,dy)*.10 : Math.max(0,-dx)*.26);
    }
    for (let i=0;i<segments.length;i++) {
      const seg=segments[i],[x,y]=locations[i],[x2,y2]=locations[i+1];
      const vx=x2-x,vy=y2-y,len=Math.hypot(vx,vy);
      if (len<.05) continue;
      ctx.save();
      ctx.transform(vx/len,vy/len,-vy/len,vx/len,x,y);
      ctx.drawImage(atlas,seg.slot+.4,0,seg.len+1.6,2*halfWidth,
          -.8,-halfWidth,len+1.6,2*halfWidth);
      ctx.restore();
    }
  };
}

function cutParts(image) {
  const head=snapshot(image,[1168,251,99,104],polygon(HEAD));
  const left=snapshot(image,[957,281,96,57],polygon(LEFT_SLIDE));
  const right=snapshot(image,[1367,281,102,56],polygon(RIGHT_SLIDE));
  const rail=surface(372,25), r=rail.getContext("2d");
  const sx=(image.naturalWidth||image.width)/WIDTH,sy=(image.naturalHeight||image.height)/HEIGHT;
  function railStrip(start,width,out,finalWidth) {
    r.drawImage(image,start*sx,296.2*sy,width*sx,24.8*sy,out,0,finalWidth,24.8);
  }
  // The original nozzle hides the centre. Continue the same pair of real metal rails behind it.
  railStrip(1028.5,140.5,0,140.5);
  railStrip(1097,69,140.5,96);
  railStrip(1265,135.5,236.5,135.5);

  const blackPath=polygon([...BRAID.map(([x,top])=>[x,top]),
     ...BRAID.slice().reverse().map(([x,,bottom])=>[x,bottom])]);
  const black=ribbon(image,BRAID.map(([x,top,bottom])=>[x,(top+bottom)/2]),
      [1045,234,165,66],blackPath,10);
  const feedOutline=new Path2D();
  // A sample at the silhouette's measured normal keeps the thin filament bright at 1x.
  const plus=[],minus=[];
  FEED.forEach(([x,y],i)=>{
    const p=FEED[Math.max(0,i-1)],q=FEED[Math.min(FEED.length-1,i+1)];
    const dx=q[0]-p[0],dy=q[1]-p[1],h=2.1/Math.hypot(dx,dy);
    plus.push([x-dy*h,y+dx*h]);minus.push([x+dy*h,y-dx*h]);
  });
  feedOutline.addPath(polygon([...plus,...minus.reverse()]));
  const white=ribbon(image,FEED,[1054,135,168,124],feedOutline,4);
  return {head,left,right,rail,black,white};
}

export function createCarriage(canvas,sourceImage) {
  const ctx=canvas.getContext("2d");
  let parts;
  return function frame(x,y) {
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (Number.isFinite(x)&&Number.isFinite(y)&&(sourceImage.naturalWidth||sourceImage.width)) {
      parts ||= cutParts(sourceImage);
      const dx=Math.min(1365,Math.max(1070,x))-TIP_X;
      const dy=Math.min(598,Math.max(312,y))-TIP_Y;
      ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
      parts.white(ctx,dx,dy,true);
      parts.black(ctx,dx,dy,false);
      ctx.drawImage(parts.rail,1028.5,296.2+dy);
      for (const part of [parts.left,parts.right]) ctx.drawImage(part.c,part.x,part.y+dy);
      ctx.drawImage(parts.head.c,parts.head.x+dx,parts.head.y+dy);
    }
    ctx.restore();
  };
}
