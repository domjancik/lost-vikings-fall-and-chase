import {relic} from '../../render/keepsakes.js';
import {traveller} from '../echo/render.js';
import {transformed} from '../orchard/render.js';
import {loadImage} from '../../render/image-loader.js';
import {snapPixel as q,snapAngle} from '../../render/pixel-grid.js';
import {drawCreationGlass} from './glass.js';
import {crossing,refractBorders,contours} from './field-optics.js';
import {fields} from './campaign.js';

import {pitches} from './pitches.js';
const [grid,parent,carriers]=['grid','parent','carriers'].map(n=>loadImage('assets/nursery/'+n+'.png'));
const ready=i=>i.complete&&i.naturalWidth>0;
function part(c,n,x,y,w,h=w){
 if(n===1){
  if(ready(carriers))c.drawImage(carriers,(Math.floor(x/14)%2)*27,0,27,25,q(x-27),q(y-50),54,50);
  return;
 }
 if(!ready(grid))return;
 const cell=pitches.find(p=>p.id===n&&p.w===w&&p.h===h);
 const scale=n===2&&w===20?1:2;
 const dw=cell.width*scale,dh=cell.height*scale;
 c.drawImage(grid,cell.x,1106+cell.y,cell.width,cell.height,q(x-dw/2),q(y-dh),dw,dh);
}
function line(c,x,y,u,v,color,width=4){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(q(x),q(y));c.lineTo(q(u),q(v));c.stroke();
}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(q(x),q(y),q(w),q(h));}
function region(c,i,t,camera){
 const [x,y,color]=fields[i],rows=contours[i];
 c.save();c.beginPath();
 for(const [v,l,r] of rows)c.rect(l,v,r-l,2);
 c.clip();
 const dx=q((camera.x+camera.width*.5-x)*.035),dy=q((camera.y+camera.height*.5-y)*.06);
 if(ready(grid))c.drawImage(grid,(i>>1)*420,550+(i%2)*278,420,278,x-420+dx,y-278+dy,840,556);
 box(c,x-420,y-240,840,480,'#14152e40');
 for(let j=0;j<26;j++){
  const f=(j*93+t*24)%410;
  box(c,x-310+(j*83)%620+Math.sin(f*.04+j)*14,y+(i===1?205-f:f-205),6,4,color);
 }
 c.restore();
}
function rim(c,i,t){
 const color=fields[i][2];
 for(const [v,l,r] of contours[i]){
  const k=Math.sin(v*47+Math.floor(t*9)),w=k>.84?18:4;
  for(const u of [l,r]){
   box(c,u-w,v,w*2,2,color);
   box(c,u-2,v,4,2,'#fffae0');
   if(k<-.86)box(c,u+8,v,14,2,color);
  }
 }
}
function thread(c,i,t){
 const [x,y,color]=fields[i];
 let px=1000,py=766;
 for(let j=1;j<=38;j++){
  const f=j/38,u=1000+(x-1000)*.63*f,v=766+(y-766)*.69*f+Math.sin(f*7+t*2)*18*f;
  line(c,px,py,u,v,color,6);line(c,px,py,u,v,'#ffffeb',2);
  if((j-Math.floor(t*28))%15===0)box(c,u-5,v-5,10,10,'#fffedd');
  px=u;py=v;
 }
}
function gear(c,x,y,t,size){
 c.save();c.translate(x,y);c.rotate(snapAngle(t));part(c,6,0,size/2,size);c.restore();
}
function deck(c,x,y,w){
 box(c,x,y,w,38,'#101828');
 for(let u=x;u<x+w;u+=40){
  if((u-x)%160===0)part(c,9,u+20,y+40,40);
  else{
   box(c,u,y+10,40,22,'#283546');box(c,u,y+10,40,4,'#556170');
   box(c,u+6,y+18,28,10,'#14212c');box(c,u+4,y+34,36,2,'#86502a');
  }
 }
 box(c,x,y,w,4,'#ffdc81');box(c,x,y+4,w,4,'#855334');
}
function track(c,x,y,w){
 box(c,x,y,w,14,'#111322');box(c,x,y,w,4,'#d69848');
 for(let u=x;u<x+w-12;u+=16)box(c,u,y+6,8,4,'#77828c');
}
function beam(c,x,y,end){
 for(let v=y;v<end;v+=64)part(c,13,x,v+64,68);
}
function cup(c,x,y){
 const tile=[3,8,7,11][(x<1000?0:2)+(y<710?0:1)];
 crossing(c,x,y-12,32,30,g=>part(g,2,x,y,28,26),g=>part(g,tile,x,y,28,26));
}
// The low handle survives the transformations. Blanks fall out at each operation.
function cupRoute(c,s){
 const m=s.machine,t=s.time,o=s.heroes[2];
 let x=290,y=1028;
 function glide(u,tx,ty){
  u=Math.min(1,Math.max(0,u));u=u*u*(3-2*u);
  x+=(tx-x)*u;y+=(ty-y)*u-22*Math.sin(u*Math.PI);
 }
 if(m.stairAt!=null){
  glide(m.steps/10,660,880);
  if(m.builtAt!=null){glide(t-m.builtAt,764,540);glide(t-m.builtAt-1,232,494);}
 }
 if(m.owner!==null){
  const h=s.heroes[m.owner];glide((t-m.coreAt)*4,h.x,h.y-56);
 }
 if(m.loaded){
  const hands=s.heroes[m.seatedBy];
  if(hands){x=hands.x;y=hands.y-56;glide((t-m.loadAt)*3,m.cartX,m.cartY-104);}
  else{x=m.cartX;y=m.cartY-104;}
  if(m.open){
   const age=t-m.openedAt;
   glide(age,1000+132*Math.min(1,age*.65),1034);
   if(m.offerAt!=null)glide((t-Math.max(m.openedAt+1.55,m.offerAt))*2,o.x+o.face*26,o.y+6);
  }
 }
 crossing(c,x,y-14,32,28,g=>relic(g,0,x,y));
 for(const [start,u,v] of [[m.stairAt,340,1030],[m.coreAt,232,498],[m.lowerAt,1250,450],[m.freeAt,1540,908]]){
  const age=t-start;
  if(age>=0&&age<.72){c.save();c.globalAlpha=Math.min(1,(.72-age)*4);cup(c,u+age*94,v-90*age+320*age*age);c.restore();}
 }
}
export function drawNursery(c,s,cam,view){
 const t=s.time,m=s.machine,camera={...cam,...view},ok=[grid,parent,carriers].every(ready);
 const w=view.width,h=view.height;
 box(c,cam.x,cam.y,w,h,'#081426');
 if(ready(grid))c.drawImage(grid,0,0,1100,550,q(cam.x*.76-90),q(Math.max(cam.y+h-1098,cam.y*.68-40)),2200,1100);
 box(c,cam.x,cam.y,w,h,'#030b2144');
 c.save();c.globalAlpha=.85;
 for(let i=0;i<4;i++)thread(c,i,t);
 c.restore();
 const visible=[];
 for(let i=0;i<4;i++)if(Math.abs(fields[i][0]-cam.x-w/2)<w/2+420&&Math.abs(fields[i][1]-cam.y-h/2)<h/2+240){
  visible.push(i);region(c,i,t,camera);
 }
 refractBorders(c,visible,t);
 for(const i of visible)rim(c,i,t);
 for(const x of [110,764,1890])beam(c,x,540,1080);
 beam(c,1000,868,1080);
 for(const x of [90,480,840,1160,1520,1900])beam(c,x,1080,1260);
 c.save();c.translate(0,28);
 if(cam.x<1102&&cam.x+w>898&&cam.y<868&&cam.y+h>664){
  // A ring gear leaves a clear optical path through the center.
  c.save();c.beginPath();c.rect(896,634,208,208);
  c.moveTo(1066,738);c.arc(1000,738,66,0,Math.PI*2);
  c.clip('evenodd');gear(c,1000,738,t*.32,204);c.restore();
  if(ready(parent))drawCreationGlass(c,parent,t,g=>part(g,2,0,24,20,18));
 }
 for(const x of [920,1080])gear(c,x,866,-t*.62,76);
 c.restore();
 for(const y of [600,1140]){
  track(c,80,y,1840);
  for(let j=0;j<16;j++)cup(c,80+(j*115+t*62)%1840,y);
 }
 for(const x of [1670,1810]){
  line(c,x,390,x,540,'#132b35',24);
  line(c,x,390,x,540,'#ae8754',12);
  line(c,x,390,x,540,'#ffe5a5',4);
  part(c,9,x,540,38);
 }
 for(const p of [...s.level.floors,...s.level.platforms])deck(c,p.x,p.y,p.w);
 for(let y=540;y<880;y+=52)part(c,12,764,y+54,58,56);
 const n=m.steps;
 for(let j=0;j<10;j++){
  const y=1060-j*20;
  if(j<n){
   part(c,8,376+j*32,y+24,34,26);
   box(c,360+j*32,y,32,4,'#ffda92');
   if(j>0)line(c,360+j*32,y+24,328+j*32,y+44,'#774132',8);
  }else box(c,360+j*32,y,28,2,'#fff3c590');
 }
 if(m.building&&n<10&&m.bricks){
  const f=m.lay/.27;
  part(c,8,326+(50+n*32)*f,1058-20*n*f-60*Math.sin(f*Math.PI),34,22);
 }
 const blocking=s.heroes.some(h=>h.block&&Math.abs(h.x-344)<76&&h.y===1036);
 const carrier=blocking?158+132*m.feed:158+132*(1-Math.abs(2*m.feed-1));
 crossing(c,carrier,1054,54,52,g=>part(g,1,carrier,1080,54));
 if(m.bricks+m.steps===0)part(c,8,carrier,1028,36,26);
 for(let j=0;j<m.bricks;j++){
  const f=Math.min(1,Math.max(0,(t-m.unloadAt-j*.032)*4));
  if(f>0)part(c,8,290+(6+j%2*26)*f,1028+(52-16*(j>>1))*f-24*Math.sin(Math.PI*f),28,18);
 }
 // Pressure linkage and retractable die.
 line(c,496,402,916,402,'#462935',10);line(c,496,400,916,400,'#efbe70');
 line(c,916,400,916,534,'#946637',6);
 gear(c,916,402,m.press*1.6,44);
 part(c,10,494,540-44*m.press,102,126);
 box(c,874,530+6*m.press,84,10,'#ad652d');box(c,874,528+6*m.press,84,4,'#ffe797');
 if(!m.loaded&&m.owner===null)part(c,3,232,540,32,48);
 if(m.owner!==null){const a=s.heroes[m.owner];crossing(c,a.x,a.y-40,24,32,g=>part(g,3,a.x,a.y-26,20,28));}
 for(const x of [1196,1304]){
  line(c,x,540,x,1080,'#392936',12);line(c,x,540,x,1080,'#a47545',4);
  gear(c,x,572,m.drop*12,38);
 }
 track(c,1194,1080,412);
 if(m.drop>0&&m.drop<.67)track(c,1194,m.cartY,112);
 crossing(c,m.cartX,m.cartY-42,114,84,g=>{
  part(g,4,m.cartX,m.cartY,114,68);
  if(m.loaded)part(g,3,m.cartX,m.cartY-64,26,42);
 });
 part(c,7,1740,280,54);line(c,1740,232,1740,0,'#b8864e',8);
 if(m.haul!==null){
  const h=s.heroes[m.haul];line(c,h.x+h.face*26,h.y-8,m.cartX,m.cartY-48,'#45212a',8);
  c.setLineDash([8,4]);line(c,h.x+h.face*26,h.y-8,m.cartX,m.cartY-48,'#ffdc86');c.setLineDash([]);
 }
 for(const h of s.heroes)if(h.hook)line(c,h.x+h.face*26,h.y-8,1740,270,'#ffe7a4');
 for(let i=0;i<3;i++)part(c,14,1350,1080-i*72,56,76);
 line(c,1540,580,1540,m.cut?734:800,'#49242a',12);
 line(c,1540,580,1540,m.cut?734:800,'#ffcf7c',6);
 part(c,11,1540,m.weightY,80,86);
 for(const p of s.shots)crossing(c,p.x-Math.sign(p.v)*16,p.y,36,12,g=>line(g,p.x,p.y,p.x-Math.sign(p.v)*32,p.y,'#ffdf97'));
 if(m.open){
  c.save();c.beginPath();c.rect(1000-q(66*m.open),940,q(132*m.open),140);c.clip();
  part(c,5,1000,1080,130,140);c.restore();
  // The imperfect cup follows the returning maker out of the glowing arch.
  const walk=Math.min(1,(t-(m.openedAt??t))*.65);
  const pos=1000+walk*132;
  part(c,1,pos,1080,48);
 }
 else for(let j=0;j<3;j++)part(c,1,906+j*92,1080,40,40);
 cupRoute(c,s);
 return {ready:ok,bricks:m.bricks,steps:n,loaded:m.loaded,drop:m.drop,cut:m.cut,form:s.heroes[s.active].form};
}
export function nurseryHero(c,h,normal){
 if(!ready(grid))return normal(c);
 const x=q(h.x),y=q(h.y+44),i=(x<1000?0:2)+(y-34<710?0:1);
 crossing(c,x,y-34,80,84,normal,g=>{
  if(i===0)return traveller(g,h,3,x,y,h.roll);
  if(i===1)return transformed(g,{...h,id:2,tool:h.laying?.56-(h.animTime% .56):0},x,y);
  if(i===2)return traveller(g,h,0,x,y,h.hook||h.hauling);
  return transformed(g,{...h,id:1,tool:h.poseTime?Math.min(.55,h.poseTime*1.55):0},x,y);
 });
}
