import {paletteGlow as light} from '../../render/palette-light.js';
import {printFront} from '../nursery/field-optics.js';
import {maker} from '../chair/glass.js';
import {drawPanorama,coverAxis} from '../../render/vertical-parallax.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawConnection,connectionsReady} from '../../render/connection-render.js';
import {field} from '../orchard/render.js';

import {crossContour} from '../nursery/field-optics.js';
import {calls,halo,source,stops,dock,low} from './campaign.js';

const [sky,middle,kit]=['palace','middle','hardware'].map(n=>loadImage('assets/suncrane/'+n+'.png'));
const vision=loadImage('assets/chair/dawn.png');
const stonework=loadImage('assets/suncrane/stone.png');
const blocks=[[5,40,85,28],[104,24,80,55],[208,4,63,89],[291,3,90,90],
 [20,116,57,52],[127,99,33,88],[196,108,88,73],[301,102,72,79],
 [4,218,88,59],[114,193,60,91],[216,199,44,77],[291,193,90,91]];
function block(c,i,x,y){
 const [u,v,w,h]=blocks[i];
 c.drawImage(stonework,u,v,w,h,q(x-w),q(y-h*2),w*2,h*2);
}
function stone(c,x,y,w,h){
 clip(c,x,y,w,h);
 for(let v=y+52;v<y+h;v+=106)
  for(let u=x-((v-y)%212===52?68:0);u<x+w;u+=156)block(c,1,u+80,v+110);
 for(let u=x;u<x+w;u+=166)block(c,0,u+84,y+56);
 c.restore();
}
const ladder=loadImage('assets/platform56/ladder.png');
const parts=[[29,6,70,116],[135,43,115,66],[267,4,110,111],[394,10,107,107],
 [6,176,117,32],[170,133,44,117],[272,129,96,119],[402,134,92,110],
 [37,288,57,56],[159,264,66,112],[275,263,89,110],[416,268,64,102]];
