import {shop,startWorks,worksFloors,access,moveWorks,hazards,pitWall,divider} from './foundry.js';
import {advance,steerSaucer,steerShip,forms,names} from '../observatory/campaign.js';
import {prepareTravellers,labels,echoes} from '../echo/travellers.js';
import {grip} from '../echo/gardens.js';
import {changeForm} from '../../core/crew.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';
import {planClimb} from '../../core/ladder-context.js';

export const trial=typeof location!=='undefined'&&new URLSearchParams(location.search).get('overload')==='1';
const cast=echoes[1];
const gardenActions=labels(cast);
export const actions=h=>h.field==='space'?forms[h.id]:gardenActions[h.form];
export const guestNames=h=>h.field==='space'?names:['PRINCE','DIZZY','LEMMING'];
// A field is a volume. The occupant only determines which member of its cast appears.
export function fields(m){
 return [
  ['garden',1920,484,1096,980],['garden',3780,40,910,650],
  ['garden',650,490,260,610],['garden',1480,580,450,520],
  ['garden',912,48,404,352],
  ['space',m.lens-150,400,300,460+150*m.rope],['space',930,1010,510,50]
 ];
}
export function fieldAt(m,x,y){
 return fields(m).find(([,l,t,w,h])=>x>=l&&x<l+w&&y>=t&&y<t+h)?.[0]??null;
}
const floor=1100;
export const level={name:'PATTERN OVERLOAD',mechanic:'overload',echo:1,
 subtitle:'Below the casting line, a jammed return. Above it, the last freight car.',
 hint:'Raise the shield to reach the chain brake. Shoot the sling from the service ladder. Tumble over the furnaces to the east and shoot the deep return rope. Ride the counterweight home. Hang from the drain handle, slide the lens under the shot, then tumble onto the brass tread. Watch where the second shot lands. Board by the unrolling ladder. Fly through the top of the well to the second handle. Cut the red tie from the rising carriage. Board the high car with Olaf facing the bolts. Tumble onto the final tread.',
 worldWidth:5100,worldTop:0,worldBottom:1900,deathY:1820,
 floors:[{x:0,y:floor,w:2030}],platforms:[...shop,{x:70,y:924,w:184,support:'brake'},{x:424,y:924,w:84},
 {x:270,y:800,w:310},{x:270,y:410,w:310},{x:880,y:374,w:416}],exit:{x:4810,y:158,w:200}};
export function foundryHint(s){
 const m=s.machine;
 if(!m.cut)return m.brake?'Climb the service ladder and shoot the exposed red sling.':'Use Olaf’s raised shield to jump onto the high brass brake at the left.';
 if(!m.cleared)return 'Tumble east across the burners. Shoot the red cord beneath the jammed return pipe.';
 if(m.chain<1)return 'Ride the platform under the chain. It draws a walkway back to the launcher.';
 if(!m.locked){
  if(!m.latch)return 'The catcher leaks. Jump with the Prince to hang from the brass grip on its right.';
  const hit=trajectory(m).at(-1)[0];
  if(Math.abs(hit-1605)>24)return 'Move the saucer along the low star strip until the predicted landing turns green.';
  return 'Tumble onto the spring below the cannon. Each brass ball lowers the catcher.';
 }
 if(m.wind<390){
  if(!m.upper.latch)return 'Board the lift with two. Launch the ship straight up through the well to reach the high grip.';
  return 'Stand on the raised shield on the lift and shoot left at the red tie.';
 }
 if(m.winch?.phase==='loose')return 'Jump onto the spring in the car before the makers finish the new rope.';
 if(m.winch?.phase==='pull'||m.winch?.phase==='printing')return 'Guard the front. Shoot the red rope behind the car, then jump on the spring.';
 if(m.station<3)return 'Put Olaf at the front with his shield facing right. Use the lever in the car.';
 return m.landed?'Climb the last ladder and gather at the portal.':'Jump past the burners and land hard on the brass tread to lower the ladder.';
}

