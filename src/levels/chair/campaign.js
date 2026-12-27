import {period,volley} from './volley.js';
import {orchard,prepareTravellers} from '../echo/travellers.js';
import {sparkInput,flyArc,launchArc,installBomber,stepBomber,applyForms,press,rebuild} from '../nightshift/campaign.js';
import {planClimbs} from '../../core/ladder-context.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';
import {segmentHit} from '../../core/projectile-collision.js';
import {revealMechanism} from '../../core/mechanism.js';

export const summit=-420;
export const homeAt=24,endAt=54;
export const homeOffset=350;
export function waiting(m){
 if(m.phase!=='dawn')return '';
 if(m.age>=18&&!m.door)return 'MAKE A DOOR';
 if(m.age>=23.96&&!m.entered)return 'WALK HOME';
 return '';
}
export const serveAt=39.85,servedAt=serveAt+.8,takeAt=42.25,toastAt=46.35,setDownAt=48.95;
export const closeCup=t=>t>=41.7&&t<49.85;
export const cupImpact=.58;

const coda=[[19,'wake',2500],[22.2,'lens',2500],[24,'portal',2500],[25.8,'hallCreak',2380],[28,'embers',2310],[servedAt,'hallCups',2420]];
export const seat=1500,brake=1180,ground=1300,dockY=ground-80;
export const chamber=2220,selector=1740,line=648,gap=[1900,2060],bypassTime=12;
export const feedStart=1590,span=selector-feedStart;
export const fallTime=Math.sqrt((ground-16-line)/600);
export function fallenFeed(age){
 if(age<fallTime)return line+600*age*age;
 const t=age-fallTime;
 return ground-16+Math.min(0,t*(600*t-138));
}
// Keep the gap open until the claw reaches the exposed socket.
export function replacementLength(m){
 if(!m.divert)return span;
 return span*clamp((bypassTime-m.divert-.65)/(bypassTime-.65));
}
// A repeat cut can interrupt the return trip. Blend from the claw's last
// contact instead of starting a second approach from its resting position.
export function wireReach(m,t){
 const back=m.rewiredAt==null?0:1-ease(((m.divert?m.cutAt:t)-m.rewiredAt)/.48);
 const approach=m.divert?ease((bypassTime-m.divert)/.65):0;
 return {socket:back*(1-approach),tip:approach};
}
export const pressX=1770,inlet=2000,junction=900,blade=134;
export const contour=Array.from({length:164},(_,i)=>{
 const r=Math.round(73*Math.sqrt(1-((i-81.5)/82)**2))*2;
 return [1038+i*2,inlet-r,inlet+r];
});
export const atInlet=h=>h.form===2&&h.ground&&Math.abs(h.x-inlet)<=84;
export const atSwitch=p=>p&&!p.flight&&Math.abs(p.x-chamber)<=36&&p.y===junction;
export const level={chamber,contour,
 name:'THE FOURTH CHAIR',mechanic:'chair',worldWidth:2940,worldTop:0,worldBottom:1440,deathY:1600,
 subtitle:'There you are. I’ve been getting this just right.',
 hint:'Use the fourth chair. Jump onto the brake. Shoot between the orbs from the ladder gallery. Parry red bolts with the sword. Take the stamp from the press. In the field use Item twice at the crack. Climb to the fork. Arc right, climb past the jaws as they open, then arc left when the red current stops. Beat the last clamp to the cut. Cut power with Use. Jump on the brake to crush the jack, then fire as the orbs part. Retrace the quiet circuit to the fork. Use it to connect the glass and descend to rebuild Olaf.',
 platforms:[],exit:{x:2650,y:1300,w:500},floors:[{x:0,y:ground,w:2400},{x:692,y:950,w:322}],
 ladders:[{x:838,top:950,bottom:ground}]
};
export function setup(s){
 s.level=level;s.turret=s.crate=false;s.enemies=[];
 s.machine={phase:'welcome',cupClock:0,press:0,fuse:0,branch:0,catches:[],age:0,bottom:ground,tension:0,cover:0,friend:seat,walk:0,deck:ground,repair:1,divert:0,feed:0,stand:0,build:0};
 installBomber(s,atInlet);
 for(const h of s.heroes)Object.assign(h,{form:-1,x:212-h.id*64,y:ground-44,ground:true});
}
export const treadY=m=>834+18*m.tension-52*(m.jack||0);
export const floors=s=>[...level.floors,{x:brake-82,y:treadY(s.machine),w:164,support:'brake'},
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
// Dispatch each bench maker once. A failed shot or a second trip on the
// wire reuses the installed mechanism rather than restarting construction.
export const clampX=gap[1]+74;
function fabrication(start,t,flight,duration){
 if(start==null)return {travel:0,built:0};
 const age=t-start;
 return {travel:ease(age/flight),built:clamp((age-flight)/duration)};
}
export const jackJob=(m,t)=>fabrication(m.jackAt,t,1.46,.76);
export const clampJob=(m,t)=>fabrication(m.clampAt,t,.96,.78);

function opposeBrake(s,dt,impact){
 const m=s.machine;
 if(!m.hits||m.phase!=='hoist')return;
 if(m.jack==null&&(m.repair<1||jackJob(m,s.time).built<1))return;
 if(impact&&m.jack>0){
  m.crushed=true;m.stall=8;cue(s,'bash',brake);
 }
 if(!m.divert){
  m.stall=Math.max(0,(m.stall||0)-dt);
  if(!m.stall)m.crushed=false;
 }
 const last=m.jack||0;
 m.jack=clamp(last+dt*(m.crushed?-5:m.divert?0:.48));
 if(!last&&m.jack)show(s,'jack',brake,834,2);
}
function lift(s,dt,impact){
 const m=s.machine,o=s.heroes[2];
 const held=s.heroes.some(h=>h.support==='brake'&&h.ground);
 const last=m.tension;
 m.tension=clamp(m.tension+(held?1:-1)*dt*2);
 opposeBrake(s,dt,impact);
 for(const h of s.heroes)if(h.support==='brake')h.y=treadY(m)-44;
 if(m.tension===1&&last<1){cue(s,'chain',brake);show(s,'lower',seat,m.bottom-108,4)}
 if(m.phase==='rise'){
  m.bottom=ground-632*ease(m.age/2.7);
  if(m.reveal?.kind==='rise')m.reveal.focus.y=m.bottom-222;
  if(m.age>=2.7){phase(m,'hoist');cue(s,'chain');show(s,'brake',brake,852)}
 }else if(m.phase==='hoist'){
  const down=m.tension===1;
  const end=down?dockY-116*(m.jack||0):668;
  const delta=end-m.bottom;
  m.bottom+=Math.sign(delta)*Math.min(Math.abs(delta),dt*Math.min(206,50+Math.abs(delta)*3));
  if(m.reveal?.kind==='lower')m.reveal.focus.y=m.bottom-220;
  const seated=down&&m.bottom===dockY;
  if(seated&&!m.docked)cue(s,'chain');
  m.docked=seated;
  const old=m.cover;
  const open=m.docked&&(!m.hits||m.repair<1||armourOpen(m));
  m.cover=clamp(m.cover+(open?1:-1)*dt*3);
  if(old<1&&m.cover===1&&!m.hits){cue(s,'unlock');show(s,'pin',seat,pin(m),3)}
 }else if(m.phase==='free'){
  if(m.reveal?.kind==='release'){
   m.reveal.focus.y=1020+74*ease(m.age/.66);
   m.reveal.focus.x=seat-124-48*ease(m.age/.52);
  }
  if(m.age>.45)m.settle=(m.settle||0)+dt;
  const elapsed=m.settle||0;
  m.bottom=dockY+(ground-dockY)*ease(elapsed/.72);
  if(elapsed>.72){
   m.friend=seat+84*ease((elapsed-.72)/.82);
   m.walk=m.friend-seat;
  }
  if(elapsed>=1.55){phase(m,'rest');m.reveal=null;cue(s,'chain')}
 }
}
// Cam on the sentry drive. Allow for the arrow's travel through both guards.
function armourOpen(m){
 const phase=m.patrol%period;
 return phase>=.82&&phase<2.28;
}
function arrows(s){
 const m=s.machine;
 s.shots=s.shots.filter(p=>{
  if(p.kind!=='arrow'||m.phase!=='hoist')return true;
  if(!segmentHit(p.prevX,p.prevY,p.x,p.y,{x:seat-36,y:pin(m)-36,w:72,h:72}))return true;
  if(m.docked&&m.cover===1&&m.repair===1){
   m.repair=0;m.breakAt=s.time;m.hits=(m.hits||0)+1;
   m.jackAt??=s.time;
   cue(s,'bash');show(s,'weld',seat,pin(m),2.6);
  }else{cue(s,'bash');show(s,'guard',seat,pin(m))}
  return false;
 });
}
function counter(s,dt){
 const m=s.machine;
 if(!m.hits||m.phase!=='hoist')return;
 if(m.reveal?.kind==='weld')m.reveal.focus.y=pin(m)-112;
 if(m.cutAt!=null&&s.time-m.cutAt>=fallTime&&s.time-dt-m.cutAt<fallTime)cue(s,'bash',feedStart);
 if(m.divert){
  m.divert=Math.max(0,m.divert-dt);
  if(!m.divert){m.stall=0;m.feed=0;m.rewiredAt=s.time;cue(s,'chain',selector);show(s,'rewired',selector,line)}
 }

 if(m.feed===1&&m.divert&&m.repair<1&&m.docked&&m.crushed){
  m.releaseTime=s.time;phase(m,'free');cue(s,'unlock');show(s,'release',seat,1132,3);return;
 }
 if(m.repair<1&&m.feed<1&&s.time-m.breakAt>.45){
  m.repair=clamp(m.repair+dt/1.85);
  if(m.repair===1){
   cue(s,'chain');show(s,'charger',pressX,1192,3);
  }
 }
}
export function socket(p){
 return p&&!p.flight&&p.y===line&&p.x<=selector+38;
}
// Feed around the lift. The lower rail ends at the foot of the press.
// The overhead return crosses its discharge before reaching the old clamp.
export const east=2720,lowerGap=[2320,2480],upperGap=[2450,2610];
export const pressY=(junction+line)/2,coilX=(upperGap[0]+upperGap[1])/2;
export const clampSeconds=.95,relayPeriod=2.9;
export function relayPhase(m,t){
 const live=m.phase==='hoist'&&m.hits&&!m.divert;
 const age=t-(m.clampAt??t);
 // The same cam closes the jaws, then dumps its charge between the coils.
 const a=live?Math.max(0,age)%relayPeriod:0;
 const jaws=ease((a-1.12)/.38)*(1-ease((a-2.13)/.32));
 return {jaws,crush:jaws>.54,warning:ease((a-.72)/.4)*(1-ease((a-2.13)/.32)),
  charge:ease((a-1.03)/.65)*(1-ease((a-2.78)/.12)),hot:a>=1.68&&a<2.82};
}
function crossRelay(s,dx,step,dt,phase){
 const m=s.machine,p=m.spark;
 const lower=p.arc.y===junction;
 const across=p.arc.left===upperGap[0];
 const fromRight=p.flight<0;
 if(across&&phase.hot&&!p.repelled&&Math.abs(p.x-coilX)<=24){
  // An energized curtain pushes the spark back toward its launch lip.
  p.repelled=true;p.vy=Math.min(p.vy,-244);cue(s,'reflect',p.x);
 }
 if(p.repelled){
  dx=fromRight?1:-1;
  step=Math.min(dt*310,Math.abs(p.x-(fromRight?east:chamber)));
 }
 const [left,right]=lower||across?[chamber,east]:[selector,chamber];
 flyArc(s,dx,step,dt,p.arc.y,left,p.arc.left,p.arc.right,right);
 if(!p.flight&&p.repelled){p.repelled=false;p.speed=0}
}
function relay(s,dx,dy,step,dt,phase,jump){
 const m=s.machine,p=m.spark;
 if(m.pistonReturn){
  // Expel along the conductor to the last safe terminal. Holding Up
  // cannot carry the spark through a closing press on the next cycle.
  const y=m.pistonReturn,lip=y===junction?lowerGap[1]:upperGap[1];
  p.speed=0;
  if(p.y!==y)p.y+=Math.sign(y-p.y)*Math.min(Math.abs(y-p.y),dt*570);
  else p.x=Math.max(lip,p.x-dt*570);
  if(p.x===lip)m.pistonReturn=0;
  return;
 }
 if(p.x===east&&(p.y>line&&p.y<junction||p.y===junction&&dy<0||p.y===line&&dy>0)){
  if(p.y===line||p.y===junction)p.enteredAt=p.y;
  p.y=Math.max(line,Math.min(junction,p.y+dy*step));
  if(phase.crush&&Math.abs(p.y-pressY)<=44){
   m.pistonReturn=p.enteredAt;p.speed=0;cue(s,'reflect',p.x);
  }
  return;
 }
 const [a,b]=p.y===junction?lowerGap:upperGap;
 p.x=p.x<=a?Math.max(chamber,Math.min(a,p.x+dx*step)):Math.max(b,Math.min(east,p.x+dx*step));
 if(jump)launchArc(p,dx,a,b);
}
// The insulator closes behind the spark as it approaches the east lip.
// A trapped spark discharges back along the same wire to the elbow.
function insulate(s,p,dt){
 const m=s.machine;
 if(m.phase!=='hoist'||m.divert||p.flight||p.y!==line||p.x<gap[1]){
  m.insulator=0;return false;
 }
 if(m.discharge){
  p.x=Math.min(chamber,p.x+dt*570);
  m.insulator=(chamber-p.x)/(chamber-gap[1]);
  if(p.x===chamber){m.discharge=false;m.insulator=0}
  return true;
 }
 if(p.x>=chamber-12){m.insulator=0;return false}
 if(clampJob(m,s.time).built<1)return false;
 if(!m.insulator)cue(s,'chain',clampX);
 m.insulator=clamp((m.insulator||0)+dt/clampSeconds);
 if(m.insulator<1)return false;
 m.discharge=true;p.speed=0;cue(s,'reflect',p.x);
 return true;
}
function circuit(s,keys,dt){
 const m=s.machine,o=s.heroes[2],p=m.spark;
 if(!p)return;
 const {dx,dy,step}=sparkInput(p,keys,dt);
 const phase=relayPhase(m,s.time);
 if(insulate(s,p,dt)){p.speed=0}
 else if(p.flight)crossRelay(s,dx,step,dt,phase);
 else if(m.routing||atSwitch(p)&&keys.interact&&!m.branch){
  if(!m.routing){m.routing=true;cue(s,'lever',chamber)}
  p.speed=0;
  // The full brass socket is usable. Draw the charge into its pivot
  // before disconnecting the approach wire.
  p.x+=Math.sign(chamber-p.x)*Math.min(310*dt,Math.abs(chamber-p.x));
  if(p.x===chamber)m.branch=clamp(m.branch+dt*1.45);
  if(m.branch===1){m.routing=false;cue(s,'chain',chamber)}
 }else if(p.x>chamber||p.x===chamber&&dx>0&&(p.y===line||atSwitch(p))){
  relay(s,dx,dy,step,dt,phase,keys.jump);
 }else if(p.y>line){
  if(p.y>junction&&p.x!==chamber){
   if(p.y===1210&&p.x!==inlet)p.x+=Math.sign(inlet-p.x)*Math.min(step,Math.abs(inlet-p.x));
   else p.y=Math.max(junction,Math.min(1210,p.y+dy*step));
  }else if(p.y===junction&&p.x!==chamber){
   if(p.x===inlet&&dy>0)p.y+=step;
   else p.x=Math.min(chamber,Math.max(inlet,p.x+dx*step));
  }else{
   if(atSwitch(p)&&dx<0&&!m.branch)p.x-=step;
   else if(m.branch===1&&!m.build)p.y=Math.max(junction,Math.min(1204,p.y+dy*step));
   if(p.y===1204&&(dy>0||m.build))m.build=clamp(m.build+dt/1.65);
  }
 }else{
  const west=p.x<=gap[0];
  p.x=west?Math.max(selector,Math.min(gap[0],p.x+dx*step)):Math.max(gap[1],Math.min(chamber,p.x+dx*step));
  if(keys.jump)launchArc(p,dx,...gap);
  if(keys.interact&&socket(p)&&m.phase==='hoist'&&!m.divert&&m.feed===0){
   m.previousScrap=m.cutAt!=null;m.cutAt=s.time;m.divert=bypassTime;m.feed=1;
   cue(s,'bash',selector);
   if(m.jack)show(s,'jack',brake,834,3);
   else show(s,'exposed',seat,pin(m),2.2);
  }
 }
 Object.assign(o,{x:p.x,y:p.y-10,ground:false,support:null,vx:0,vy:0});
 if(m.build===1){
  rebuild(s,chamber);m.build=0;
  if(m.phase==='hoist')m.rearm=true;
  show(s,'friend',seat,m.phase==='hoist'?pin(m):1210);
 }
}
function walkHome(s,dt){
 const m=s.machine;
 // He keeps pace with the slowest companion. Stop if the group breaks up.
 const last=Math.min(...s.heroes.map(h=>h.x));
 const aboard=s.heroes.every(h=>h.support==='quay');
 const step=Math.max(0,Math.min(118*dt,(aboard?2500:last-42)-m.friend,2500-m.friend));
 m.walk+=step;m.friend+=step;m.stride=step>0;
 if(m.friend===2500&&aboard){
  s.level={...level,worldTop:-1800,worldWidth:3900};phase(m,'dawn');m.reveal=null;s.shots=[];cue(s,'lift',2650);
 }
}
export function stepRoom(s,input,dt){
 const m=s.machine,h=s.heroes[s.active];
 s.time+=dt;m.age+=dt;
 // Interrupt the same unfinished revision while he redirects the makers.
 if(m.phase==='hoist')m.cupClock+=dt*(m.repair<1||m.divert ? .45 : 1+.18*(m.hits||0));
 if(m.phase==='dawn'){
  m.skyTime=(m.skyTime||0)+dt;
  // Hold the script, never the world. A fresh command is needed at each threshold.
  if(waiting(m)){
   if(!m.door)m.age=18;else m.age=23.96;
   if(input.interact||input.jump){
    if(!m.door)m.door=true;else m.entered=true;
   }
  }
  const crossing=m.age>=homeAt;
  const last=m.friend;
  if(crossing)m.friend=Math.max(2500-homeOffset,last-164*dt);
  m.walk+=last-m.friend;
  m.stride=m.friend!==last;
  const places=m.age<19?[2620,2680,2560]:m.age<26?[2650,2720,2580]:[2660,2738,2578];
  m.deck=ground+(summit-ground)*ease(m.age/6);
  for(const a of s.heroes){
   a.prevX=a.x;a.prevY=a.y;a.animTime+=dt;
   const dx=places[a.id]-(crossing?homeOffset:0)-a.x;
   const step=Math.sign(dx)*Math.min(Math.abs(dx),dt*(crossing?158:95));
   a.x+=step;a.y=m.deck-44;a.walk=(a.walk||0)+Math.abs(step)/9;a.vx=step/dt||0;
   const glance=m.age-[.22,.58,0][a.id];
   const watch=glance>30&&glance<36.6||glance>51.5;
   a.face=step?Math.sign(step):watch?1:m.age>24||a.id===2&&m.age>8.65?-1:1;
   a.shieldUp=false;a.bow=a.swing=a.bash=0;
  }
  for(const [at,name,x] of coda)if(m.age>=at&&m.age-dt<at)cue(s,name,x);
  if(m.age>endAt)s.won=true;
  return;
 }
 if(m.phase==='rest'&&near(h,m.friend)&&!m.greeting)m.greeting=s.time;
 if(m.rearm&&m.phase==='hoist'&&!m.divert){
  m.branch=clamp(m.branch-dt*1.45);
  if(!m.branch){
   m.rearm=false;m.resetLift=0;m.recasting=true;m.broken=false;m.press=0;m.blastAt=null;
   cue(s,'chain',pressX);show(s,'charger',pressX,1192);
  }
 }
 if(m.hits&&!m.broken)press(s,dt,pressX);
 if(m.resetLift!=null){
  m.resetLift=clamp((m.resetLift||0)+dt*1.5);
  if(m.resetLift===1){m.delivered=false;m.resetLift=null}
 }
 stepBomber(s,input,dt,atInlet,inlet);
 // Dispatch as the spark reaches the elbow so the wire and the maker
 // come into view together, even after a long pause in the inlet.
 if(m.spark?.y<=junction+54)m.clampAt??=s.time;
 if(m.spark?.x>chamber&&h.id===2){
  const phase=relayPhase(m,s.time),prev=relayPhase(m,s.time-dt);
  if(phase.crush&&!prev.crush)cue(s,'chain',east);
  if(phase.hot&&!prev.hot)cue(s,'sparkArc',coilX);
 }
 const energy=h===s.heroes[2]&&m.spark;
 const keys=energy||h.id===2&&m.fuse?{}:input;
 prepareTravellers(s,keys,dt,orchard);
 const climbs=planClimbs(s,keys,dt);
 const falling=s.heroes.filter(a=>!a.ground&&a.vy>300);
 integrateMotion(s,floors(s),[],dt);
 for(const {h:a,x,y} of climbs)finishClimb(s,a,x,y,a===h?input:{});
 applyForms(s,m.hits&&!m.broken?contour:null);
 if(!energy&&input.interact&&near(h,m.phase==='rest'?m.friend:seat)){
  if(m.phase==='welcome'){m.knocker=h.id;phase(m,'rise');cue(s,'lift');show(s,'rise',seat,ground-110,3)}
  else if(m.phase==='rest'&&near(h,m.friend)){phase(m,'walk');cue(s,'bell');show(s,'quay',2480,1270)}
 }
 circuit(s,energy?input:{},dt);
 // The trap disengages immediately on escape, but the jaws need time to slide back.
 m.jaws=Math.max(m.insulator||0,(m.jaws||0)-dt*3.4);
 lift(s,dt,falling.some(a=>a.support==='brake'));
 // The two floor jacks rise into the cleared space and retract with the load.
 m.stand=clamp((ground-m.bottom)/(ground-dockY));
 if(m.phase==='hoist')volley(s,dt,pin(m));
 arrows(s);counter(s,dt);
 if(m.reveal?.kind==='jack'&&h.id===0&&Math.abs(h.x-brake)<150)m.reveal=null;
 if(m.phase==='free')s.shots=s.shots.filter(p=>p.kind!=='bolt');
 const aiming=m.phase==='hoist'&&m.docked&&m.repair===1&&h.id===1&&h.ground&&h.y===906;
 if(aiming&&(!m.reveal||['pin','exposed','lower','jack'].includes(m.reveal.kind)||s.time>=m.reveal.start+m.reveal.duration||m.reveal.kind==='aim')){
  if(m.reveal?.kind!=='aim'){
   revealMechanism(s,'aim',1,{x:1290,y:pin(m)-114,width:294,height:228,track:true});
   m.reveal.keepRightClear=true;
  }
  m.reveal.duration=s.time-m.reveal.start+1;
 }else if(!aiming&&m.reveal?.kind==='aim')m.reveal=null;
 if(m.phase==='walk')walkHome(s,dt);
}
