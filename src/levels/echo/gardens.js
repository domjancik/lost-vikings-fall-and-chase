import {damage} from '../../core/health.js';
import {integrateMotion} from '../../core/movement.js';
import {giveItem,message} from '../../core/inventory.js';

export const base=1156,span=4220,hub={x:1080,y:672},handle=1090;
export const contour=Array.from({length:741},(_,i)=>[i*2,166+2*Math.round(6*Math.sin(i*.06)),3770+2*Math.round(6*Math.cos(i*.07))]);
export const terraces=[320,442,320,442,564,686].map((x,i)=>({x:x-56,y:base-110*(i+1),w:112}));
const lip={x:880,y:960,w:112};
terraces.push(lip);
export const cornices=[{x:2592,y:960,w:176},{x:2840,y:764,w:184},{x:3096,y:568,w:194}];
export const teeth={left:3152,right:3248,y:568},roof={x:3752,y:510,w:span-3752};
const lips=[lip,...cornices];
const lever=3290;
export const lift=m=>({x:3568,w:184,y:base-(base-roof.y)*ease(m.ride||0),support:'sky-bed'});
export const latchY=m=>568+128*(m.catchTravel||0);
export const brakeY=m=>754+52*(m.tension||0);
export const gardenLevel={worldWidth:span,worldBottom:1480,deathY:1600,
 floors:[{x:0,y:base,w:span}],platforms:[...terraces,...cornices,roof],exit:{x:3870,y:roof.y,w:190}};
export const angle=m=>-Math.atan2(356,-168)-2*Math.atan2(356,168)*m.basket;
export function beds(m){
 const a=angle(m),r=Math.hypot(356,168);
 return [-1,1].map((side,i)=>({x:hub.x-92-side*r*Math.cos(a),y:hub.y+128-side*r*Math.sin(a),w:184,support:i?'basket':'ballast'}))
  .concat({x:1840,w:184,y:624+532*m.gate,support:'landing'},lift(m));
}
const approach=(a,b,d)=>a+Math.max(-d,Math.min(d,b-a));
const ease=u=>u*u*(3-2*u);

