import {changeForm} from '../../core/crew.js';
import {planClimbs} from '../../core/ladder-context.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';
import {useItem,pickupItem,message} from '../../core/inventory.js';
import {revealMechanism} from '../../core/mechanism.js';
import {prepareTravellers,labels,orchard} from '../echo/travellers.js';

export const forms=[...labels(orchard),['ARC','—']];
export const level={
 name:'ONE MORE THING',mechanic:'nightshift',worldWidth:3320,worldTop:0,worldBottom:1450,deathY:1550,
 subtitle:'“I know it’s late. I just need to get the light in the window right.”',
 story:['“I know it’s late. I just need to get the light in the window right.”'],
 hint:'Collect the stamped tile with Use. As the Lemming at the cracked wall use the item twice. Follow the copper, climb and jump the broken line. Keep the spring depressed while the archer swings the conductor into place.',
 exit:{x:3170,y:1300,w:180},
 floors:[{x:0,y:1300,w:3320}],
 platforms:[{x:1320,y:950,w:272}],
 ladders:[{x:1440,top:950,bottom:1300}]
};
export const rows=Array.from({length:150},(_,i)=>{
 const r=Math.round(103*Math.sqrt(1-((i-74.5)/75)**2))*2;
 return [1100+i*2,762-r,762+r];
});
export const pivot={x:2220,y:650,r:256};
export const wall=896,plate=1768,well=2780;
export const roof=330;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function cue(s,name,x){s.machine.sound={name,x,at:s.time}}
function show(s,kind,x,y,duration=2){
 revealMechanism(s,kind,duration,{x:x-128,y:y-118,width:256,height:236,track:true});
}
function nearSeam(h){return h.form===2&&h.ground&&h.x>=wall-142&&h.x<wall}
export function setup(s){
 s.level=level;s.enemies=[];s.turret=s.crate=false;
 const m=s.machine={press:0,fuse:0,broken:false,age:0,gate:0,contact:0,turn:0,door:0,build:0};
 for(const h of s.heroes)Object.assign(h,{x:184-h.id*58,y:1256,ground:true,form:-1});
 s.itemAction=(type,h,slot)=>{
  if(type!=='jobBomber')return false;
  if(!nearSeam(h)){
   message(s,h.form===2?'Bring the fuse to the glowing crack.':'The green-haired worker can read this stamp.');
   m.preview=null;return true;
  }
  if(m.preview?.slot!==slot){m.preview={slot};message(s,'Five seconds. Use the item again to light it.');return true}
  h.inventory[slot]=null;m.fuse=5;m.preview=null;cue(s,'chain',h.x);return true;
 };
}
export const floors=s=>[...level.floors,...level.platforms,{x:plate-112,y:842+14*s.machine.contact,w:224,support:'spring'}];

