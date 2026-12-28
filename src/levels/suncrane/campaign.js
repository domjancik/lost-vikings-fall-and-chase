import {prepareCrew} from '../../core/crew.js';
import {planClimbs} from '../../core/ladder-context.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';
import {revealMechanism} from '../../core/mechanism.js';
export const axle=826;
export const calls=[[.52,2258,'pipeNear'],[.96,2384,'pipeMiddle'],[1.53,2510,'pipeFar'],[3.84,2910,'pipeAnswer']];
// The high projection overlaps the trolley route. The creature becomes
// current across this contour before meeting the matching empty socket.
export const halo=Array.from({length:236},(_,i)=>{
 const r=2*Math.round(181*Math.sqrt(1-((i-117.5)/118)**2));
 return [208+i*2,2288-r,2288+r];
});
export const level={
 name:'THE UNFINISHED KINGDOM',mechanic:'suncrane',worldWidth:3072,worldTop:0,worldBottom:1460,deathY:1600,
 subtitle:'Two sets of wings. A little voice inside the scaffolding.',
 story:['Two sets of wings. A little voice inside the scaffolding.'],
 hint:'Jump across to the high ladder. Run right in the wheel until the basket clears the organ. Left lowers it. Stay planted while Olaf pushes the cart under the bird. Shoot the red sling from the gallery. Push under the arch, then raise the cage to the hollow eagle. Jump out to release.',
 floors:[{x:0,y:1300,w:3072}],
 platforms:[{x:54,y:840,w:396},{x:530,y:760,w:158},{x:494,y:400,w:230},
  {x:724,y:400,w:204,support:'winch'},{x:928,y:400,w:90}],
 ladders:[{x:324,top:840,bottom:1300},{x:604,top:400,bottom:760}],
 exit:{x:2900,y:1300,w:190}
};
export const source=1320, dock=2340, top=480, low=1080;
export const stops=[{left:1500,right:1620,top:180,bottom:830},{left:2010,right:2200,top:774,bottom:1100}];
export const foot={left:1190,right:1280,top:1150,bottom:1230};
// A loading beam over the start bay keeps the open cage under the tether.
// Its end lies beyond the instrument so the two guides cannot trap a cart.
export const lintel={left:960,right:1450,top:690,bottom:830};
const limits=[...stops,foot,lintel];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function setup(s){
 s.level=level;s.enemies=[];s.turret=s.crate=false;
 s.machine={x:1060,y:low,spirit:'bound',birdY:872,vy:0,lid:1,transfer:0,lift:0,gate:0};
 for(const h of s.heroes)Object.assign(h,{x:200-60*h.id,y:1256,ground:true,form:-1});
}
export const floors=()=>[...level.floors,...level.platforms];
function cue(s,name,x,y){s.machine.sound={name,x,y,at:s.time}}
function show(s,kind,x,y,duration){
 revealMechanism(s,kind,duration,{x:x-130,y:y-122,width:260,height:244,track:true});
}
// The hook is behind the masonry. Only the basket in front of it needs clearance.
function slide(m,axis,d){
 const before=m[axis];
 m[axis]=axis==='x'?clamp(m.x+d,1060,dock):clamp(m.y+d,top,low);
 for(const a of limits){
  if(m.x+70<=a.left||m.x-70>=a.right||m.y-116>=a.bottom||m.y+116<=a.top)continue;
  m[axis]=axis==='x'?(d>0?a.left-70:a.right+70):(d>0?a.top-116:a.bottom+116);
 }
 return m[axis]-before;
}
function drive(s,input,dt){
 const m=s.machine,[e,,o]=s.heroes;
 // The return weight keeps pulling unless the forward shield is bracing the handle.
 const locked=m.spirit==='docking',dir=Number(!!input.right)-Number(!!input.left);
 let moving=false,blocked=false;
 const brace=o.ground&&o.y===1256&&!o.shieldUp&&o.face===1&&Math.abs(m.x-o.x-144)<9;
 if(!locked&&!brace&&m.x>1060){
  m.recoil=Math.min(84,(m.recoil||0)+320*dt);
  slide(m,'x',-m.recoil*dt);
 }else m.recoil=0;
 if(!locked&&s.active===2&&o.ground&&o.y===1256&&!o.shieldUp&&dir&&o.moveX*dir>0){
  const room=(m.x-o.x)*dir-144;
  if(room>=-8&&room<=Math.abs(o.moveX)){
   const amount=slide(m,'x',o.moveX-dir*room);
   o.moveX=dir*room+amount;
   moving=true;blocked=!amount;
   if(blocked)o.vx=0;
  }
 }
 // A runner crossing the low point puts weight on the tread. Jumping
 // clears the pawl. A stationary runner holds tension during a swap.
 if(locked||!e.ground||e.support!=='winch')m.runner=false;
 else if(!m.runner&&e.moveX&&(e.x-axle)*(e.x+e.moveX-axle)<=0){m.runner=true;cue(s,'lever',axle,400)}
 if(!locked&&m.y<low&&!m.runner){
  m.fall=Math.min(180,(m.fall||0)+320*dt);
  slide(m,'y',m.fall*dt);
 }else m.fall=0;
 m.winding=false;
 if(m.runner){
  const distance=s.active===0?e.moveX:0;
  e.moveX=axle-e.x;
  if(distance){
   const amount=slide(m,'y',-distance);
   moving=true;blocked=!amount;
   m.winding=true;
   if(!blocked)e.walk=(e.walk||0)+Math.abs(amount)/9;
   else e.vx=0;
  }
 }
 if(moving&&!locked){
  if(blocked)m.contact=m.winding?[m.x,m.y-dir*112]:[m.x+dir*68,m.x===foot.left-70?foot.top:m.y];
  if(blocked&&!m.blocked)cue(s,'clang',m.x,m.y);
  if(m.driver!==s.active||m.reveal?.kind!=='basket'||s.time-m.reveal.start>m.reveal.duration)
   show(s,'basket',m.x,m.y,.85);
  m.driver=s.active;
  Object.assign(m.reveal.focus,{x:m.x-130,y:m.y-122});
  m.reveal.duration=s.time-m.reveal.start+.85;
 }
 m.blocked=blocked;
}
function spirit(s,dt){
 const m=s.machine;
 const open=m.spirit==='bound'||m.spirit==='return'||m.spirit==='falling'||m.spirit==='docking';
 m.lid=clamp(m.lid+(open?1:-1)*dt*3,0,1);
 s.shots=s.shots.filter(p=>{
  if(p.kind!=='arrow')return true;
  if(m.spirit==='bound'&&p.y>=720&&p.y<=820&&(p.prevX-source)*(p.x-source)<=0){
   m.spirit='falling';m.vy=0;cue(s,'cut',source,p.y);
   show(s,'catch',source,962,2.55);return false;
  }
  return !(p.x>=1500&&p.x<1620&&p.y<830);
 });
 if(m.spirit==='falling'){
  const old=m.birdY;
  m.birdY+=m.vy*dt+600*dt*dt;m.vy+=1200*dt;
  if(Math.abs(m.x-source)<=60&&old<=m.y+20&&m.birdY>=m.y+20){
   m.offset=source-m.x;m.spirit='caught';cue(s,'pickup',source,m.y);
  }else if(m.birdY>=1238){
   m.spirit='return';m.birdY=1238;m.vy=0;m.shatter=s.time;cue(s,'bash',source,1238);
  }
 }else if(m.spirit==='return'){
  // A new bird is printed on the hanger while the lost one breaks up below.
  const age=s.time-m.shatter;
  m.birdY=age<.35?1238:872;
  if(age>=1.08){m.spirit='bound';m.birdY=872}
 }else if(m.spirit==='caught'){
  // The shallow dish rolls the spark towards its centre after contact.
  m.slideSpeed=((m.slideSpeed||0)-m.offset*85*dt)*Math.exp(-13*dt);
  m.offset+=m.slideSpeed*dt;
  if(m.x===dock&&m.y===top&&Math.abs(m.offset)<1){
   m.spirit='docking';show(s,'eagle',2440,466,2.8);cue(s,'power',dock,top);
  }
 }else if(m.spirit==='docking'){
  if(m.lid===1)m.transfer=Math.min(1,m.transfer+dt/.8);
  if(m.reveal?.kind==='eagle'){
   m.reveal.focus.x=2290+72*m.transfer;
   m.reveal.focus.y=358-70*Math.sin(Math.PI*m.transfer)-150*m.gate;
  }
  if(m.transfer===1){
   if(m.noteAt==null){m.noteAt=s.time;cue(s,"birdVoice",2482,486)}
   m.lift=Math.min(1,m.lift+dt/1.45);
   m.gate=m.lift*m.lift*(3-2*m.lift);
   const age=s.time-m.noteAt;
   if(age>=.38&&age-dt<.38){
    show(s,'passage',2258,1050,3);

   }
   if(m.reveal?.kind==='passage'){
    const pan=Math.max(0,Math.min(1,(age-1.55)/.7));
    m.reveal.focus.x=2128+Math.max(0,Math.min(252,(age-.52)*245))+180*pan;
    m.reveal.focus.y=928+252*pan;
   }
   for(const [delay,x,name] of calls)if(age>=delay&&age-dt<delay){
    cue(s,name,x,x===2910?1210:1050);
    if(name==='pipeAnswer')show(s,'workshop',2910,1180,1.32);
   }
   if(m.lift===1&&!s.power){s.power=true;cue(s,'gate',2690,1200)}
  }
 }
}
export function stepRoom(s,input,dt){
 const m=s.machine;
 s.time+=dt;
 const oldHeight=s.machine.y;
 prepareCrew(s,input,dt);
 const climbs=planClimbs(s,input,dt);
 drive(s,input,dt);
 integrateMotion(s,floors(),[{on:true,x:2660,w:58,top:0,bottom:1300-206*m.gate}],dt);
 for(const {h,x,y} of climbs)finishClimb(s,h,x,y,h.id===s.active?input:{});
 for(const h of s.heroes){
  // Adjacent slabs share a 15-unit sole overlap. The tread takes the
  // load exactly between its end bearings, independent of floor order.
  if(h.ground&&h.y===356&&!h.climbing)h.support=h.x>=724&&h.x<928?'winch':null;
 }
 if(s.active===1&&s.heroes[1].y===796&&m.spirit==='bound'&&!m.sighted){
  show(s,'binding',source,824,3);m.sighted=true;
 }
 if(oldHeight!==m.y&&!m.winding&&s.active===0&&m.spirit!=='docking'&&m.reveal?.kind!=='fall')
  show(s,'fall',m.x,m.y+100,1.2);
 spirit(s,dt);
 if(m.reveal?.kind==='catch'){
  const held=m.spirit==='caught';
  m.reveal.focus.y=(held?m.y:m.birdY)-122;
  m.reveal.focus.x=(held?m.x:source)-130;
 }
 s.won=!!s.power&&s.heroes.every(h=>h.x>=2800&&h.ground);
}
