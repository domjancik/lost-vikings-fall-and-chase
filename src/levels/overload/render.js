import {divider,pitWall,jets,tieX,treadX,winchDrop,shoeTravel} from './foundry.js';
import {maker} from '../chair/glass.js';
import {deck,rim,trajectory,floors,fields,fieldAt} from './campaign.js';
import {variant,variantReady} from '../echo/render.js';
import {vector,panes} from '../observatory/render.js';
import {crossContour,printFront} from '../nursery/field-optics.js';
import {drawConnection} from '../../render/connection-render.js';
import {drawTerrainSurface} from '../../render/terrain-render.js';
import {worldVisibility} from '../../render/world-visibility.js';
import {drawPanorama,farSceneY} from '../../render/vertical-parallax.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawHeat} from '../../render/heat.js';
import {drawPortal} from '../../render/portal-effects.js';
import {drawItemSprite} from '../../render/inventory-render.js';

const assets=['overload/distance','overload/kit','freight109/middle-native','echo/distance','echo/arcades','platform56/ladder'].map(n=>loadImage('assets/'+n+'.png'));
const [sky,kit,middle,garden,arches,ladder]=assets;
const gold='#ffca63',ice='#80edff',green='#97ff99',red='#ff603e',dark='#191828';
export function overloadActor(c,s,h,normal){
 const x=q(h.x),y=q(h.y+22);
 const area=fields(s.machine).find(([kind,l,t,w,d])=>(!h.field||kind===h.field)&&x>=l-66&&x<=l+w+66&&y>=t-54&&y<=t+d+54);
 if(!area||!variantReady())return normal(c);
 const [kind,l,t,w,d]=area,space=kind==='space';
 const rows=Array.from({length:q(d)/2},(_,j)=>[t+2*j,q(l),q(l+w)]);
 crossContour(c,x,y,130,100,normal,g=>space?vector(g,h,x,y):variant(g,s,h,x,y+22),rows,space?'#fff':gold,true);
}

function scenery(c,s,cam,view){
 const {y}=farSceneY(cam.y,view.height,1024,0,1900);
 c.fillStyle='#191829';c.fillRect(cam.x,cam.y,view.width,view.height);
 if(imageReady(sky))drawPanorama(c,cam,view,cam.x*.82,1536,()=>c.drawImage(sky,0,y,1536,1024));
 if(imageReady(middle)){
  const top=q(Math.max(470+cam.y*.39,cam.y+view.height-1024));
  c.save();c.globalAlpha=.8;
  drawPanorama(c,cam,view,cam.x*.48,1536,()=>c.drawImage(middle,0,top,1536,1024));
  c.restore();
 }
 const areas=fields(s.machine).map(([kind,x,t,w,h])=>[q(x),t,w,q(h),kind,h>400&&kind==='space'?610:q(h)]);
 panes(c,s,cam,view,areas,(x,t,w,h)=>{
  c.save();c.beginPath();c.rect(x,t,w,h);c.clip();
  c.fillStyle='#182433';c.fillRect(x,t,w,h);
  const l=x+q((w-1672)/2+(cam.x-x)*.36);
  if(imageReady(garden))c.drawImage(garden,0,470,836,470,l,t+q((h-940)*.56+(cam.y-t)*.18),1672,940);
  if(imageReady(arches))c.drawImage(arches,0,149,836,159,x-240+q((cam.x-x)*.2),t+h-318,1672,318);
  c.fillStyle='#11152d66';c.fillRect(x,t,w,h);
  c.restore();
 });
}