// The hand is 18 ahead of the spine and 86 above the soles. Only the
// projecting lip needs a mantle. The stair treads take ordinary jumps.
export function grip(h,m,input,dt,barX=handle,barY=brakeY(m),ledge=true){
 const dir=Number(!!input.right)-Number(!!input.left);
 h.release=Math.max(0,(h.release||0)-dt);
 // A deliberate Down at a brink reverses the mantle. Require a new
 // Down to let go, including after a character swap.
 if(ledge&&!h.hanging&&h.form===0&&h.ground&&input.down){
  const p=lips.find(p=>p.y===h.y+44&&Math.min(Math.abs(h.x-p.x),Math.abs(h.x-p.x-p.w))<=28);
  if(p){
   const face=h.x<p.x+p.w/2?1:-1;
   h.hanging={face,x:face===1?p.x:p.x+p.w,y:p.y,pull:1,lowering:true,heldDown:true};
  }
 }
 if(h.hanging&&!input.down)h.hanging.heldDown=false;
 if(h.hanging&&!h.hanging.lowering&&(input.down&&!h.hanging.heldDown||input.action||h.hanging.ring&&m.flower)){
  h.hanging=null;h.support=null;h.vy=72;h.release=.18;m.latch=false;
  return;
 }
 if(!h.hanging){
  if(h.form!==0||h.ground||h.release||input.down||input.action||input.altHeld)return;
  const hand=h.y-42,reach=h.x+h.face*18;
  // Catch the lower arc, preserving the side of approach and grip point.
  if(!m.flower&&Math.abs(reach-barX)<=14&&Math.abs(hand-barY)<=8){
   h.hanging={x:reach,y:barY,face:h.face,ring:true};
   m.latch=true;
  }else if(ledge&&dir){
   for(const lip of lips){
   if(hand>lip.y+8||hand<lip.y-22)continue;
   const edge=dir>0?lip.x:lip.x+lip.w;
   if(Math.abs(edge-reach)<=5){
    // Hold against the edge until the hand settles onto the top.
    h.x=edge-dir*18;h.vx=0;
    if(hand<lip.y-4)return;
    h.hanging={x:edge,y:lip.y,face:dir,pull:0};break;
   }
   }
  }
 }
 const g=h.hanging;
 if(!g)return;
 h.face=g.face;h.vx=h.vy=h.coyote=0;h.ground=false;
 h.support=g.ring?'ring':'lip';
 if(g.ring)g.y=barY;
 else if(g.lowering){
  g.pull=Math.max(0,g.pull-dt*2.25);
  if(!g.pull)g.lowering=false;
 }else if(input.up||g.pull)g.pull=Math.min(1,g.pull+dt*2.25);
 if(g.x===lever)g.y=latchY(m)-(latchY(m)-568)*ease(g.pull||0);
 const u=g.pull||0;
 h.x=g.x-g.face*(18-42*ease(Math.max(0,(u-.48)/.52)));
 h.y=g.y+42-86*ease(Math.min(1,u/.9));
 if(u===1&&!g.lowering){h.hanging=null;h.support=null;h.ground=true;h.land=.12}
}
export function gardens(s,a,input,dt){
 const m=s.machine,[prince,,worker]=s.heroes,old=beds(m);
 if(s.heroes.some(h=>h.support==='landing'))m.flower=true;
 m.tension=approach(m.tension||0,m.latch?1:0,dt*2.6);
 const loaded=s.heroes.some(h=>h.support==='ballast'&&h.ground);
 const drive=loaded&&m.latch;
 m.stroke=approach(m.stroke||0,drive?1:0,dt*(drive?.21:.25));
 m.basket=ease(m.stroke);
 m.drop=approach(m.drop||0,m.flower?1:0,dt*.34);
 m.gate=ease(m.drop);
 const loadedBar=prince.hanging?.x===lever&&!prince.hanging.pull;
 m.catchTravel=approach(m.catchTravel||0,m.unlocked||loadedBar?1:0,dt*.9);
 if(m.catchTravel===1)m.unlocked=true;
 // The water-driven bed shuttles between landings, so nobody can be
 // stranded if a passenger steps off or misses the first trip.
 if(m.unlocked){
  if(m.wait>0)m.wait-=dt;
  else if(m.descend||m.ride||s.heroes.some(h=>h.support==='sky-bed')){
   m.ride=approach(m.ride||0,m.descend?0:1,dt*.25);
   if(m.ride===1||m.ride===0){m.descend=!m.descend;m.wait=2.4}
  }
 }
 const moving=beds(m);
 for(const h of s.heroes){
  const i=old.findIndex(p=>p.support===h.support);
  if(i<0||h.vy<0)continue;
  h.x+=moving[i].x-old[i].x;h.y=moving[i].y-44;
  // Motion along the rail isn't a step taken by the passenger.
  h.walkOrigin=h.x;
 }
 if(worker.float){
  const wind=worker.x>1390&&worker.x<1810&&worker.y<544;
  worker.vy=Math.min(wind?30:worker.y>596?224:84,worker.vy);
  worker.moveX=(a===worker?(Number(!!input.right)-Number(!!input.left))*228:0)*dt;
 }
 if(prince.hanging)prince.moveX=0;
 // Resolve a jump from directly beneath the projecting stone before
 // side collision can displace the entire actor to either end of it.
 const doorY=base-532*m.gate;
 const guard=base-128*m.catchTravel+44;
 const walls=[
  {x:2120,w:234,top:doorY-338,bottom:doorY+40,on:true},
  {x:3400,w:154,top:0,bottom:guard,on:true},
  {x:roof.x,w:roof.w,top:roof.y,on:true},
  {x:3996,w:span-3996,top:0,on:true},
  {x:3060,w:230,top:0,bottom:502,on:true}
 ];
 for(const p of lips){
  const underside=p.y+78;
  for(const h of s.heroes){
   if(h.x>p.x-18&&h.x<p.x+p.w+18&&h.y>=underside&&h.y+h.vy*dt<underside){
    h.y=underside;h.vy=0;
   }
  }
  walls.push({x:p.x-2,w:p.w+4,top:p.y,bottom:underside,on:true});
 }
 for(const h of s.heroes){
  const ceiling=h.x>=3044&&h.x<3306?502:h.x>=3384&&h.x<=3570?guard:null;
  if(ceiling&&h.y>=ceiling&&h.y+h.vy*dt<ceiling){h.y=ceiling;h.vy=0}
 }
 integrateMotion(s,[...s.level.floors,...s.level.platforms,...moving],walls,dt);
 for(const h of s.heroes)if(h.walkOrigin!==undefined){
  if(h.ground)h.walk-=Math.abs(h.x-h.prevX)/9-Math.abs(h.x-h.walkOrigin)/9;
  delete h.walkOrigin;
 }
 grip(prince,m,a===prince?input:{},dt);
 for(const h of s.heroes){
  if(h.x<teeth.left||h.x>teeth.right||h.y+44>teeth.y+4||h.y+44<teeth.y-68)continue;
  if((h.ground&&!h.careful&&Math.abs(h.vx)>12)||!h.ground)m.spikes=s.time;
  if(s.time-m.spikes<.5){
   const left=h.prevX<3200;
   h.x=left?teeth.left-2:teeth.right+2;
   if(damage(s,h))h.vx=left?-170:170;
   else h.vx=0;
  }
 }
 if(worker.float&&worker.ground&&worker.support!=='basket'){
  worker.float=false;
  if(worker.support!=='landing'){
   giveItem(worker,'jobFloat');message(s,'Umbrella recovered. Release the ring to rewind.');
  }
 }
}