export function setup(s){
 s.level={...level,ladders:[]};s.items=[];s.enemies=[];s.shots=[];s.turret=s.crate=false;
 s.machine={...startWorks(),shots:[],brake:0,cut:false,wind:0,upper:{latch:false},tie:true,lens:1080,count:0,travel:0,latch:false,locked:false,returning:[],misses:0,
  demo:0,spring:0,release:false,rope:0};
 for(const h of s.heroes)Object.assign(h,{x:304+h.id*66,angle:0,field:null,form:-1,y:floor-44,ground:true,tool:0});
}
// Rebuild from stable machinery detents only. Never revive into live hazards.
export function retryFoundry(s,station){
 if(!station||s.level.mechanic!=='overload')return;
 const m=s.machine;
 Object.assign(m,{station,brake:1,cut:true,cutAt:-1,cleared:true,demo:1,chain:1});
 if(station===1)return;
 const car=station===2?1296:3180;
 Object.assign(m,{wind:390,travel:2,locked:true,release:true,tie:false,tieAt:-1,rope:1,escape:1,car,to:car,ejected:station>=3});
 for(const h of s.heroes)Object.assign(h,{x:car+80+80*h.id,y:330,support:'train',face:1});
}
export const rim=m=>890+70*Math.min(m.travel,1.6);
export const deck=m=>floor-150*m.travel-m.wind;
export const floors=s=>[...s.level.floors,...s.level.platforms,...worksFloors(s.machine),{x:580,w:300,y:deck(s.machine),support:'load'}];
const approach=(v,t,d)=>v+Math.max(-d,Math.min(d,t-v));
const round=()=>({x:640,y:360,vx:900,vy:0});
function fly(p,m,dt){
 advance(p,m,dt,(x,y)=>fieldAt(m,x,y)==='space');
}
export function trajectory(m){
 const p=round(),path=[];
 for(let i=0;p.y<rim(m);i++){
  if(i%5===0)path.push([p.x,p.y]);
  const {x,y}=p;fly(p,m,1/120);
  if(p.y>=rim(m))path.push([x+(p.x-x)*(rim(m)-y)/(p.y-y),rim(m)]);
 }
 return path;
}
function strike(m){
 if(!m.cleared||m.shot||m.locked||m.spring>0||m.travel!==m.count)return;
 m.shot=round();m.spring=.22;
}
function spill(m){
 for(let i=0;i<m.count;i++)m.returning.push({x:1594+i*22,y:rim(m)+30,vy:0});
 m.count=0;
}
function feed(m,dt){
 const p=m.shot;
 if(p){
  const x=p.x,y=p.y;
  fly(p,m,dt);
  if(y<rim(m)&&p.y>=rim(m)){
   const hit=x+(p.x-x)*(rim(m)-y)/(p.y-y);
   if(Math.abs(hit-1605)<=24&&m.latch){m.count++;m.shot=null;m.lastMiss=null}
   else {m.misses++;m.lastMiss={x:hit,y:rim(m)}}
  }
  if(p.y>=floor-10){m.returning.push(p);m.shot=null}
 }
 for(const b of m.returning){
  if(b.y<floor+32){b.vy+=1250*dt;b.y=Math.min(floor+32,b.y+b.vy*dt)}
  else b.x-=420*dt;
 }
 m.returning=m.returning.filter(b=>b.x>640);
}
export function stepRoom(s,input,dt){
 const m=s.machine,[prince,,pilot]=s.heroes,a=s.heroes[s.active];
 if(m.reveal?.kind==='tie'&&(!m.tie||m.wind<210))m.reveal=null;
 if(m.reveal?.kind==='aim'&&(s.active===0||pilot.field!=='space'))m.reveal=null;
 s.time+=dt;moveWorks(s,input,dt);
 const before=deck(m);
 if(!m.latch&&!m.locked&&m.count)spill(m);
 m.travel=approach(m.travel,m.locked?2:m.count,dt*1.12);
 if(m.travel===2&&!m.locked){
  m.locked=true;
  // The ratchet now bears the weight. Unhooking the drain returns both rounds.
 }
 if(m.locked&&!m.latch&&m.count)spill(m);
 m.spring=Math.max(0,m.spring-dt);
 const pressed=s.heroes.some(h=>h.support==='brake');
 m.brake=approach(m.brake,pressed||m.cut?1:0,dt*1.25);
 if(m.locked&&m.rope===1){
  const target=m.upper.latch||m.wind===390?(m.tie?210:390):0;
  m.wind=approach(m.wind,target,dt*104);
 }
 if(m.cleared&&m.demo<1){
  m.demo=Math.min(1,m.demo+dt*1.98);
  if(m.demo===1)strike(m);
 }
 if(m.locked)m.release=true;
 if(m.release)m.rope=Math.min(1,m.rope+dt*1.4);
 s.level.ladders=[...access(m),{x:1040,top:1050,bottom:1100}];
 if(m.brake>0)s.level.ladders.push({x:466,top:924,bottom:924+176*m.brake});
 if(m.rope)s.level.ladders.push({x:534,top:800,bottom:800+300*m.rope});
 if(m.wind===390){
  m.escape=Math.min(1,(m.escape||0)+dt*.85);
  s.level.ladders.push({x:534,top:410,bottom:410+390*m.escape});
 }
 for(const h of s.heroes)if(h.support==='load'||h.support===2&&pilot.support==='load')h.y+=deck(m)-before;
 const old=s.heroes.map(h=>({vx:h.vx,vy:h.vy}));
 prepareTravellers(s,input,dt,a.field==='space'?[]:cast);
 const climbs=s.heroes.map(h=>planClimb(s,h,input,dt,h.field!=='space'||h.form===1)).filter(Boolean);
 for(const h of s.heroes){
  if(h.hanging)h.moveX=0;
  if(h.field!=='space'||h.climbing)continue;
  const keys=h===a?input:{},v=old[h.id];
  if(h.form===0)steerShip(s,h,v,keys,dt);
  if(h.form===1){h.vx=v.vx;h.moveX=v.vx*dt;h.vy=v.vy-1250*dt}
  if(h.form===2){
   steerSaucer(h,v.vx,Number(!!keys.right)-Number(!!keys.left),dt);
   if(keys.jump)h.lowering=true;
   if(h.lowering)h.vy+=180;
  }
 }
 const falling=s.heroes.map(h=>h.vy);
 integrateMotion(s,floors(s),[pitWall,divider(m)],dt);
 for(const {h,x,y} of climbs)finishClimb(s,h,x,y,input);
 for(const h of s.heroes){
  if(h.y<8){h.y=8;h.vy=Math.max(0,h.vy)}
  const zone=fieldAt(m,h.x,h.y+22);
  if(zone!==h.field){
   changeForm(s,h,-1);h.field=zone;h.lowering=false;
   if(zone)changeForm(s,h,h.id);
   if(zone==='space'&&!h.climbing){if(h.form===2)h.vy=0;h.support=null;h.ground=false}
  }
  if(h.support==='load'&&Math.abs(h.x-730)<64&&falling[h.id]>310)strike(m);
 }
 if(prince.field==='garden'){
  const high=prince.y<400;
  grip(prince,high?m.upper:m,a===prince?input:{},dt,high?960:1710,high?184:rim(m),false);
 }
 // Only actual arrows intersect the two lengths of rope. A missed shot leaves the room.
 for(const shot of s.shots)if(shot.kind==='arrow'){
  const crosses=x=>(shot.prevX-x)*(shot.x-x)<=0;
  if(!m.cut&&crosses(550)&&shot.y>=840&&shot.y<=900){
   shot.life=0;
   if(shot.y>906-84*m.brake){m.cut=true;m.cutAt=s.time}
  }
  if(m.tie&&crosses(210)&&shot.y>=438&&shot.y<=482){m.tie=false;m.tieAt=s.time;shot.life=0}
 }
 for(const shot of m.shots)advance(shot,m,dt,(x,y)=>fieldAt(m,x,y)==='space');
 m.shots=m.shots.filter(p=>p.x>0&&p.y>0&&p.x<5100&&p.y<1800);
 const carrying=pilot.field==='space'&&pilot.y+22>=1010&&Math.abs(pilot.x-m.lens)<76;
 m.lens=approach(m.lens,carrying?Math.min(1384,Math.max(1080,pilot.x)):1080,dt*(carrying?320:150));
 feed(m,dt);hazards(s,dt,falling);
 s.power=m.wind===390&&m.hatch===1;
 s.won=!s.failed&&s.power&&s.heroes.every(h=>h.ground&&Math.abs(h.x-4810)<95&&Math.abs(h.y+44-158)<3);
}