function part(c,i,x,base){
 const [u,v,w,h]=parts[i];
 c.drawImage(kit,u,v,w,h,q(x-w),q(base-h*2),w*2,h*2);
}
// Native axle coordinates are pixel centres. Keep the original shading and
// silhouette of each housing. Only sample moving material within its race.
const rotors={
 runner:{get image(){return station},rect:[0,192,96,96],cx:48,cy:46,radius:37,hub:0},
 hoist:{image:kit,rect:[296,325,47,47],cx:23,cy:26,hub:6,radius:15,strap:6},
 return:{image:stonework,rect:[20,116,57,52],cx:28,cy:25,hub:9,radius:18},
 tread:{image:kit,rect:parts[3],cx:53,cy:53,hub:11,radius:76},
 cartLeft:{image:kit,rect:[150,43,42,66],cx:19,cy:50,hub:5,radius:11},
 cartRight:{image:kit,rect:[192,43,43,66],cx:22,cy:50,hub:5,radius:11}
};
function rotorFrame(r,angle){
 const steps=r===rotors.tread?256:96;
 const k=(Math.round(angle*steps/(2*Math.PI))%steps+steps)%steps;
 if(r.frames?.has(k))return r.frames.get(k);
 const [u,v,w,h]=r.rect;
 if(!r.source){
  const src=document.createElement('canvas');src.width=w;src.height=h;
  const g=src.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(r.image,u,v,w,h,0,0,w,h);
  r.source=new Uint32Array(g.getImageData(0,0,w,h).data.buffer);
  r.frames=new Map();
 }
 const frame=document.createElement('canvas');frame.width=w;frame.height=h;
 const g=frame.getContext('2d'),data=g.createImageData(w,h);
 const pixels=new Uint32Array(data.data.buffer);
 const a=k*2*Math.PI/steps,co=Math.cos(a),si=Math.sin(a);
 pixels.set(r.source);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const dx=x-r.cx,dy=y-r.cy,d=dx*dx+dy*dy;
  // The source hoist also contains chain ends. Installed lines belong to
  // the cable pass and must not leave little prongs beside the bearing.
  if(r.strap&&dy<0&&Math.abs(dx)>r.strap&&d>21*21){pixels[y*w+x]=0;continue}
  if(d<=r.hub*r.hub||d>=r.radius*r.radius)continue;
  if(r.strap&&dy<0&&Math.abs(dx)<=r.strap)continue;
  const sx=Math.round(dx*co+dy*si);
  let sy=Math.round(dy*co-dx*si);
  // Reconstruct the spoke behind the fixed yoke from its opposite half.
  if(r.strap&&sy<0)sy=-sy;
  const i=r.cx+sx,j=r.cy+sy;
  pixels[y*w+x]=i>=0&&i<w&&j>=0&&j<h?r.source[j*w+i]:0;
 }
 g.putImageData(data,0,0);r.frames.set(k,frame);
 return frame;
}
export function drawRotor(c,name,x,y,angle){
 const r=rotors[name],frame=rotorFrame(r,angle);
 c.drawImage(frame,q(x)-r.cx*2,q(y)-r.cy*2,frame.width*2,frame.height*2);
}
function back(c,s,cam,view){
 const cx=cam.x+view.width/2,cy=cam.y+view.height/2;
 const x=q(cx-960+(1536-cx)*.16),y=q(cy-640+(730-cy)*.15);

 function horizon(img){
  drawPanorama(c,cam,view,x,1920,()=>c.drawImage(img,0,coverAxis(y,cam.y,view.height,1280),1920,1280));
 }
 c.fillStyle='#bda1cd';c.fillRect(cam.x,cam.y,view.width,view.height);
 horizon(sky);
 for(const band of [halo]){
  if(cam.y>band.at(-1)[0]||cam.x>band[band.length/2][2]||cam.x+view.width<band[band.length/2][1])continue;
  c.save();c.beginPath();for(const [v,l,r] of band)c.rect(l,v,r-l,2);
  c.clip();
  // Project the world being built beyond these walls. The window
  // keeps the skyline in view even at the limits of vertical travel.
  const [cy,cx,end]=band[band.length/2];
  c.drawImage(vision,q((cx+end)/2-960+(cam.x+view.width/2-(cx+end)/2)*.16),q(cy-762+(cam.y+view.height/2-cy)*.12),1920,1280);
  c.restore();

 }
 const u=q(cx-960+(1536-cx)*.35),v=q(700+(cy-730)*.57);
 for(let i=Math.floor((cam.x-u)/1920);u+1920*i<cam.x+view.width;i++){
  c.save();c.translate(u+i*1920,v);
  if(i%2){c.translate(1920,0);c.scale(-1,1)}
  c.drawImage(middle,0,0,1920,600);c.restore();
 }
 for(const band of [halo])field(c,s.time,band);
}
function clip(c,x,y,w,h){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
}
function pier(c,x,y,end){
 clip(c,x-44,y,88,end-y);
 for(let v=end;v>y;v-=230)part(c,5,x,v);
 c.restore();
}
function beam(c,x,end,y){
 clip(c,x,y,end-x,64);
 for(let u=x;u<end;u+=232)part(c,4,u+116,y+64);
 c.restore();
}
function sheave(c,x,y,angle){
 drawRotor(c,'hoist',x,y,angle);
}
// Mark the traction line at a fixed pitch. The marks follow actual cable
// travel both on the horizontal run and around each turning block.
function line(c,x,y,end,distance,vertical=false){
 c.save();c.translate(x,y);
 if(vertical)c.rotate(Math.PI/2);
 clip(c,0,-8,end,16);
 c.fillStyle='#2d1935';c.fillRect(0,-6,end,12);
 c.fillStyle='#ad6642';c.fillRect(0,-2,end,4);
 for(let u=q(distance%34)-34;u<end;u+=34)
  c.drawImage(stonework,16,41,8,5,u,-4,16,10);
 c.restore();c.restore();
}
// The city and scaffolds pan. The theatre boxes are built into the station.
const station=loadImage('assets/suncrane/station.png');
const size=[96,96,96,44,72,72,96,46,48],soles=[86,86,88,37,65,65,89,41,42];
let galleryArt;
function recessedBoxes(){
 if(!galleryArt){
  galleryArt=document.createElement('canvas');galleryArt.width=192;galleryArt.height=96;
  const g=galleryArt.getContext('2d');
  g.imageSmoothingEnabled=false;g.drawImage(station,0,0,192,96,0,0,192,96);g.globalCompositeOperation='source-atop';
  g.fillStyle='#221a3b75';g.fillRect(0,0,192,96);
 }
 return galleryArt;
}
function prop(c,id,x,y,flip=false){
 const n=size[id];
 c.save();c.translate(q(x),q(y));if(flip)c.scale(-1,1);
 c.drawImage(id<2?recessedBoxes():station,id%3*96,Math.floor(id/3)*96,n,n,-n,-soles[id]*2,n*2,n*2);
 c.restore();
}
function galleries(c,s){
 // Empty audience boxes recede into shadow behind the service gallery.
 c.save();
 for(const [x,y,count] of [[-22,1092,3],[-22,840,3],[1602,1300,2],[1602,1070,2],[2716,966,2],[2716,740,2]]){
  // Carry the upper arch down behind the audience boxes to the gallery deck.
  if(x===1602&&y===1070)for(const p of [1740,1884])pier(c,p,924,y);
  const right=x+count*156;
  stone(c,x,y,right-x,36);
  for(let i=0;i<count;i++)prop(c,(i+y/2)%3===1?0:1,x+78+156*i,y);
  if(y<1300)for(const p of [x+14,right-14])pier(c,p,y,1300);

 }
 c.restore();
 for(const x of [74,438,762,1808,2784])prop(c,3,x,1300);
 prop(c,2,724,1300);
 prop(c,2,1812,896);stone(c,1710,896,204,34);
 prop(c,3,215,840);
 prop(c,2,2910,1300);
 // Dust catches the window light. Leave the working path unobstructed.
 for(let i=0;i<150;i++){
  const x=(i*379+12*Math.sin(s.time*.42+i))%3072;
  const y=110+((i*163+s.time*(5+i%6))%1180);
  c.fillStyle=i%3?'#ffde9477':'#fff3cfbb';c.fillRect(q(x),q(y),2,2);
 }
}
function consoleBird(c,x,y,age){
 const active=age>=0&&age<.38;
 prop(c,4,x,y);
 // The plinth and pipes are fixed. Register the replacement pose at key height.
 if(active){
  clip(c,x-46,y-124,92,84);
  prop(c,5,x,y);c.restore();
  light(c,x+38,y-48,56,'#ffd776');
 }
 // Silt lies on either side of a single ivory strike point.
 for(let i=0;i<27;i++){
  const dx=-46+(i*38)%94;
  if(Math.abs(dx-38)<7)continue;
  c.fillStyle=i%2?'#827266':'#ad9c88';c.fillRect(x+dx,y-48-i%3*2,4,2);
 }
 c.fillStyle=active?'#fff9bf':'#fff1c4';c.fillRect(x+34,y-46+(active?4:0),8,6);
}
function chorus(c,s){
 const m=s.machine,t=s.time,age=t-m.noteAt;
 drawConnection(c,[[2258,1050],[2258,966],[2510,966],[2510,1050]],'pipe');
 drawConnection(c,[[2384,966],[2384,1050]],'pipe');
 drawConnection(c,[[2510,966],[2910,966],[2910,1220]],'cable',{time:t});
 stone(c,2192,1118,384,32);
 for(const x of [2222,2546])pier(c,x,1150,1300);
 light(c,2910,1200,128,'#ff934944');
 for(const [delay,x] of calls){
  const trying=m.noteAt==null&&x===2258;
  consoleBird(c,x,x===2910?1300:1118,trying?(t+1)%4.3:age-delay);
 }
 if(age>=1.65&&age<3.84){
  const f=(age-1.65)/2.19;
  const x=2510+Math.min(400,654*f),y=966+Math.max(0,654*f-400);
  light(c,x,y,30,'#f6a44e');
  c.fillStyle='#ffe78c';c.fillRect(q(x)-4,q(y)-4,8,8);
 }
}
function wheel(c,s){
 const m=s.machine;
 // The wood tread runs counter to the return gear below. Fixed casing outside.
 drawRotor(c,'runner',826,342,(m.y-low)/58);
 for(const side of [-1,1]){
  const x=826+side*74;
  c.drawImage(kit,6,176,12,19,x-12,362,24,38);
  c.fillStyle=m.runner?'#ffe578':'#543450';
  c.fillRect(x-4,m.runner?384:370,8,8);
 }
}