export function drawOverload(c,s,cam,view){
 const m=s.machine,t=s.time,y=q(deck(m)),b=q(rim(m)),visible=worldVisibility(c);
 scenery(c,s,cam,view);
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(q(x),q(y),q(w),q(h))}
 function clip(x,y,w,h,paint){
  if(!visible(x,y,w,h))return;
  c.save();c.beginPath();c.rect(q(x),q(y),q(w),q(h));c.clip();paint();c.restore();
 }
 function part(i,x,y,flip=false){
  if(!visible(x-48,y-48,96,96)||!imageReady(kit))return;
  c.save();c.translate(q(x),q(y));if(flip)c.scale(-1,1);
  c.drawImage(kit,i%4*48,Math.floor(i/4)*48,48,48,-48,-48,96,96);c.restore();
 }
 function line(style,...points){
  drawConnection(c,points.map(([x,y])=>[q(x),q(y)]),style,{visible,time:t,anchors:false});
 }
 function shaft(x,a,z){
  if(z<=a+36)return;
  clip(x-26,a,52,z-a,()=>{
   part(12,x,a+12);
   clip(x-24,a+36,48,z-a-36,()=>{
    for(let j=a+36;j<z;j+=34)clip(x-24,j,48,34,()=>part(12,x,j+16));
   });
   clip(x-24,z-24,48,24,()=>part(12,x,z-36));
  });
 }
 function pulley(x,y,turn=0){
  if(!visible(x-38,y-38,76,76))return;
  // Keep the bearings and rim stationary. Only the recessed spokes rotate.
  part(0,x,y-4);
  if(!turn||!imageReady(kit))return;
  c.save();c.translate(q(x),q(y));
  c.beginPath();c.arc(0,0,24,0,Math.PI*2);c.clip();
  box(-26,-26,52,52,dark);
  c.rotate(Math.round(turn*24/Math.PI)*Math.PI/24);
  c.drawImage(kit,0,0,48,48,-48,-52,96,96);c.restore();
 }
 function beacon(x,y,color){
  box(x-9,y-9,18,18,dark);box(x-6,y-6,12,12,color);box(x-4,y-4,6,4,'#fff6c4');
 }
 function arrow(x,y,angle,color){
  c.save();c.translate(q(x),q(y));c.rotate(angle);
  for(let i=0;i<5;i++)for(const d of [-1,1])box(-i*4,d*i*4-2,8,4,color);
  c.restore();
 }
 function tread(x,y,load,lamp=beacon){
  clip(x-42,y+14,84,40,()=>part(1,x,y+18));
  clip(x-42,y-10+load*10,84,24,()=>part(1,x,y+6+load*10));
  lamp(x,y+30,load>=.99?green:gold);
 }
 function handle(x,y,held){
  part(2,x,y-30);
  box(x-16,y-6,32,12,dark);box(x-14,y-4,28,8,held?green:gold);
  for(let n=-10;n<=10;n+=6)box(x+n,y-4,2,6,'#fff3bb');
 }
 function winch(w){
  const car=q(m.car),cord=car+tieX,drum=cord-34,pedal=car+treadX;
  const {phase,age}=w,loose=phase==='loose',pull=phase==='pull';
  const leaving=phase==='release'||phase==='dock';
  const unit=v=>Math.max(0,Math.min(1,v)),ease=v=>unit(v)**2*(3-2*unit(v));
  const fly=phase==='printing'?1-ease(age/.55):leaving?ease((age-.76)/.54):0;
  const formed=phase==='printing'?unit((age-.5)/.7):leaving?1-unit((age-.4)/.46):1;
  const drop=winchDrop(w),end=162+q(drop*194);
  const printing=formed>0&&formed<1;
  function socket(x,y,color){
   // Seat the glass in the same raised copper boss as the room's shot.
   part(7,x,y);
   box(x-10,y-8,20,16,dark);box(x-8,y-10,16,20,dark);
   box(x-6,y-6,12,12,color);box(x-4,y-6,8,2,'#fff2b8');
   box(x-6,y-4,4,4,'#fff');box(x-4,y+4,8,2,'#572c3d80');
  }
  // A strip of brass slides off the plunger as soon as the line goes slack.
  const open=shoeTravel(w);
  const strike=phase==='release'?ease(age/.12):0;
  const head=190-q(72*formed),lip=426-q(62*formed);
  if(formed){
   view.contacts?.push({x:drum-40,y:head,w:80,h:190-head},
    {x:cord-24,y:lip,w:224,h:426-lip});

   clip(drum-40,head,80,190-head,()=>pulley(drum,154,(car-1520)/34));
   clip(cord-24,lip,224,426-lip,()=>{
    line('pipe',[cord,374],[cord,408],[pedal,408]);
    socket(cord,378,open?green:red);
    tread(pedal,374,1-open+strike,(x,y)=>socket(x,y+6,strike?green:gold));
    const shoe=pedal-q(84*open);
    clip(shoe-42,374,84,24,()=>part(13,shoe,386));
    socket(shoe,382,open?green:red);
   });
  }
  if(drop){
   // Tile only the fibre rows. The ferrule travels with the free end.
   clip(cord-10,162,20,end-162,()=>{
    for(let y=162;y<end;y+=52)c.drawImage(kit,163,13,10,26,cord-10,y,20,52);
   });
   c.drawImage(kit,162,39,11,6,cord-12,end,22,12);
  }
  if(pull)arrow(cord-44,330,0,gold);
  if(loose&&open===1)arrow(pedal,274+(t*56%24),Math.PI/2,gold);
  // Three separate work fronts. The orbs hover clear of the riding crew
  // and return along staggered arcs once the clutch has been stripped.
  function worker(i,x,y,tx,ty,width,work){
   const u=q(x+10*Math.sin(t*3+i*2)-fly*(100+50*i));
   const v=q(y+6*Math.sin(t*4+3*i)-fly*(y+42));
   view.contacts?.push({x:u-22,y:v-20,w:44,h:50});
   maker(c,u,v,10,t+i,work);
   if(!work)return;
   for(let j=0;j<12;j++){
    const f=(j/12+t*1.8)%1;
    box(u+(tx-u)*f,v+32+(ty-v-32)*f,4,4,j%2?ice:gold);
   }
   printFront(c,tx,ty,width,t);
  }
  worker(0,drum-126,216,drum,head,72,printing);
  worker(1,cord-88,246,cord,end,28,drop>0&&drop<1);
  worker(2,car+88,218,pedal,lip,84,printing);
 }
 function guard(x,bottom,h){
  const top=bottom-h;
  drawTerrainSurface(c,{x:x-42,y:top,w:84},h,1,visible);
  for(let k=0;k<2;k++)part(13,x,top+18+k*(h-36));
 }
 function jet(j){
  if(!visible(j.x-64,j.y-280,128,360))return;
  const {x,y,h,warning}=j;
  part(8,x,y+34);
  if(!warning&&!h)return;
  const height=h||30;
  drawHeat(c,t,x,y,74,height+24,x,.75);
  box(x-14,y,28,6,gold);
  for(let i=0;i<22;i++){
   const u=(t*2.4+i*.618)%1,dx=Math.sin(i*17+u*4)*19;
   box(x+dx,y-height*u,4,6+u*4,i%2?red:gold);
  }
  for(let k=0;k<h;k+=4){
   const w=22*(1-k/h)**.32+4*Math.sin(k*.23-t*22),dx=4*Math.sin(k*.08+t*13);
   for(const [width,color] of [[w,red],[w*.76,gold],[w*.38,'#fff9cb']])box(x+dx-width,y-k,width*2,4,color);
  }
 }
 // Fixed masonry and piers, separated from the rolling and suspended decks.
 // Carry the service bay to the shop floor. Stop the right hanger on the
 // brake step so its ladder can pay out freely below the bearing.
 shaft(314,800,1100);
 shaft(472,800,924);
 for(const [x,a,z] of [[106,924,1100],[222,924,1100],[314,410,800],[472,410,800],[2200,1020,1390],[2450,940,1390],[2670,860,1390],[3800,374,580],[4072,290,580],[4300,382,580],[4490,158,580],[4670,158,580]])shaft(x,a,z);
 for(const wall of [divider(m),pitWall])drawTerrainSurface(c,{x:wall.x,y:q(wall.top),w:wall.w},wall.bottom-q(wall.top),1,visible);
 for(const j of jets(s))shaft(j.x,j.y+54,j.x<3000?1390:j.x===3340?1700:580);
 // A single return pipe links the first guard and the pit slide.
 line('pipe',[550,806],[620,806],[620,1168],[1870,1168],[1870,1500],[3508,1500]);
 line('rail',[640,360],[640,1134],[1860,1134]);
 line('cable',[3120,1700-600*m.chain],[3120,920],[3508,920],[3508,1500]);
 for(const x of [3120,3508])pulley(x,920,m.chain*12);
 for(let i=0;i<14;i++)part(7,3468-i*44-(m.cleared?t*140%44:0),1484);
 line('cable',[3508,1500],[3508,1592]);pulley(3508,1500);
 box(3466,1666,84,194,dark);
 if(!m.cleared){
  part(6,3508,1700);part(3,3508,1630);
  guard(3508,1700-(m.cut?Math.min(1,(t-m.cutAt)*1.4)*182:0),182);
 }else part(6,3508,1700+120*m.chain);
 if(m.cleared&&!m.chain)arrow(3120,1570+8*Math.cos(t*5),-Math.PI/2,gold);
 if(m.cut&&!m.cleared){
  for(let i=0;i<5;i++)arrow(1980+i*222+t*80%84,1030-i*76,0,gold);
  arrow(3070,780+t*80%72,Math.PI/2,gold);arrow(3420+t*80%46,1630,0,gold);
 }
 // Load ropes and upper ratchet.
 line('cable',[960,128],[960,82],[580,82],[580,310],[210,310],[210,438]);
 line('cable',[580,310],[1644,310]);
 for(const x of [580,880,1566,1644]){
  line('cable',[x,310],[x,x<1000?y:b]);pulley(x,310,m.travel*4+m.wind/50);
 }
 pulley(580,82,m.wind/50);pulley(960,82,m.wind/50);handle(960,184,m.upper.latch);
 if(m.tie){
  line('cable',[210,476],[210,590],[588,590]);
  clip(192,438,36,44,()=>part(3,210,460));part(13,560,590);
  if(m.wind===210)for(let i=0;i<15;i++)box(238+i*22,462,8,4,red);
 }else if(t-m.tieAt<.62)part(13,560-180*(t-m.tieAt),590+620*(t-m.tieAt)**2);
 line('rail',[1296,154],[3500,154]);
 for(const x of [1296,3500,m.car+30,m.car+290]){
  line('cable',[x,154],[x,374]);
  if(x===1296||x===3500)pulley(x,154);else part(11,x,148);
 }
 line('rail',[3394,154],[3394,338]);part(4,3394,338,true);
 if(m.wind===390&&m.reload<.38)beacon(3358,332,red);
 for(const p of m.bolts){box(p.x,p.y-4,32,8,red);box(p.x,p.y-2,20,4,'#fffabd')}
 if(t-m.flash<.15)beacon(s.heroes[2].x+32,332,gold);
 const pin=360+38*Math.cos(m.crank),pinX=4300+26*Math.sin(m.crank);
 line('rail',[4300,pin],[4300,pin-138]);pulley(4300,360,m.crank);
 box(4264,pin-4,72,8,dark);box(4264,pin-2,72,4,gold);beacon(pinX,pin,gold);
 for(const p of floors(s)){
  if(p.w<2)continue;
  const deep=p.y===1390||p.y===1700&&!p.support||p.y===580;
  drawTerrainSurface(c,{...p,x:q(p.x),y:q(p.y),w:q(p.w)},deep?1920-p.y:p.support?34:48,p.support?6:5,visible);
 }
 for(const j of jets(s))jet(j);
 for(const l of s.level.ladders)if(imageReady(ladder)&&visible(l.x-24,l.top,48,l.bottom-l.top)){
  for(let r=q(l.top);r<q(l.bottom);r+=26){
   const h=Math.min(26,q(l.bottom)-r);
   c.drawImage(ladder,0,0,24,h/2,l.x-24,r,48,h);
  }
 }
 line('pipe',[156,924],[156,980],[396,980],[396,866],[550,866]);
 pulley(466,866,m.brake*7);tread(156,924,m.brake);
 if(m.cut)guard(550,822,86);
 if(!m.cut){
  part(3,550,868);line('cable',[550,900],[730,900]);part(7,730,888);
  guard(550,906-84*m.brake,86);
  arrow(550,878-84*m.brake,-Math.PI/2,gold);
  if(!m.brake)arrow(156,872+t*42%22,Math.PI/2,gold);
 }else if(t-m.cutAt<.57){
  const drop=625*(t-m.cutAt)**2;
  line('cable',[550,900+drop],[730,900+drop]);part(7,730,888+drop);
 }
 if(!m.cut&&m.brake===1)arrow(510,878,0,gold);
 if(m.rope<1)pulley(534,800,m.rope*10);
 part(4,604,366);
 tread(730,y,m.spring/.22);
 if(m.cleared&&!m.locked)arrow(730,y-60+(t*70%40),Math.PI/2,gold);
 if(m.wind===390){
  for(const x of [1248,3550,m.car+210]){
   line('rail',[x,292],[x,374]);part(9,x,276,m.to===3180);
  }
  if(m.car===m.to)arrow(m.car+210,218,m.car===1296?0:Math.PI,gold);
 }
 if(m.winch)winch(m.winch);
 tread(4550,158,m.hatch);
 drawPortal(c,4810,94,88,128,t,ice,s.power);
 // The open throat, drain hinge and two sockets remain visible from the aim inset.
 line('cable',[1644,b+54],[1710,b+54],[1710,b-64]);
 part(5,1605,b+24);handle(1710,b,m.latch);
 if(!m.latch)box(1580,b+24,50,44,dark);
 c.save();c.translate(1576,b+54);c.rotate(m.latch?0:1.26);
 c.fillStyle=m.latch?green:red;c.fillRect(0,0,58,6);c.restore();
 for(let i=0;i<2;i++){
  const x=1588+34*i;
  box(x-14,b+16,28,28,dark);
  if(i<m.count)part(7,x,b+30);
  else {box(x-10,b+36,20,4,'#876747');box(x-4,b+24,8,4,'#876747')}
  beacon(886,950-i*150,m.travel>=i+1?green:dark);
 }
 if(m.locked)part(15,1605,b-56);
 if(!m.locked&&m.cleared){
  const path=trajectory(m),[hit]=path.at(-1),aligned=Math.abs(hit-1605)<=24;
  for(const [x,v] of path)box(x-2,v-2,6,6,fieldAt(m,x,v)==='space'?ice:gold);
  const color=aligned?(m.latch?green:gold):red;
  arrow(hit,b-10,Math.PI/2,color);
  if(m.lastMiss)box(m.lastMiss.x-6,m.lastMiss.y-4,12,6,red);
  if(aligned&&!m.latch)arrow(1710,b-48+8*Math.cos(t*6),Math.PI/2,gold);
 }
 if(m.shot)part(7,m.shot.x,m.shot.y);
 for(const p of m.returning)part(7,p.x,p.y);
 line('rail',[930,1060],[1440,1060]);
 part(14,m.lens,1100);
 if(m.locked){
  for(let i=0;i<4;i++)arrow(1040,998-(t*96+130*i)%520,-Math.PI/2,ice);
 }else{
  for(const side of [-1,1])arrow(m.lens+side*72,1034,side<0?Math.PI:0,ice);
 }
 for(const p of s.shots)if(p.kind==='arrow'){
  const d=Math.sign(p.vx);box(p.x-(d>0?32:0),p.y,32,4,gold);box(p.x-4,p.y-2,8,8,'#fff');
 }
 for(const p of m.shots)box(p.x,p.y,4,4,'#fff');
 for(const item of s.items)drawItemSprite(c,4,item.x,item.y+44,36,36);
 return {ready:variantReady()&&assets.every(imageReady),mechanic:'overload',count:m.count,lens:m.lens};
}

