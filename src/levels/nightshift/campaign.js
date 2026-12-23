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
 hint:'Collect the stamped tile with Use. As the Lemming at the cracked wall use the item twice. Use the shutter terminal and arc the gap. Jump onto the lowered lift. Use its motor and hold Up to dock the loaded spring. Shoot the target, cross, then divert the workshop feed.',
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
export const roof=330,travel=164;
export const deck=m=>936-travel*m.lift+14*m.contact;
export const docked=m=>m.lift===1&&m.contact===1;
export function terminal(m){
 const p=m.spark;
 if(!p||p.flight||m.build)return;
 if(!m.live&&Math.hypot(p.x-1190,p.y-1210)<=38)return 'shutter';
 if(Math.hypot(p.x-plate,p.y-650)<=38)return 'hoist';
 if(p.y===650&&Math.abs(p.x-well)<=38)return 'feed';
}
function operate(s,keys,dt){
 const m=s.machine,device=terminal(m);
 if(keys.interact&&device){
  if(device==='shutter'){
   m.live=true;m.poweredAt=s.time;cue(s,'lift',1190);show(s,'shutter',1200,1180);
  }else if(device==='feed'){
   m.cutoff=!m.cutoff;cue(s,'lever',well);show(s,'model',704,958,2.4);
  }else{
   m.driving=!m.driving;m.moving=false;m.releaseReady=false;cue(s,'chain',plate);
   if(m.driving)show(s,'hoist',plate,deck(m),2);
  }
 }
 if(!m.driving)return false;
 if(!keys.left&&!keys.right)m.releaseReady=true;
 else if(m.releaseReady){m.driving=false;m.moving=false;return false}
 const old=m.lift;
 m.lift=clamp(old+((keys.up?1:0)-(keys.down?1:0))*dt*.68,0,1);
 if(old!==m.lift){
  if(!m.moving)cue(s,'lift',plate);
  if(m.lift===0||m.lift===1)cue(s,'chain',plate);
  if(m.reveal?.kind==='hoist'&&s.time-m.reveal.start<1.5)m.reveal.focus.y=deck(m)-118;
  else show(s,'hoist',plate,deck(m),1.7);
 }
 m.moving=old!==m.lift;
 return true;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function cue(s,name,x){s.machine.sound={name,x,at:s.time}}
function show(s,kind,x,y,duration=2){
 revealMechanism(s,kind,duration,{x:x-128,y:y-118,width:256,height:236,track:true});
}
export function installBomber(s,nearSeam){
 const m=s.machine;
 s.itemAction=(type,h,slot)=>{
  if(type!=='jobBomber')return false;
  if(!nearSeam(h)){
   message(s,h.form===2?'Bring the fuse to the glowing crack.':'The green-haired worker can read this stamp.');
   m.preview=null;return true;
  }
  if(m.preview?.slot!==slot){m.preview={slot};message(s,'Five seconds. Use the item again to light it.');return true}
  h.inventory[slot]=null;h.vx=0;h.moveX=0;m.fuse=5;m.preview=null;cue(s,'chain',h.x);return true;
 };
}
export function stepBomber(s,input,dt,nearSeam,source){
 const m=s.machine,h=s.heroes[2],active=s.heroes[s.active];
 if(m.preview&&(active!==h||!nearSeam(h)||m.preview.slot!==h.itemSlot||h.inventory[h.itemSlot]!=='jobBomber'))m.preview=null;
 if(input.interact&&!(active===h&&m.spark)&&pickupItem(s)&&m.reveal?.kind==='model')m.reveal=null;
 if(input.item)useItem(s);
 if(m.fuse>0){
  m.fuse=Math.max(0,m.fuse-dt);
  if(!m.fuse)blow(s,h,source);
 }
}
export function applyForms(s,rows){
 const m=s.machine,h=s.heroes[2];
 for(const hero of s.heroes){
  if(hero===h&&m.spark)continue;
  const b=rows?.[Math.round((hero.y+10-rows[0][0])/2)];
  changeForm(s,hero,b&&hero.x>=b[1]&&hero.x<b[2]?hero.id:-1);
 }
}
export function rebuild(s,x){
 const h=s.heroes[2];
 s.machine.spark=null;s.machine.delivered=true;
 Object.assign(h,{x,y:1256,prevX:x,prevY:1256,ground:true,support:null,vx:0,vy:0});
 changeForm(s,h,-1);cue(s,'portal',x);
}
function nearSeam(h){return h.form===2&&h.ground&&h.x>=wall-142&&h.x<wall}
export function setup(s){
 s.level=level;s.enemies=[];s.turret=s.crate=false;
 const m=s.machine={kick:0,press:0,fuse:0,broken:false,age:0,gate:0,lift:0,feed:0,contact:0,turn:0,door:0,build:0};
 for(const h of s.heroes)Object.assign(h,{x:184-h.id*58,y:1256,ground:true,form:-1});
 installBomber(s,nearSeam);
}
export const floors=s=>[...level.floors,...level.platforms,{x:plate-112,y:deck(s.machine),w:224,support:'spring'}];

export function press(s,dt,x){
 const m=s.machine;
 if(m.press>=1)return;
 m.press=Math.min(1,m.press+dt*.65);
 if(m.press===1){
  s.items.push({id:'stamp',type:'jobBomber',x,y:1250});
  cue(s,'bash',x);return true;
 }
}
function blow(s,h,source){
 const m=s.machine;
 m.broken=true;m.spark={x:h.x,y:1210,birthX:h.x,birthY:h.y+14};m.blastAt=s.time;
 changeForm(s,h,3);h.vx=h.vy=0;h.climbing=false;
 cue(s,'bash',source);
}
function discharge(s){
 const p=s.machine.spark;
 p.y=650;p.x=1930;p.trail=[];p.speed=0;
 cue(s,'reflect',p.x);
}
// Wire travel, arc ballistics, and local retry are identical on every circuit.
export function sparkInput(p,keys,dt){
 p.clock=(p.clock||0)+dt;
 p.trail??=[];
 while(p.trail.length&&p.clock-p.trail.at(-1).at>.24)p.trail.pop();
 if(!p.trail.length||Math.hypot(p.trail[0].x-p.x,p.trail[0].y-p.y)>4){
  p.trail.unshift({x:p.x,y:p.y,at:p.clock});p.trail.length=Math.min(p.trail.length,18);
 }
 const dx=Number(!!keys.right)-Number(!!keys.left),dy=Number(!!keys.down)-Number(!!keys.up);
 // Keep direction discrete for junction selection. Coast along the last
 // conductor on release, brake before reversing, and turn at elbows.
 const reversing=dx*p.dirX<0||dy*p.dirY<0;
 const target=(dx||dy)&&!reversing?310:0;
 const limit=dt*(reversing?3700:target?1850:2400);
 const speed=p.speed||0;
 p.speed=speed+Math.max(-limit,Math.min(limit,target-speed));
 if(!p.speed||target){p.dirX=dx;p.dirY=dy}
 return {dx:p.dirX||0,dy:p.dirY||0,step:p.speed*dt};
}
export function flyArc(s,dx,step,dt,y,left,start,end,right){
 const p=s.machine.spark;
 p.x+=dx*step;p.y+=p.vy*dt+600*dt*dt;p.vy+=1200*dt;
 if(p.y<y||p.vy<=0)return;
 if(!(p.x>=end&&p.x<=right||p.x<=start&&p.x>=left)){
  p.x=p.flight>0?start-20:end+20;p.trail=[];p.speed=0;
  cue(s,'reflect',p.x);
 }
 p.y=y;p.flight=0;p.vy=0;
}
export function launchArc(p,dx,left,right){
 const direction=p.x<=left?1:-1;
 if(dx===-direction||Math.abs(p.x-(direction===1?left:right))>80)return;
 p.flight=direction;p.vy=-450;p.arc={left,right,y:p.y};
}
function current(s,keys,dt){
 const m=s.machine,p=m.spark;
 const {dx,dy,step}=sparkInput(p,keys,dt);
 if(operate(s,keys,dt))return;
 if(p.flight){
  flyArc(s,dx,step,dt,roof,1190,1390,1550,1768);
 }else if(p.y>650&&p.x<1190){
  p.x=clamp(p.x+(m.live&&dy<0&&p.x>=1152&&!dx?1:dx)*step,754,1190);
 }else if(p.x===1190&&p.y>roof){
  if(m.live)p.y=clamp(p.y+dy*step,roof,1210);
  if(p.y===1210&&dx<0)p.x-=step;
 }else if(p.x===1768&&p.y<650){
  if(p.y===roof&&dx<0)p.x-=step;
  else p.y=clamp(p.y+(dx>0&&p.y>=612&&!dy?1:dy)*step,roof,650);
 }else if(p.y===roof&&p.x>=1550){
  p.x=clamp(p.x+dx*step,1550,1768);
  if(keys.jump)launchArc(p,dx,1390,1550);
 }else if(p.x===well){
  if(m.cutoff&&m.feed===1&&!m.build)p.y=clamp(p.y+dy*step,650,1204);
  if(p.y===650&&dx<0)p.x-=step;
  if(p.y===1204)m.build=Math.min(1,m.build+dt/.98);
 }else if(p.x<1550){
  if(p.x===1190&&dy>0)p.y+=step;
  else p.x=clamp(p.x+dx*step,1190,1390);
  if(keys.jump)launchArc(p,dx,1390,1550);
 }else{
  if((m.turn<1||!docked(m))&&p.x>1964&&p.x<2476)discharge(s);
  else{
   if(!dx&&dy>0&&p.x>=well-38&&m.feed===1){p.x=Math.min(well,p.x+step);return}
   const west=p.x<2476;
   p.x=clamp(p.x+dx*step,m.turn===1||west?1768:2476,m.turn===1||!west?well:1964);
   if(p.x===1768&&dy<0)p.y-=step;
  }
 }
 if(p.x>=2476)m.east=true;

 if(m.build===1){
  rebuild(s,well);m.restored=true;m.returnedAt=s.time;s.power=true;show(s,'home',3060,1190);
 }
}
function conductor(s,dt){
 const m=s.machine;
 const pressed=s.heroes.some(h=>h.support==='spring'&&h.ground);
 const connected=m.wasDocked;
 m.contact=clamp(m.contact+(pressed?1:-1)*dt*5,0,1);
 for(const h of s.heroes)if(h.support==='spring')h.y=deck(m)-44;
 m.wasDocked=docked(m);
 if(m.wasDocked&&!connected){cue(s,'chain',plate);show(s,'latch',2220,906)}
 if(!docked(m)&&!m.restored)m.latched=false;
 s.shots=s.shots.filter(p=>{
  if(p.kind!=='arrow')return true;
  if(!m.broken&&p.x>=wall||m.gate<.9&&p.x>=1100)return false;
  if(m.turn===0&&Math.abs(p.y-906)<36&&p.prevX<2184&&p.x>=2184){
   if(docked(m)){m.latched=true;cue(s,'lift',2220);show(s,'turn',2220,650)}
   else{m.kick=.36;cue(s,'bash',2220);show(s,'spring',plate,deck(m))}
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
 if((m.press||s.heroes.some(a=>a.x>=268))&&press(s,dt,442))show(s,'model',704,958,2.4);
 for(const actor of s.heroes)actor.tool=Math.max(0,(actor.tool||0)-dt);
 stepBomber(s,input,dt,nearSeam,wall);
 if(m.broken)m.age+=dt;
 m.gate=clamp(m.gate+(m.live?dt:0),0,1);
 m.feed=clamp(m.feed+(m.cutoff?1:-1)*dt*1.5,0,1);
 m.inspection=(m.inspection||0)+dt*(1-m.feed);
 m.door=clamp(m.door+(m.restored?dt:0),0,1);
 const keys=(m.spark||m.fuse)&&active===h?{}:input;
 prepareTravellers(s,keys,dt,orchard);
 const plans=planClimbs(s,keys,dt);
 const barriers=[{on:!m.broken,x:wall,w:212,top:0},{on:true,x:1100,w:184,top:0,bottom:1300-220*m.gate},
  {on:true,x:3020,w:112,top:0,bottom:1300-218*m.door}];
 integrateMotion(s,floors(s),barriers,dt);
 for(const {h:x,x:u,y} of plans)finishClimb(s,x,u,y,x===active?keys:{});
 applyForms(s,rows);
 if(m.spark){
  current(s,active===h?input:{},dt);
  if(m.spark)Object.assign(h,{x:m.spark.x,y:m.spark.y-10,ground:false,support:null,vx:0,vy:0});
 }
 conductor(s,dt);
 s.won=m.door===1&&s.heroes.every(a=>a.x>=3140&&a.ground);
}