function architecture(c,s){
 const m=s.machine;
 for(const x of [108,396])pier(c,x,882,1300);
 pier(c,546,452,1300);pier(c,656,800,1300);
 pier(c,982,154,1300);pier(c,2570,154,1300);
 part(c,9,982,918);part(c,9,154,1128);
 part(c,9,2570,940);
 stone(c,0,1300,3072,166);
 stone(c,54,840,396,54);stone(c,530,760,158,48);
 stone(c,494,400,230,60);stone(c,928,400,90,60);
 beam(c,938,2614,124);
 const feed=low-m.y;
 line(c,826,514,156,feed);
 line(c,982,152,362,-feed,true);
 line(c,982,148,q(m.x)-982,feed);
 // The lower loop pulls right under the cart and returns left at the
 // truss. The upper capstans take that return on their undersides, so
 // the two travelling clamps move in the same direction.
 const travel=q(m.x-1060);
 line(c,982,182,1588,-travel);
 line(c,982,1254,1588,travel);
 line(c,932,232,972,travel,true);
 line(c,2620,232,972,-travel,true);
 line(c,982,82,1588,travel);
 for(const x of [982,2570])for(const y of [132,232,1204]){
  drawRotor(c,'return',x,y,(y===132?1:-1)*travel/50);
 }
 drawConnection(c,[[982,1300],[2570,1300]],'rail');
 // The upper buttress hangs from the truss. The lower one spans a clear cart tunnel.
 const [a,b]=stops;
 // The loading rack spans the organ. The short gap above it is the path
 // taken by the basket when the runner takes up slack.
 beam(c,960,1512,690);
 beam(c,960,1512,758);
 for(const x of [1024,1420])drawConnection(c,[[x,176],[x,696]],'cable');
 prop(c,8,1236,1230);
 stone(c,1188,1228,94,72);

 stone(c,a.left,a.top,a.right-a.left,a.bottom-a.top);
 // Bolt the hanging masonry into the truss through the gap between caps.
 for(const u of [1522,1598])drawConnection(c,[[u,146],[u,224]],'rail');
 block(c,2,1560,830);
 block(c,9,1560,642);part(c,9,1560,436);
 stone(c,b.left,b.top,b.right-b.left,1124-b.top);
 block(c,3,2106,1300);
 block(c,9,2106,996);
 block(c,0,2106,1124);


 for(const l of s.level.ladders)for(let y=l.top;y<l.bottom;y+=26){
  const h=Math.min(26,l.bottom-y);c.drawImage(ladder,0,0,24,h/2,l.x-24,y,48,h);
 }
 // The weight travels on a reduction sheave. Every length paid out by
 // the cart shortens one of the two legs of its return line.
 const weight=q(1190-(m.x-1060)/2);
 for(const dx of [-34,34])drawConnection(c,[[982+dx,204],[982+dx,weight-40]],'cable');
 sheave(c,982,weight-90,(1060-m.x)/68);
 c.drawImage(stonework,4,218,88,43,894,weight-86,176,86);
 sheave(c,982,514,feed/46);
 drawRotor(c,'tread',826,514,(low-m.y)/106);
 wheel(c,s);
 // The belt gives the roller a continuous contact across the whole tread.
 drawConnection(c,[[718,410],[934,410]],'rail');
 clip(c,724,400,204,20);
 for(let u=702+(low-q(m.y))%20;u<928;u+=20)
  c.drawImage(stonework,16,40,10,10,u,400,20,20);
 c.restore();
}
function printEdge(age){return q(816+112*Math.max(0,Math.min(1,(age-.35)/.68)))}
function repair(c,m,t){
 const age=t-m.shatter;
 // Fragments of the actual bird fall back to the paving.
 for(let i=0;i<16;i++){
  const dx=i%4,dy=i>>2,f=Math.min(.6,age);
  const x=source-56+dx*28+(dx-1.5)*98*f;
  const y=Math.min(1272,1182+28*dy-(90+70*Math.sin(i*8))*f+610*f*f);
  const h=Math.max(0,Math.min(14,Math.ceil((.83-age)*46-i*.32)));
  if(h)c.drawImage(kit,37+14*dx,288+14*dy,14,h,q(x),q(y+28-2*h),28,2*h);
 }
 const edge=printEdge(age);
 if(edge>816){
  clip(c,source-60,816,120,edge-816);part(c,8,source,928);c.restore();
  printFront(c,source,edge,84,t);
  c.fillStyle='#e55330';c.fillRect(source-4,750,8,76);
  light(c,source,edge,48,'#70ffff64');
 }
}
function tether(c,m,t){
 const age=t-m.shatter,active=age<1.56;
 const travel=active?Math.max(0,Math.min(1,age/.35,(1.56-age)/.53)):0;
 const f=travel*travel*(3-2*travel);
 const x=source+140-68*f,edge=active?printEdge(age):816;
 const orbY=706+f*(edge-742)+(1-f)*10*Math.sin(t*2);
 if(active&&age>.35&&age<1.03){
  for(let i=0;i<5;i++){
   const u=(t*4+i/5)%1;
   c.fillStyle=i%3?'#aaffffa0':'#ffea8190';
   c.fillRect(q(x-38*u),q(edge+Math.sin(i*17)*5*u),2,2);
  }
 }
 maker(c,x,orbY,12,t,active);
 if(m.spirit==='return'){
  drawConnection(c,[[source,180],[source,688]],'cable');
  c.drawImage(stonework,127,99,33,38,source-32,674,66,76);
  repair(c,m,t);return;
 }
 if(m.spirit==='caught'||m.spirit==='docking'){
  drawConnection(c,[[source,180],[source,688]],'cable');
  c.drawImage(stonework,127,99,33,38,source-32,674,66,76);return;
 }
 const y=q(m.birdY);
 drawConnection(c,[[source,180],[source,688]],'cable');
 if(m.spirit==='bound'){
  block(c,5,source,850);
 }else{
  c.drawImage(stonework,127,99,33,38,source-32,674,66,76);
  const end=q(750+Math.max(0,1-(m.birdY-872)/170)*76);
  c.fillStyle='#9a3033';c.fillRect(source-4,750,8,end-750);
 }
 light(c,source,y,104+10*Math.sin(5*t),'#00eeff');
 part(c,8,source,y+56);
}
function load(c,m,t){
 const x=q(m.x),y=q(m.y);
 for(const dx of [-60,60])line(c,x+dx,176,y-186,y-low,true);
 // Clamp the return belt to the trolley with the gold-edged bracket.
 c.drawImage(kit,6,176,40,25,x-40,76,80,50);
 // Top plate and chain idler, registered on the rolling rail.
 c.drawImage(kit,275,263,89,44,x-88,108,178,88);
 sheave(c,x,158,(low-y)/46);
 // A swinging cap clears the mouth. Split the lift lines around the incoming spark.
 c.save();c.translate(x-66,y-26);c.rotate(-1.42*m.lid);
 c.drawImage(kit,29,6,70,46,-4,-90,140,92);c.restore();
 // Register the push grips at the centre of the forward shield.
 drawRotor(c,'cartLeft',x-46,1268,x/30);
 drawRotor(c,'cartRight',x+44,1268,x/30);
 c.drawImage(kit,135,61,15,12,x-114,1244,30,24);
 c.drawImage(kit,235,61,15,12,x+84,1244,30,24);

 if(m.spirit==='caught'||m.spirit==='docking'&&m.transfer<1){
  const f=m.transfer;
  const u=q(x+(m.offset||0)*(1-f)+(2482-dock)*f),v=q(y+18-20*f-142*Math.sin(Math.PI*f));
  light(c,u,v,106,'#00efff');
  crossContour(c,u,v,116,116,g=>part(g,8,u,v+56),g=>{
   // Concentric arcs contract along the direction of the returning current.
   for(let i=0;i<4;i++){
    const a=t*6+i*1.57;
    g.fillStyle=i%2?'#9effff':'#329eff';
    for(let j=0;j<14;j++){
     const r=26+j*1.6;
     g.fillRect(q(u+r*Math.cos(a+j*.08)),q(v+r*Math.sin(a+j*.08)),6,6);
    }
   }
   g.fillStyle='#dfffff';g.beginPath();g.arc(u,v,18,0,7);g.fill();
  },halo,'#aaffff');
 }
 c.drawImage(kit,29,52,70,70,x-70,y-24,140,140);
 // A small line of sun sparks marks actual contact with the cage stops.
 if(m.blocked&&m.spirit!=='docking'){
  const [sx,sy]=m.contact;
  for(let i=0;i<8;i++){
   const f=(t*2+i*.13)%1;
   c.fillStyle=i%2?'#ffdc65':'#ff7134';
   c.fillRect(q(sx+f*22),q(sy+82*(f*f-.55)),4,6);
  }
 }
}
function eagle(c,m,t){
 const lift=q(m.gate*206),y=570-lift;
 // A rigid yoke transmits the bird's rise directly to the portcullis.
 beam(c,2412,2730,y);
 drawConnection(c,[[2690,y+40],[2690,1090-lift]],'cable');
 block(c,10,2642,y+132);
 part(c,2,2522,y+8);
 if(m.lift>0){
  // A near wing covers the hinge, while the far wing stays extended.
  c.save();c.translate(2524,y-106);
  c.rotate(.32+.48*Math.sin(m.lift*5*Math.PI));
  block(c,7,52,24);c.restore();
 }
 const cx=2482,cy=y-84;
 light(c,cx,cy,56+8*Math.sin(t*4),m.transfer===1?'#98fffb':'#008cce99');
 if(m.transfer===1){
  c.fillStyle='#c6ffff';c.beginPath();c.arc(cx,cy,18,0,7);c.fill();
 }
 for(const post of [2614,2766])drawConnection(c,[[post,846],[post,1140]],'rail');
 beam(c,2570,2800,834);
 part(c,7,2690,1300-lift);
 block(c,11,2690,1300);
}
export function drawSun(c,s,cam,view){
 if(![station,vision,sky,middle,kit,ladder,stonework].every(imageReady)||!connectionsReady())return {ready:false};
 c.save();c.imageSmoothingEnabled=false;
 back(c,s,cam,view);
 galleries(c,s);
 chorus(c,s);
 maker(c,396,508+Math.sin(s.time)*18,10,s.time,true);
 maker(c,1930,708+12*Math.sin(s.time*1.6),8,s.time);
 maker(c,2560,412+26*Math.cos(s.time),11,s.time,true);
 architecture(c,s);
 tether(c,s.machine,s.time);
 load(c,s.machine,s.time);
 eagle(c,s.machine,s.time);
 c.restore();
 return {ready:true,forms:s.heroes.map(h=>h.form)};
}