function press(s,dt){
 const m=s.machine;
 if(m.press>=1||!m.press&&s.heroes.every(h=>h.x<268))return;
 m.press=Math.min(1,m.press+dt*.65);
 if(m.press===1){
  s.items.push({id:'stamp',type:'jobBomber',x:442,y:1250});
  cue(s,'bash',442);show(s,'model',704,958,2.4);
 }
}
function blow(s,h){
 const m=s.machine;
 m.broken=true;m.spark={x:h.x,y:1210};m.age=0;
 changeForm(s,h,3);h.vx=h.vy=0;h.climbing=false;
 cue(s,'bash',wall);
}
function discharge(s){
 const m=s.machine,p=m.spark;
 p.y=p.flight?roof:650;p.x=p.flight?(p.flight>0?1370:1570):1930;p.flight=0;p.vy=0;
 cue(s,'reflect',p.x);
}
function current(s,keys,dt){
 const m=s.machine,p=m.spark;
 p.trail??=[];
 if(!p.trail.length||Math.hypot(p.trail[0].x-p.x,p.trail[0].y-p.y)>4){
  p.trail.unshift({x:p.x,y:p.y});p.trail.length=Math.min(p.trail.length,9);
 }
 const dx=Number(!!keys.right)-Number(!!keys.left),dy=Number(!!keys.down)-Number(!!keys.up);
 const step=310*dt;
 if(p.flight){
  p.x+=dx*step;p.y+=p.vy*dt+600*dt*dt;p.vy+=1200*dt;
  if(p.y>=roof&&p.vy>0){
   if(p.x>=1550&&p.x<=1768||p.x<=1390&&p.x>=1190){p.y=roof;p.flight=0}
   else discharge(s);
  }
 }else if(p.y>650&&p.x<1190){
  p.x=clamp(p.x+dx*step,754,1190);
 }else if(p.x===1190&&p.y>roof){
  p.y=clamp(p.y+dy*step,roof,1210);
  if(p.y===1210&&dx<0)p.x-=step;
 }else if(p.x===1768&&p.y<650){
  if(p.y===roof&&dx<0)p.x-=step;
  else p.y=clamp(p.y+dy*step,roof,650);
 }else if(p.y===roof&&p.x>=1550){
  p.x=clamp(p.x+dx*step,1550,1768);
  if(keys.jump&&p.x<=1630&&dx<0){p.flight=-1;p.vy=-450}
 }else if(p.x===well){
  if(!m.build)p.y=clamp(p.y+dy*step,650,1204);
  if(p.y===650&&dx<0)p.x-=step;
  if(p.y===1204)m.build=Math.min(1,m.build+dt/.98);
 }else if(p.x<1550){
  if(p.x===1190&&dy>0)p.y+=step;
  else p.x=clamp(p.x+dx*step,1190,1390);
  if(keys.jump&&p.x>=1260){p.flight=1;p.vy=-450}
 }else{
  if(m.turn<1&&p.x>1964&&p.x<2476)discharge(s);
  else{
   const west=p.x<2476;
   p.x=clamp(p.x+dx*step,m.turn===1||west?1768:2476,m.turn===1||!west?well:1964);
   if(p.x===1768&&dy<0)p.y-=step;
  }
 }
 if(p.x>=2476)m.east=true;
 if(!m.live&&p.x===1190){
  m.live=true;m.poweredAt=s.time;cue(s,'lift',1190);show(s,'shutter',1200,1180);
 }
 if(m.build===1){
  m.spark=null;m.restored=true;m.returnedAt=s.time;s.power=true;cue(s,'portal',well);
  Object.assign(s.heroes[2],{x:well,y:1256,prevY:1256,ground:true,vx:0,vy:0});
  changeForm(s,s.heroes[2],-1);show(s,'home',3060,1190);
 }
}
function conductor(s,dt){
 const m=s.machine;
 const pressed=s.heroes.some(h=>h.support==='spring'&&h.ground);
 const previous=m.contact;
 m.contact=clamp(m.contact+(pressed?1:-1)*dt*5,0,1);
 if(previous!==m.contact)for(const h of s.heroes)if(h.support==='spring')h.y=798+14*m.contact;
 if(m.contact===1&&previous<1){cue(s,'chain',plate);show(s,'latch',2220,906)}
 if(m.contact<1&&!m.restored)m.latched=false;
 s.shots=s.shots.filter(p=>{
  if(p.kind!=='arrow')return true;
  if(!m.broken&&p.x>=wall||m.gate<.9&&p.x>=1100)return false;
  if(m.turn===0&&Math.abs(p.y-906)<36&&p.prevX<2184&&p.x>=2184){
   if(m.contact===1){m.latched=true;cue(s,'lift',2220);show(s,'turn',2220,650)}
   else{m.kick=.36;cue(s,'bash',2220);show(s,'spring',plate,870)}
   return false;
  }
  return p.x<3040;
 });
 m.kick=Math.max(0,(m.kick||0)-dt);
 m.turn=clamp(m.turn+(m.latched?1:-1)*dt*1.25,0,1);
 if(m.reveal?.kind==='turn'){
  const angle=Math.PI/2*(1-m.turn*m.turn*(3-2*m.turn));
  m.reveal.focus.x=2220+256*Math.cos(angle)-128;
  m.reveal.focus.y=650+256*Math.sin(angle)-118;
 }
}
export function stepRoom(s,input,dt){
 s.time+=dt;
 const m=s.machine,h=s.heroes[2],active=s.heroes[s.active];
 press(s,dt);
 for(const actor of s.heroes)actor.tool=Math.max(0,(actor.tool||0)-dt);
 if(m.preview&&(active!==h||!nearSeam(h)||m.preview.slot!==h.itemSlot||h.inventory[h.itemSlot]!=='jobBomber'))m.preview=null;
 if(input.interact&&pickupItem(s)&&m.reveal?.kind==='model')m.reveal=null;
 if(input.item)useItem(s);
 if(m.fuse>0){
  m.fuse=Math.max(0,m.fuse-dt);
  if(!m.fuse)blow(s,h);
 }
 if(m.broken)m.age+=dt;
 m.gate=clamp(m.gate+(m.live?dt:0),0,1);
 m.door=clamp(m.door+(m.restored?dt:0),0,1);
 const keys=(m.spark||m.fuse)&&active===h?{}:input;
 prepareTravellers(s,keys,dt,orchard);
 const plans=planClimbs(s,keys,dt);
 const barriers=[{on:!m.broken,x:wall,w:212,top:0},{on:true,x:1100,w:184,top:0,bottom:1300-220*m.gate},
  {on:true,x:3020,w:112,top:0,bottom:1300-218*m.door}];
 integrateMotion(s,floors(s),barriers,dt);
 for(const {h:x,x:u,y} of plans)finishClimb(s,x,u,y,x===active?keys:{});
 for(const hero of s.heroes){
  if(hero===h&&m.spark)continue;
  const b=rows[Math.round((hero.y+10-1100)/2)];
  changeForm(s,hero,b&&hero.x>=b[1]&&hero.x<b[2]?hero.id:-1);
 }
 conductor(s,dt);
 if(m.spark){
  current(s,active===h?input:{},dt);
  if(m.spark)Object.assign(h,{x:m.spark.x,y:m.spark.y-10,ground:false,support:null,vx:0,vy:0});
 }
 s.won=m.door===1&&s.heroes.every(a=>a.x>=3140&&a.ground);
}
