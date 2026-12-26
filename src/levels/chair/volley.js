import {snapPixel} from '../../render/pixel-grid.js';
import {segmentHit,segmentEllipseHit,shieldHit} from '../../core/projectile-collision.js';
import {damage} from '../../core/health.js';

export const period=2.8,returnDelay=.68;
const smooth=x=>x*x*(3-2*x);
const muzzle=-20;
// Offsets are relative to the glass, including a glancing interception.
// The bolt leaves at the same port and speed as live counterfire.
export function caughtShot(hit,age){
 if(!hit||age<0||age>=returnDelay)return null;
 const draw=Math.max(0,1-age/.24)**2;
 const launch=Math.max(0,(age-returnDelay+.16)/.16)**3;
 return {x:hit.dx*draw+muzzle*launch,y:hit.dy*draw,kind:age<.24?'arrow':'bolt',
  heat:Math.sin(Math.PI*age/returnDelay)};
}
export function sentries(m,y){
 const clock=m.patrol||0;
 return [0,1].map(i=>{
  const cycle=(clock+period-i*.43)%period;
  const lift=smooth((1-Math.cos(cycle*2*Math.PI/period))/2);
  const hit=m.catches[i],age=hit?clock-hit.at:Infinity;
  const join=hit?smooth(Math.max(0,Math.min(1,(clock-hit.heldUntil)/.55))):1;
  const offset=lift*84*(i?-1:1);
  return {i,x:1336+i*84,y:y+(hit?hit.offset*(1-join)+offset*join:offset),age};
 });
}
function repel(s,p){
 const archer=s.heroes[1];
 if(shieldHit(s.heroes[2],p,p.prevX,p.prevY))return true;
 if(archer.swing>0&&archer.face>0&&segmentHit(p.prevX,p.prevY,p.x,p.y,
  {x:archer.x+10,y:archer.y-36,w:72,h:70}))return true;
 return false;
}
export function volley(s,dt,y){
 const m=s.machine;
 m.patrol=(m.patrol||0)+dt;
 const guards=sentries(m,y);
 const sound=(name,x)=>{m.sound={name,x}};
 const fresh=[];
 // Track only an exposed archer. The charge remains visible for a full
 // second. A sentry holding an arrow must return it before it can aim.
 const archer=s.heroes[1];
 const target=m.hits&&m.docked&&m.repair===1&&s.active===1&&archer.ground&&archer.y===906;
 const gun=guards[m.gun||0];
 m.lock=target&&gun.age>=returnDelay?(m.lock||0)+dt:0;
 if(m.lock>=1&&m.lock-dt<1)sound('chain',gun.x);
 if(m.lock>=2){
  const x=gun.x+muzzle,vx=-378;
  fresh.push({kind:'bolt',enemy:true,x,y:gun.y,vx,vy:(archer.y-gun.y)*vx/(archer.x-x)});
  m.lock=-2;m.gun=1-gun.i;sound('reflect',x);
 }
 for(const g of guards){
  const hit=m.catches[g.i];
  if(hit&&!hit.fired&&g.age>=returnDelay){
   hit.fired=true;
   fresh.push({kind:'bolt',enemy:true,x:g.x+muzzle,y:g.y,vx:-378,vy:0});
   sound('reflect',g.x);
  }
 }
 s.shots=s.shots.filter(p=>{
  if(p.kind==='bolt'){
   p.prevX=p.x;p.prevY=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(repel(s,p)){
    m.parry={x:p.x,y:p.y,at:s.time};sound('reflect',p.x);return false;
   }
   for(const h of s.heroes){
    if(h.form>=0||!segmentHit(p.prevX,p.prevY,p.x,p.y,{x:h.x-17,y:h.y-36,w:34,h:76}))continue;
    damage(s,h);sound('bash',h.x);return false;
   }
   return p.x>660;
  }
  if(p.kind!=='arrow'||p.vx<0)return true;
  for(const g of guards){
   const contact=segmentEllipseHit(p.prevX,p.prevY,p.x,p.y,{x:g.x,y:g.y,rx:23,ry:23,roll:0});
   if(!contact)continue;
   if(g.age>=returnDelay)m.catches[g.i]={at:m.patrol,offset:g.y-y,dx:contact.x-g.x,dy:contact.y-g.y};
   // Feeding it more arrows holds the hot core in the lane without delaying its reply.
   m.catches[g.i].heldUntil=m.patrol+returnDelay;
   sound('chain',g.x);return false;
  }
  return true;
 });
 s.shots.push(...fresh);
}

export function job(i,t){
 return i?[1274+8*Math.cos(3*t),1128+4*Math.sin(t*5)]:[300+44*Math.sin(t*2),1124+8*Math.cos(t*4)];
}

const progress=t=>smooth(Math.max(0,Math.min(1,t)));
export function patrolPositions(s,restY){
 const m=s.machine,released=m.releaseTime!=null,clock=m.releaseTime??s.time;
 const positions=[];
 const away=m.phase==='welcome'?1:m.phase==='rise'?1-progress(m.age/2.7):0;
 // Use the final patrol positions, independent of the descending chair.
 for(const g of sentries(m,(released?restY:m.bottom)-314)){
  const [u,v]=job(g.i,m.phase==='welcome'?s.time:s.time-m.age);
  const age=s.time-clock;
  // Catch the brake cable by the top fittings, leaving the cup alone.
  const slide=progress(age/.54),land=progress((age-.12)/.94);
  const x=snapPixel(g.x+(u-g.x)*away+(1290+g.i*98-g.x)*slide);
  const y=snapPixel(g.y+(v-g.y)*away-130*Math.sin(away*Math.PI)+(620-g.y)*land);
  positions.push({...g,x,y});
 }
 return positions;
}
