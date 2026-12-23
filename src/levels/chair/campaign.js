import {prepareCrew} from '../../core/crew.js';
import {planClimbs} from '../../core/ladder-context.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';
import {segmentHit} from '../../core/projectile-collision.js';
import {SHIELD} from '../../heroes/hero-geometry.js';
import {revealMechanism} from '../../core/mechanism.js';

export const seat=1500,brake=1180,ground=1300,catchY=ground-44+SHIELD.upTop;
export const level={
 name:'THE FOURTH CHAIR',mechanic:'chair',worldWidth:2940,worldTop:0,worldBottom:1440,deathY:1600,
 subtitle:'“There you are. I’ve been getting this just right.”',
 hint:'Use the fourth chair. Catch its base on the raised shield. Jump from the gallery to hold the brake and shoot the exposed pin from the gallery. Help your friend up and walk together to the quay.',
 platforms:[],exit:{x:2650,y:1300,w:500},floors:[{x:0,y:ground,w:2400},{x:692,y:950,w:322}],
 ladders:[{x:838,top:950,bottom:ground}]
};
export function setup(s){
 s.level=level;s.turret=s.crate=false;s.enemies=[];
 s.machine={phase:'welcome',age:0,bottom:ground,tension:0,cover:0,friend:seat,walk:0,deck:ground,miss:0};
 for(const h of s.heroes)Object.assign(h,{x:212-h.id*64,y:ground-44,ground:true});
}
export const floors=s=>[...level.floors,{x:brake-82,y:834+18*s.machine.tension,w:164,support:'brake'},
 {x:2400,y:s.machine.deck,w:540,support:'quay'}];
const clamp=x=>Math.max(0,Math.min(1,x));
export function ease(t){t=clamp(t);return t*t*(3-2*t)}
export function pin(m){return m.bottom-314}
export function near(h,x){return Math.abs(h.x-x)<112&&h.ground&&h.y===ground-44}
function phase(m,name){m.phase=name;m.age=0}
function cue(s,name,x=seat){s.machine.sound={name,x}}
function show(s,kind,x,y,duration=1.9){
 revealMechanism(s,kind,duration,{x:x-124,y:y-112,width:248,height:224,track:true});
}
function lift(s,dt){
 const m=s.machine,o=s.heroes[2];
 const held=s.heroes.some(h=>h.support==='brake'&&h.ground);
 const last=m.tension;
 m.tension=clamp(m.tension+(held?1:-1)*dt*2);
 for(const h of s.heroes)if(h.support==='brake')h.y=790+18*m.tension;
 if(m.tension===1&&last<1){cue(s,'chain',brake);show(s,'lower',seat,m.bottom-108,4)}
 const supports=o.ground&&o.shieldUp&&o.y===ground-44&&Math.abs(o.x-seat)<64+SHIELD.upWidth/2;
 if(m.phase==='rise'){
  m.bottom=ground-632*ease(m.age/2.7);
  if(m.reveal?.kind==='rise')m.reveal.focus.y=m.bottom-222;
  if(m.age>=2.7){phase(m,'hoist');cue(s,'chain');show(s,'brake',brake,852)}
 }else if(m.phase==='hoist'){
  m.miss=Math.max(0,m.miss-dt);
  const down=m.tension===1&&!m.miss;
  const end=down?(supports?catchY:1266):668;
  const delta=end-m.bottom;
  m.bottom+=Math.sign(delta)*Math.min(Math.abs(delta),dt*Math.min(206,50+Math.abs(delta)*3));
  if(m.reveal?.kind==='lower')m.reveal.focus.y=m.bottom-220;
  if(down&&m.bottom===1266){
   m.miss=2.6;cue(s,'bash');show(s,'catch',seat,1194);
  }
  m.caught=down&&supports&&m.bottom===catchY;
  const old=m.cover;
  m.cover=clamp(m.cover+(m.caught?1:-1)*dt*2.4);
  if(old<1&&m.cover===1){cue(s,'unlock');show(s,'pin',seat,pin(m),3)}
 }else if(m.phase==='free'){
  // The shield bears the cradle until its owner lowers it.
  if((!supports||m.settle)&&m.age>.45)m.settle=(m.settle||0)+dt;
  const elapsed=m.settle||0;
  m.bottom=catchY+(ground-catchY)*ease(elapsed/.72);
  if(elapsed>.72){
   m.friend=seat+84*ease((elapsed-.72)/.82);
   m.walk=m.friend-seat;
  }
  if(elapsed>=1.55){phase(m,'rest');m.reveal=null;cue(s,'chain')}
 }
}
function arrows(s){
 const m=s.machine;
 s.shots=s.shots.filter(p=>{
  if(p.kind!=='arrow'||m.phase!=='hoist')return true;
  if(!segmentHit(p.prevX,p.prevY,p.x,p.y,{x:seat-36,y:pin(m)-36,w:72,h:72}))return true;
  if(m.caught&&m.cover===1){
   phase(m,'free');cue(s,'unlock');show(s,'release',seat,1132,3);
  }else{cue(s,'bash');show(s,'guard',seat,pin(m))}
  return false;
 });
}
function walkHome(s,dt){
 const m=s.machine;
 // He keeps pace with the slowest companion. Stop if the group breaks up.
 const last=Math.min(...s.heroes.map(h=>h.x));
 const aboard=s.heroes.every(h=>h.support==='quay');
 const step=Math.max(0,Math.min(118*dt,(aboard?2500:last-42)-m.friend,2500-m.friend));
 m.walk+=step;m.friend+=step;m.stride=step>0;
 if(m.friend===2500&&aboard){
  phase(m,'dawn');m.reveal=null;s.shots=[];cue(s,'lift',2650);
 }
}
export function stepRoom(s,input,dt){
 const m=s.machine,h=s.heroes[s.active];
 s.time+=dt;m.age+=dt;
 if(m.phase==='dawn'){
  m.deck=ground-760*ease(m.age/5);
  for(const a of s.heroes){
   a.prevX=a.x;a.prevY=a.y;a.animTime+=dt;
   const dx=[2620,2680,2560][a.id]-a.x;
   const step=Math.sign(dx)*Math.min(Math.abs(dx),dt*95);
   a.x+=step;a.y=m.deck-44;a.walk=(a.walk||0)+Math.abs(step)/9;a.vx=step/dt||0;a.face=step<0?-1:1;
   a.shieldUp=false;a.bow=a.swing=a.bash=0;
  }
  if(m.age>16)s.won=true;
  return;
 }
 prepareCrew(s,input,dt);
 const climbs=planClimbs(s,input,dt);
 integrateMotion(s,floors(s),[],dt);
 for(const {h:a,x,y} of climbs)finishClimb(s,a,x,y,a===h?input:{});
 if(input.interact&&near(h,m.phase==='rest'?m.friend:seat)){
  if(m.phase==='welcome'){phase(m,'rise');cue(s,'lift');show(s,'rise',seat,ground-110,3)}
  else if(m.phase==='rest'&&near(h,m.friend)){phase(m,'walk');cue(s,'bell');show(s,'quay',2480,1270)}
 }
 lift(s,dt);arrows(s);
 if(m.phase==='walk')walkHome(s,dt);
}
