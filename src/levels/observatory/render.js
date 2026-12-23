import {scenery} from './scenery.js';
import {fields,region,gantry,track} from './campaign.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {crossContour,fieldShift} from '../nursery/field-optics.js';
import {drawConnection} from '../../render/connection-render.js';
const station=loadImage('assets/observatory/station.png');
const kit=loadImage('assets/observatory/hardware.png'),ladder=loadImage('assets/platform56/ladder.png');
const art=[[7,17,88,42],[109,21,83,37],[219,4,62,60],[23,71,55,58],[121,75,58,57],[209,89,82,35],[17,142,67,52],[106,152,88,33],[205,159,90,18]];
function part(c,i,x,y){
 const [u,v,w,h]=art[i];c.drawImage(kit,u,v,w,h,q(x)-w,q(y)-h,w*2,h*2);
}
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(q(x),q(y),q(w),q(h))}
function stone(c,x,y,w,h){
 for(let v=0;v<h;v+=104)for(let u=0;u<w;u+=134){
  const a=Math.min(134,w-u),b=Math.min(104,h-v);
  c.drawImage(kit,17,142,a/2,b/2,x+u,y+v,a,b);
 }
}
function beam(c,x,y,w){
 rect(c,'#231d29',x,y,w,46);
 rect(c,'#c08f54',x+2,y+2,w-4,2);
 for(let u=0;u<w;u+=164)part(c,7,x+Math.min(u,w-176)+88,y+32);
}
// Rasterize after rotation and camera scaling. Each sample is exactly one
// opaque native pixel, including portraits and the transition mask buffer.
function line(c,points,color='#fff'){
 const m=c.getTransform();
 c.save();c.resetTransform();c.fillStyle=color;
 let x,y;
 for(const [u,v] of points){
  const endX=Math.round(m.a*u+m.c*v+m.e),endY=Math.round(m.b*u+m.d*v+m.f);
  if(x===undefined){x=endX;y=endY;continue}
  const dx=Math.abs(endX-x),dy=-Math.abs(endY-y),sx=x<endX?1:-1,sy=y<endY?1:-1;
  let error=dx+dy;
  for(;;){
   c.fillRect(x,y,1,1);
   if(x===endX&&y===endY)break;
   const twice=2*error;
   if(twice>=dy){error+=dy;x+=sx}
   if(twice<=dx){error+=dx;y+=sy}
  }
 }
 c.restore();
}
const seam=[[-6,-38],[4,-16],[-6,4],[6,18],[0,38]];
const leftHalf=[...seam,[-30,24],[-36,0],[-28,-28],seam[0]];
const rightHalf=[...seam,[28,28],[26,12],[40,-4],[26,-28],[12,-24],seam[0]];
function vector(c,h,x,y){
 c.save();c.translate(q(x),q(y));
 if(h.id===0){
  c.rotate(h.angle);
  line(c,[[0,-26],[18,18],[0,10],[-18,18],[0,-26]]);
  if(h.thrust)line(c,[[-8,16],[0,26+Math.floor(h.animTime*30)%3*6],[8,16]]);
 }else if(h.id===1){
  if(h.small){
   const gap=Math.min(1,Math.abs(h.x-1650)/50);
   c.translate(-12*gap,0);c.scale(1-.42*gap,1-.42*gap);
   line(c,rightHalf);line(c,[[-6,4],[26,12]]);
   c.restore();return;
  }
  if(h.y!==904)c.rotate(h.animTime*.42);
  if(h.joinedAt!=null){
   const phase=Math.min(1,(h.animTime-h.joinedAt)/.24);
   const pulse=1+.12*Math.sin(phase*Math.PI);
   c.scale(pulse,pulse);
  }
  line(c,[[-36,0],[-28,-28],[-6,-38],[12,-24],[26,-28],[40,-4],[26,12],[28,28],[0,38],[-30,24],[-36,0]]);
  line(c,[[-28,-28],[-4,-8],[12,-24]]);line(c,[[-4,-8],[4,14],[28,28]]);
 }else{
  line(c,[[-60,0],[-28,-10],[-16,-22],[16,-22],[28,-10],[60,0],[32,10],[-32,10],[-60,0]]);
  line(c,[[-60,0],[60,0]]);line(c,[[-28,-10],[28,-10]]);
 }
 c.restore();
}
export function vectorPortrait(c,id){
 const {width,height}=c.canvas,k=Math.min(width,height)/[56,94,134][id];
 c.save();c.translate(Math.floor(width/2),Math.floor(height/2));c.scale(k,k);
 vector(c,{id,angle:0,animTime:0},0,0);c.restore();
}
export function vectorHero(c,s,h,normal){
 const x=q(h.x),y=q(h.y+22);
 function body(g){
  if(!h.small)return normal(g);
  g.save();g.translate(x,y+22);g.scale(.5,.5);g.translate(-x,-y-22);normal(g);g.restore();
 }
 const box=fields(s.machine).find(([l,t,w,d])=>x>=l-70&&x<=l+w+70&&y>=t-54&&y<=t+d+54);
 if(h.form>=0&&s.time-h.changed>.09)return vector(c,h,x,y);
 if(!box||h.climbing&&s.time-h.changed>.09)return body(c);
 const [l,t,w,d]=box;
 const rows=Array.from({length:d/2},(_,j)=>[t+2*j,q(l),q(l+w)]);
 crossContour(c,x,y,130,100,body,g=>vector(g,h,x,y),rows,'#fff',true);
}
// Sample once in local native pixels. Neither the camera nor the travelling
// lens's horizontal position should change the constellation.
const skies=new Map();
function stars(y,w,h){
 const key=y+':'+w+':'+h;
 if(skies.has(key))return skies.get(key);
 let seed=(y<<16)^(w<<8)^h;
 function random(){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  return (seed>>>0)/4294967296;
 }
 const points=[],count=Math.ceil(w*h/3400);
 for(let tries=0;points.length<count&&tries<count*12;tries++){
  const u=3+Math.floor(random()*(w/2-6)),v=3+Math.floor(random()*(h/2-6));
  if(points.some(([a,b])=>(a-u)**2+(b-v)**2<81))continue;
  points.push([u,v,random()<.2?'#eee':'#666']);
 }
 skies.set(key,points);
 return points;
}
let buffer;
function panes(c,s,camera,view){
 const m=c.getTransform(),visible=fields(s.machine).filter(([x,y,w,h])=>x+w>=camera.x-30&&x<=camera.x+view.width+30&&y+h>=camera.y-30&&y<=camera.y+view.height+30);
 if(!visible.length)return;
 if(!buffer)buffer=document.createElement('canvas');
 if(buffer.width!==c.canvas.width||buffer.height!==c.canvas.height){buffer.width=c.canvas.width;buffer.height=c.canvas.height}
 for(const [u,y,w,h] of visible){
  const x=q(u);
  rect(c,'#000',x,y,w,h);
  for(const [u,v,color] of stars(y,w,h))rect(c,color,x+2*u,y+2*v,2,2);
 }
 // Capture both sides, including the void. Pull strips of sky into the
 // field and push black strips out, before drawing machinery or actors.
 const g=buffer.getContext('2d');
 g.globalCompositeOperation='copy';g.drawImage(c.canvas,0,0);
 const left=-m.e/m.a,top=-m.f/m.d;
 function tear(edge,start,length,horizontal,phase){
  const near=horizontal?top:left,along=horizontal?left:top;
  const extent=horizontal?view.height:view.width;
  if(edge<near-16||edge>near+extent+16)return;
  const end=Math.min(length,along+(horizontal?view.width:view.height));
  // Stagger short scanline bursts. Long horizontal slices and thin vertical
  // cuts keep the same screen-space grain where a field turns a corner.
  const frame=Math.floor(s.time*10);
  for(let i=0,run=0;i<end;i+=run){
   let seed=Math.imul(phase+13*i+127*frame,0x45d9f3b);
   seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
   seed=(seed^(seed>>>16))>>>0;
   run=horizontal?10+2*(seed%19):2+2*(seed%4);
   if(start+i+run<along)continue;
   const d=fieldShift((seed>>>8)%1024,s.time);
   if(!d)continue;
   const span=Math.min(run,length-i),p=start+i;
   const x=horizontal?p:edge-14,y=horizontal?edge-14:p;
   const w=horizontal?span:28,h=horizontal?28:span;
   const u=Math.round((x-left)/2),v=Math.round((y-top)/2);
   c.drawImage(buffer,u+(horizontal?0:d),v+(horizontal?d:0),w/2,h/2,x,y,w,h);
   // Broken highlights follow the displaced silhouette, never a fixed rim.
   if(Math.abs(d)<4||(seed>>>24)>108)continue;
   const lip=edge-2*d;
   const stripe=(offset,width,color)=>horizontal
    ?rect(c,color,p,lip+offset,span,width):rect(c,color,lip+offset,p,width,span);
   stripe(-2,6,'#ffc5648c');
   stripe(0,2,'#ffffca');
   if(d===4)stripe(6,4,'#a0fdfa');
  }
 }
 for(const [u,y,w,h] of visible){
  const x=q(u);
  tear(x,y,h,false,y);
  tear(x+w,y,h,false,y+56);
  tear(y,x,w,true,y+104);
  tear(y+h,x,w,true,y+160);
 }
}
// A small optical finder on each control shows the same simulated shot.
function finder(c,m,x,y){
 c.drawImage(station,1,12,195,82,q(x-52),q(y-34),390,164);
 rect(c,'#081621',x-4,y-8,288,112);
 const k=.24,X=v=>x+10+(v-640)*k,Y=v=>y+4+(v-360)*.152;
 rect(c,'#000',X(m.lens-150),y,72,100);
 c.strokeStyle='#b9fcff';c.lineWidth=2;c.strokeRect(q(X(m.lens-150)),y,72,100);
 for(const [u,v] of m.preview)if(v<950)rect(c,'#ffcf73',X(u),Y(v),4,4);
 line(c,[[X(1650)-10,Y(926)],[X(1650),Y(926)-10],[X(1650)+10,Y(926)],[X(1650),Y(926)+10],[X(1650)-10,Y(926)]]);
}
// Project a compact monochrome copy of the sight in each control field.
function projection(c,m,cx,y){
 const x=q(cx)-112;
 const X=v=>x+q((v-640)*.208),Y=v=>y+q((v-360)*.103);
 const l=X(m.lens-150);
 line(c,[[l,y-2],[l+62,y-2],[l+62,y+66],[l,y+66],[l,y-2]],'#a2a2a2');
 for(const [u,v] of m.preview)if(v<986)rect(c,'#fff',X(u),Y(v),4,4);
 const u=X(1650),v=Y(926);
 line(c,[[u-9,v],[u,v-8],[u+9,v],[u,v+8],[u-9,v]]);
}
let inset;
export function drawObservatory(c,s,cam,view){
 const result=drawRoom(c,s,cam,view);
 const event=s.machine.reveal;
 if(!result.ready||!event)return result;
 const gate=event.kind==='gate',age=s.time-event.start;
 const duration=gate?2.2:1.8;
 if(age>=duration)return result;
 // Show the live mechanism from contact through the last part of its travel.
 // Keep the active hero and normal controls in the main view.
 const focus=gate?{x:2470,y:1312}:{x:1226,y:232};
 const width=gate?286:288,height=gate?244:148;
 if(focus.x>=cam.x&&focus.x+width<=cam.x+view.width&&
    focus.y>=cam.y&&focus.y+height<=cam.y+view.height)return result;
 if(!inset)inset=document.createElement('canvas');
 if(inset.width!==width/2||inset.height!==height/2){
  inset.width=width/2;inset.height=height/2;
 }
 const g=inset.getContext('2d');
 g.setTransform(.5,0,0,.5,-focus.x/2,-focus.y/2);
 drawRoom(g,s,focus,{width,height});
 const left=q(cam.x+14),top=q(cam.y+Math.min(view.height-height-12,Math.max(78,view.height*.23)));
 c.save();
 c.globalAlpha=Math.min(1,age/.1,(duration-age)/.25);
 rect(c,'#1e1520',left-6,top-6,width+12,height+12);
 rect(c,'#d49b50',left-2,top-2,width+4,height+4);
 c.drawImage(inset,left,top,width,height);
 c.restore();
 return result;
}
function drawRoom(c,s,cam,view){
 const ready=scenery(c,s,cam,view)&&imageReady(station)&&imageReady(kit)&&imageReady(ladder);
 if(!ready)return {ready:false};
 const m=s.machine;
 c.save();c.imageSmoothingEnabled=false;
 // Fixed return gantry, upper barrel support and shutter rails.
 for(const [x,w,h] of [[540,98,1300],[2468,112,1310]]){
  stone(c,x,0,w,h);
  for(const u of [x+6,x+w-6])drawConnection(c,[[u,0],[u,h]],'pipe');
  for(let y=176;y<h;y+=312)drawConnection(c,[[x,y],[x+w,y]],'pipe');
 }
 for(const u of [1570,2012])drawConnection(c,[[u,304],[u,950]],'rail');
 for(const u of [1780,1868])drawConnection(c,[[u,290],[u,770]],'rail');
 drawConnection(c,[[1824,780],[1824,264],[1480,264]],'cable');
 drawConnection(c,[[1390,208],[2518,208],[2518,1310]],'pipe');
 for(const [start,end] of gantry.ends){
  beam(c,start,gantry.top,end-start);
  drawConnection(c,[[start,gantry.bottom-8],[end,gantry.bottom-8]],'pipe');
 }
 beam(c,1240,224,282);beam(c,1510,948,540);
 stone(c,1760,690,128,226);
 for(const u of [790,958])drawConnection(c,[[u,212],[u,284]],'pipe');
 finder(c,m,728,124);

 c.drawImage(station,207,0,120,98,2620,1346,240,196);
 c.drawImage(station,222,104,89,108,2434,q(1324-m.gate*240),178,216);
 for(const l of s.level.ladders){
  for(let y=l.top;y<l.bottom;y+=26){
   const h=Math.min(26,l.bottom-y);c.drawImage(ladder,0,0,24,h/2,l.x-24,y,48,h);
  }
 }
 drawConnection(c,[[736,1410],[1470,1410]],'rail');
 panes(c,s,cam,view);
 // The brass shoes face inward at the two ends of the saucer rail.
 for(const [end,side] of [[track.left,1],[track.right,-1]]){
  c.save();c.translate(end,1412);c.scale(side,1);
  c.drawImage(kit,205,159,17,18,-34,-18,34,36);
  c.restore();
 }
 part(c,1,580,368);
 // Sliding hatch retreats into the upper housing.
 c.save();c.beginPath();c.rect(1260,280,220,56);c.clip();
 for(const u of [0,176])part(c,8,1350+u+m.hatch*220,312);c.restore();
 for(const x of [1260,1480]){
  c.save();c.translate(x,308);c.rotate(-m.hatch*3.8);part(c,4,0,0);c.restore();
 }
 c.drawImage(kit,209,89,82,17,1258,q(156+14*m.gate),164,34);
 c.drawImage(kit,209,106,82,18,1258,190,164,36);
 // The release ring hangs into the crawlway and winds into the housing.
 c.drawImage(station,78,190,40,27,1784,q(890-50*m.hatch),80,54);
 c.drawImage(station,19,105,158,85,1666,722,316,170);
 if(m.fragment){
  c.save();c.translate(q(m.fragment.x),q(m.fragment.y+22));
  line(c,leftHalf);line(c,[[-28,-28],[-6,4]]);c.restore();
 }
 const top=1340-12*m.seat;
 for(const d of [-50,50])rect(c,'#c3874c',m.lens+d-6,top+30,12,1388-top-30);
 part(c,0,m.lens,top);
 if(!m.released){
  if(s.active===2&&m.seat>.1)projection(c,m,m.lens,1184);
  if(s.active===0&&s.heroes[0].y<368&&s.heroes[0].x<540)projection(c,m,388,416);
  // Keep the projected arc on the field itself as well as the finder.
  for(const [x,y] of m.preview)if(y<952)rect(c,region(m,x,y)<0?'#ffe38aac':'#ffffff94',x,y,4,4);
 }
 for(const p of m.shots){
  if(region(m,p.x,p.y)>=0){
   const k=14/Math.max(1,Math.hypot(p.vx,p.vy));
   line(c,[[p.x-p.vx*k,p.y-p.vy*k],[p.x,p.y]]);
  }
  else{c.beginPath();c.arc(q(p.x),q(p.y),10,0,7);c.fillStyle='#784625';c.fill();rect(c,'#fff2ab',p.x-6,p.y-6,8,8)}
 }
 for(const d of m.dust)rect(c,'#fff',d.x,d.y,4,4);
 c.restore();
 return {ready:true,forms:s.heroes.map(h=>h.form)};
}
