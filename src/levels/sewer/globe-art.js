import {fabrication} from './globe.js';
import {loadImage} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {orbitRaster} from '../orbit/raster.js';
const body=loadImage('assets/alehall135/globe-native.png');
// Distinct image keys retain each component's bounded native rotation cache.
const parts=Array.from({length:8},()=>{const image=loadImage('assets/sewer136/leg-parts-native.png');return image;});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const point=(x,y)=>({x,y});
function knee(hip,ankle,bend){
 const dx=ankle.x-hip.x,dy=ankle.y-hip.y,d=clamp(Math.hypot(dx,dy),2.001,33.999),a=(16*16-18*18+d*d)/(2*d),h=Math.sqrt(Math.max(0,16*16-a*a)),length=Math.hypot(dx,dy)||1;
 return point(hip.x+dx/length*a-dy/length*h*bend,hip.y+dy/length*a+dx/length*h*bend);
}
// Foot placements depend on travelled distance, not a time loop. During each
// stance the world target is constant; opposite tripods alternate every12units.
export function sewerGlobeRig(g){
 const extension=clamp(g.legs||0,0,1),distance=g.distance||0,origin=g.x-distance;
 return Array.from({length:6},(_,id)=>{
  const near=id<3,column=id%3,offset=id%2?12:0,travel=distance+offset,cycle=Math.floor(travel/24),phase=((travel%24)+24)%24,stance=phase<12;
  const base=[-20,0,20][column]+(near?0:2),target=origin+cycle*24+base-offset+6;
  const swing=stance?0:(phase-12)/12;
  const hip=point(g.x+[-12,0,12][column],g.y+(near?10:6));
  const foot=point(mix(hip.x,target+(stance?0:24*(swing*swing*(3-2*swing))),extension),mix(g.y+24,(g.phase==='run'?760:g.y+44)-Math.sin(Math.PI*swing)*10,extension));
  const ankle=point(foot.x,foot.y-8);
  return {id,near,stance,hip,knee:knee(hip,ankle,column===0?1:column===2?-1:near?-1:1),ankle,foot};
 });
}
const angle=(a,b)=>Math.round(Math.atan2(b.y-a.y,b.x-a.x)*36/Math.PI)*Math.PI/36;
function component(c,index,x,y,radians=0){
 const image=parts[index];if(!image.complete||!image.naturalWidth)return;
 const column=index%4,row=Math.floor(index/4),pivot=[[4,7],[4,7],[5,7],[8,8]][column];
 const raster=orbitRaster(image,radians,{brightness:index>=4?.70:1,size:32,pivotX:pivot[0],pivotY:pivot[1],crop:[column*16,row*16,16,16]});
 if(raster)c.drawImage(raster,q(x-32),q(y-32),64,64);
}
function drawLeg(c,leg){const row=leg.near?0:4;component(c,row,leg.hip.x,leg.hip.y,angle(leg.hip,leg.knee));component(c,row+1,leg.knee.x,leg.knee.y,angle(leg.knee,leg.ankle));component(c,row+3,leg.knee.x,leg.knee.y);component(c,row+2,leg.ankle.x,leg.ankle.y);}
// Fold the two small brass manipulators into opposite sides of the casing.
// The final wrist segment spans 16 world units, with two hinged links behind it.
function maker(c,g,p,item){
 const {x,bottom,height,reach,progress,n}=p;
 const seam=bottom-height*progress;
 // Refract a small band behind the forming edge, before painting the tool.
 // Read directly from the native scene raster without a CPU pixel readback.
 if(progress>0&&progress<1){
  const m=c.getTransform();
  for(let row=-4;row<=4;row++){
   const dx=q(x)-26,dy=q(seam)+row*2;
   const shift=Math.round(2*Math.sin(31*g.phaseTime+row*.65)*(1-row*row/20));
   if(shift)c.drawImage(c.canvas,Math.round(dx*m.a+m.e)+shift,Math.round(dy*m.d+m.f),26,1,dx,dy,52,2);
  }
 }
 if(progress>0){
  c.save();c.beginPath();c.rect(q(x)-32,q(seam),64,56);c.clip();
  item(c,n,x,bottom);c.restore();
 }
 if(reach<=0)return;
 for(const side of [-1,1]){
  const root=point(g.x-12,g.y+side*10);
  const tip=point(mix(g.x-14,g.x-44,reach),mix(root.y,side<0?Math.max(676,seam+2):706,reach));
  const wrist=point(tip.x+16,tip.y);
  const elbow=knee(root,wrist,side);
  component(c,0,root.x,root.y,angle(root,elbow));
  component(c,1,elbow.x,elbow.y,angle(elbow,wrist));
  component(c,0,wrist.x,wrist.y,Math.PI);
  for(const joint of [root,elbow,wrist])component(c,3,joint.x,joint.y);
 }
 if(progress>0&&progress<1){
  const y=q(seam);
  c.fillStyle='#ffdd89';c.fillRect(q(x)-12,y,26,2);
  for(let i=0;i<8;i++){
   const f=(g.phaseTime*5+i*.37)%1;
   c.fillStyle=i%2?'#fff5cd':'#fa9133';
   c.fillRect(q(x+(i%2?1:-1)*(9+f*18)),q(y-22*f+24*f*f+i%3*3),2,2);
  }
 }
}
export function drawSewerGlobe(c,s,item){
 const g=s.machine.globe;if(!g||g.phase==='gone')return null;
 c.save();c.imageSmoothingEnabled=false;
 const legs=sewerGlobeRig(g);if(g.legs>.01)for(const leg of legs.filter(a=>!a.near))drawLeg(c,leg);
 // Keep the accepted20px glass sphere, tiny internal creation arms and lower
 // bronze rim. Its center is stable through ball/creature poses.
 const frame=g.phase==='run'?Math.floor(s.time*6)%4:Math.floor(s.time*3)%4;
 if(body.complete&&body.naturalWidth){
  const crop=[frame%2*48+14,Math.floor(frame/2)*48+12,20,22];
  if(g.legs>.01||!g.rotation)c.drawImage(body,...crop,q(g.x-20),q(g.y-20),40,44);
  else {const raster=orbitRaster(body,Math.round(g.rotation*36/Math.PI)*Math.PI/36,{size:48,pivotX:10,pivotY:10,crop});if(raster)c.drawImage(raster,q(g.x-48),q(g.y-48),96,96);}
 }
 if(g.legs>.01){
  // Folded legs emerge from beneath the bronze chassis rather than popping
  // complete knees over the glass while deployment begins.
  c.save();c.beginPath();c.rect(g.x-80,q(g.y+20-8*g.legs),160,120);c.clip();
  for(const leg of legs.filter(a=>a.near))drawLeg(c,leg);c.restore();
 }
 const pose=fabrication(g);
 if(pose&&item)maker(c,g,pose,item);
 c.restore();return sewerGlobeArtState(s);
}

export function sewerGlobeArtState(s){const g=s.machine.globe;if(!g||g.phase==='gone')return null;const legs=sewerGlobeRig(g);return {phase:g.phase,work:fabrication(g),ready:body.complete&&body.naturalWidth>0&&parts.every(a=>a.complete&&a.naturalWidth>0),nativePixel:2,bodyDiameter:40,legCount:g.legs>.01?6:0,legs:legs.map(a=>({...a,visible:g.legs>.01}))};}
