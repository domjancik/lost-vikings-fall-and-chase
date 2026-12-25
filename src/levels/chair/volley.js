import {segmentHit,segmentEllipseHit,shieldHit} from '../../core/projectile-collision.js';
import {damage} from '../../core/health.js';

export const period=2.8,forgeTime=.68;
const smooth=x=>x*x*(3-2*x);
export function sentries(m,y){
 const clock=m.patrol||0;
 return [0,1].map(i=>{
  const cycle=(clock+period-i*.43)%period;
  const lift=smooth((1-Math.cos(cycle*2*Math.PI/period))/2);
  const hit=m.forges[i],age=hit?clock-hit.at:Infinity;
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
 // second and a struck sentry must finish rebuilding before it can aim.
 const archer=s.heroes[1];
 const target=m.hits&&m.docked&&m.repair===1&&s.active===1&&archer.ground&&archer.y===906;
 const gun=guards[m.gun||0];
 m.lock=target&&gun.age>=forgeTime?(m.lock||0)+dt:0;
 if(m.lock>=1&&m.lock-dt<1)sound('chain',gun.x);
 if(m.lock>=2){
  const x=gun.x-20,vx=-378;
  fresh.push({kind:'bolt',enemy:true,x,y:gun.y,vx,vy:(archer.y-gun.y)*vx/(archer.x-x)});
  m.lock=-2;m.gun=1-gun.i;sound('reflect',x);
 }
 for(const g of guards){
  const hit=m.forges[g.i];
  if(hit&&!hit.fired&&g.age>=forgeTime){
   hit.fired=true;
   fresh.push({kind:'bolt',enemy:true,x:g.x-20,y:g.y,vx:-378,vy:0});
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

   if(!segmentEllipseHit(p.prevX,p.prevY,p.x,p.y,{x:g.x,y:g.y,rx:23,ry:23,roll:0}))continue;
   if(g.age>=forgeTime)m.forges[g.i]={at:m.patrol,offset:g.y-y};
   // Feeding it more arrows holds the hot core in the lane without delaying its reply.
   m.forges[g.i].heldUntil=m.patrol+forgeTime;
   sound('chain',g.x);return false;
  }
  return true;
 });
 s.shots.push(...fresh);
}
