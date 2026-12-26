import {drawWorldSprite} from '../../render/sprite-light.js';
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
function localRig(g){
 const extension=clamp(g.legs||0,0,1),distance=g.distance||0,origin=g.x-distance;
 return Array.from({length:6},(_,id)=>{
  const near=id<3,column=id%3,offset=id%2?12:0,travel=distance+offset,cycle=Math.floor(travel/24),phase=((travel%24)+24)%24,stance=phase<12;
  const base=[-20,0,20][column]+(near?0:2),target=origin+cycle*24+base-offset+6;
  const swing=stance?0:(phase-12)/12;
  const hip=point(g.x+[-12,0,12][column],g.y+(near?10:6));
  const planted=g.phase==='settle'||g.phase==='landing'||g.phase==='crouch';
  const grip=g.phase==='crouch'?clamp(g.phaseTime/.08,0,1):
   g.phase==='escape'?clamp(1-(g.x-450)/9,0,1):
   g.phase==='run'?clamp(1-(g.phaseTime??1)/.08,0,1):1;
  const tuck=g.phase==='vault'||g.phase==='detach'?12*Math.sin(Math.PI*g.flip)**2:
   g.phase==='hop'?clamp((716-g.y)/4,0,10):0;
  const stepX=target+24*swing*swing*(3-2*swing);
  const stepY=(g.phase==='run'?760:g.y+44)-Math.sin(Math.PI*swing)*10;
  const foot=point(mix(hip.x,mix(stepX,g.x+base,grip),extension),planted?mix(stepY,760,grip):mix(g.y+24,mix(stepY,g.y+44-tuck,grip),extension));
  const ankle=point(foot.x,foot.y-8);
  return {id,near,stance:grip===1||grip===0&&stance,hip,knee:knee(hip,ankle,column===0?1:column===2?-1:near?-1:1),ankle,foot};
 });
}
// Screen evidence and rendering use the same rigid rotation around the shell.
export function sewerGlobeRig(g){
 const legs=localRig(g);
 if(!g.flip)return legs;
 const a=Math.PI*g.flip,cos=Math.cos(a),sin=Math.sin(a);
 for(const leg of legs)for(const key of ['hip','knee','ankle','foot']){
  const {x,y}=leg[key],u=x-g.x,v=y-g.y;
  leg[key]=point(g.x+u*cos-v*sin,g.y+u*sin+v*cos);
 }
 return legs;
}
const angle=(a,b)=>Math.round(Math.atan2(b.y-a.y,b.x-a.x)*36/Math.PI)*Math.PI/36;
function component(c,index,x,y,radians=0){
 const image=parts[index];if(!image.complete||!image.naturalWidth)return;
 const column=index%4,row=Math.floor(index/4),pivot=[[4,7],[4,7],[5,7],[8,8]][column];
 const raster=orbitRaster(image,radians,{brightness:index>=4?.70:1,size:32,pivotX:pivot[0],pivotY:pivot[1],crop:[column*16,row*16,16,16]});
 if(raster)drawWorldSprite(c,raster,q(x-32),q(y-32),64,64);
}
function drawLeg(c,leg){const row=leg.near?0:4;component(c,row,leg.hip.x,leg.hip.y,angle(leg.hip,leg.knee));component(c,row+1,leg.knee.x,leg.knee.y,angle(leg.knee,leg.ankle));component(c,row+3,leg.knee.x,leg.knee.y);component(c,row+2,leg.ankle.x,leg.ankle.y);}
// Native miniatures occupy at most 10×11 pixels of the 20px glass.
const inlays=[
 ['..ooo..','..g.g..','.ygggo.','..ogo..','.ggggg.','.owwbo.','.oywbo.','.ogabo.','.ogabo.','ygggggo','.ooooo.'],
 ['yg....gg..','.go..gooo.','..gogggygo','...ggagbog','...ggaabog','...ggaaboo','...gggggo.','...oooooo.'],
 ['..gggg..','.gywwbg.','gywwbbbg','gwwbbdbg','gwbbdddg','gbbddddg','.gbdddg.','..gggg..']
];
const colors={o:'#411f14',g:'#c98235',y:'#ffda73',a:'#ff9d28',b:'#6b9ea5',w:'#fff8da',d:'#23405c'};
function maker(c,g,p,item){
 const {x,bottom,mouth,release,progress,n}=p;
 const rows=inlays[n],width=rows[0].length,h=rows.length,count=Math.round(h*progress);
 c.save();c.translate(q(g.x),q(g.y));
 // Lens aperture excludes the bronze shell, leaving the original glass rim visible.
 c.beginPath();
 for(let j=-7;j<=7;j++){
  const w=Math.floor(Math.sqrt(64-j*j));c.rect(-2*w,2*j,w*4,2);
 }
 c.clip();
 c.fillStyle='#10192cb8';c.fillRect(-16,-16,32,32);
 c.fillStyle='#f0ad4833';c.fillRect(-10,-10,20,20);
 const pixel=(u,v,k)=>{c.fillStyle=colors[k];c.fillRect(2*u,2*v,2,2);};
 const base=Math.floor(h/2)+Math.round(14*release);
 const joining=progress>0&&progress<1,edge=base-count+1;
 const sweep=Math.round((width/2-1)*Math.sin(progress*Math.PI*3));
 if(joining){
  const glow=c.createRadialGradient(2*sweep,edge*2,0,2*sweep,edge*2,16);
  glow.addColorStop(0,'#ffda72ee');glow.addColorStop(1,'#f8801e00');
  c.fillStyle=glow;c.fillRect(-16,-16,32,32);
 }
 for(let j=h-count;j<h;j++)for(let i=0;i<width;i++){
  const k=rows[j][i];if(k!=='.')pixel(i-Math.floor(width/2),base-h+j+1,k);
 }
 for(const side of [-1,1]){
  const tip=joining?Math.max(1,side*sweep+1):Math.round((1-release)*Math.max(1,width/2-1)+release*6);
  const y=joining?edge:Math.round(edge*(1-release));
  const anchor=side<0?-3:3;
  for(let i=7;i>=tip;i--){
   const u=(7-i)/Math.max(1,7-tip),v=Math.round(anchor+(y-anchor)*u+side*2*Math.sin(Math.PI*u));
   pixel(side*i,v+1,'o');pixel(side*i,v,i===6?'y':'g');
  }
  if(joining)pixel(side*tip,y,'w');
 }
 if(joining){
  for(let j=-1;j<=1;j++)pixel(sweep+j,edge,'w');
  for(let i=0;i<5;i++){
   const k=(g.phaseTime*8+i*.39)%1;
   pixel(sweep+Math.round((i-2)*k*3),edge-Math.round(k*6),i%2?'y':'w');
  }
 }
 c.fillStyle='#93eff62e';c.fillRect(-14,-10,4,14);c.fillRect(-10,-14,10,4);
 pixel(-5,-4,'w');pixel(-4,-5,'b');pixel(5,4,'b');
 c.restore();
 if(p.flight>0){
  c.save();c.beginPath();c.rect(q(x)-32,mouth,64,300);c.clip();
  item(c,n,x,bottom);c.restore();
 }
}
export function drawSewerGlobe(c,s,item){
 const g=s.machine.globe;if(!g||g.phase==='gone')return null;
 c.save();c.imageSmoothingEnabled=false;
 c.save();
 if(g.flip){c.translate(q(g.x),q(g.y));c.rotate(Math.PI*g.flip);c.translate(-q(g.x),-q(g.y));}
 const legs=localRig(g);if(g.legs>.01)for(const leg of legs.filter(a=>!a.near))drawLeg(c,leg);
 // Keep the accepted20px glass sphere, tiny internal creation arms and lower
 // bronze rim. Its center is stable through ball/creature poses.
 const frame=g.phase==='run'?Math.floor(s.time*6)%4:Math.floor(s.time*3)%4;
 if(body.complete&&body.naturalWidth){
  const crop=[frame%2*48+14,Math.floor(frame/2)*48+12,20,22];
  if(g.legs>.01||!g.rotation)drawWorldSprite(c,body,...crop,q(g.x-20),q(g.y-20),40,44);
  else {const raster=orbitRaster(body,Math.round(g.rotation*36/Math.PI)*Math.PI/36,{size:48,pivotX:10,pivotY:10,crop});if(raster)drawWorldSprite(c,raster,q(g.x-48),q(g.y-48),96,96);}
 }
 if(g.legs>.01){
  // Folded legs emerge from beneath the bronze chassis rather than popping
  // complete knees over the glass while deployment begins.
  c.save();c.beginPath();c.rect(g.x-80,q(g.y+20-8*g.legs),160,120);c.clip();
  for(const leg of legs.filter(a=>a.near))drawLeg(c,leg);c.restore();
 }
 c.restore();
 const pose=fabrication(g);
 if(pose&&item)maker(c,g,pose,item);
 c.restore();return sewerGlobeArtState(s);
}

export function sewerGlobeArtState(s){const g=s.machine.globe;if(!g||g.phase==='gone')return null;const legs=sewerGlobeRig(g);return {phase:g.phase,work:fabrication(g),ready:body.complete&&body.naturalWidth>0&&parts.every(a=>a.complete&&a.naturalWidth>0),nativePixel:2,bodyDiameter:40,legCount:g.legs>.01?6:0,legs:legs.map(a=>({...a,visible:g.legs>.01}))};}
