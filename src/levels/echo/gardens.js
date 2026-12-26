import {integrateMotion} from '../../core/movement.js';
import {giveItem,message} from '../../core/inventory.js';

export const base=1156,span=2540,hub={x:1080,y:672},handle=1090;
export const contour=Array.from({length:741},(_,i)=>[i*2,166+2*Math.round(6*Math.sin(i*.06)),2320+2*Math.round(6*Math.cos(i*.07))]);
export const terraces=[320,442,320,442,564,686].map((x,i)=>({x:x-56,y:base-110*(i+1),w:112}));
const lip={x:880,y:960,w:112};
terraces.push(lip);
export const brakeY=m=>754+52*(m.tension||0);
export const gardenLevel={worldWidth:span,worldBottom:1480,deathY:1600,
 floors:[{x:0,y:base,w:span}],platforms:terraces,exit:{x:2420,y:base,w:180}};
export const angle=m=>-Math.atan2(356,-168)-2*Math.atan2(356,168)*m.basket;
export function beds(m){
 const a=angle(m),r=Math.hypot(356,168);
 return [-1,1].map((side,i)=>({x:hub.x-92-side*r*Math.cos(a),y:hub.y+128-side*r*Math.sin(a),w:184,support:i?'basket':'ballast'}))
  .concat({x:1840,w:184,y:624+532*m.gate,support:'landing'});
}
const approach=(a,b,d)=>a+Math.max(-d,Math.min(d,b-a));
const ease=u=>u*u*(3-2*u);

// The hand is 18 ahead of the spine and 86 above the soles. Only the
// projecting lip needs a mantle. The stair treads take ordinary jumps.
export function grip(h,m,input,dt,barX=handle,barY=brakeY(m),ledge=true){
 const dir=Number(!!input.right)-Number(!!input.left);
 h.release=Math.max(0,(h.release||0)-dt);
 if(h.hanging&&(input.down||input.action||h.hanging.ring&&m.flower)){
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
  }else if(ledge&&dir&&hand<=lip.y+4&&hand>=lip.y-22){
   const edge=dir>0?lip.x:lip.x+lip.w;
   if(Math.abs(edge-reach)<=5){
    // Hold against the edge until the hand settles onto the top.
    h.x=edge-dir*18;h.vx=0;
    if(hand<lip.y-4)return;
    h.hanging={x:edge,y:lip.y,face:dir,pull:0};
   }
  }
 }
 const g=h.hanging;
 if(!g)return;
 h.face=g.face;h.vx=h.vy=h.coyote=0;h.ground=false;
 h.support=g.ring?'ring':'lip';
 if(g.ring)g.y=barY;
 else if(input.up||g.pull)g.pull=Math.min(1,g.pull+dt*2.25);
 const u=g.pull||0;
 h.x=g.x-g.face*(18-42*ease(Math.max(0,(u-.48)/.52)));
 h.y=g.y+42-86*ease(Math.min(1,u/.9));
 if(u===1){h.hanging=null;h.support=null;h.ground=true;h.land=.12}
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
 const underside=lip.y+36+42;
 for(const h of s.heroes){
  if(h.x>lip.x-18&&h.x<lip.x+lip.w+18&&h.y>=underside&&h.y+h.vy*dt<underside){
   h.y=underside;h.vy=0;
  }
 }
 const doorY=base-532*m.gate;
 const walls=[
  {x:2120,w:234,top:doorY-338,bottom:doorY+40,on:true},
  {x:lip.x-2,w:lip.w+4,top:lip.y,bottom:underside,on:true}
 ];
 integrateMotion(s,[...s.level.floors,...terraces,...moving],walls,dt);
 for(const h of s.heroes)if(h.walkOrigin!==undefined){
  if(h.ground)h.walk-=Math.abs(h.x-h.prevX)/9-Math.abs(h.x-h.walkOrigin)/9;
  delete h.walkOrigin;
 }
 grip(prince,m,a===prince?input:{},dt);
 if(worker.float&&worker.ground&&worker.support!=='basket'){
  worker.float=false;
  if(worker.support!=='landing'){
   giveItem(worker,'jobFloat');message(s,'Umbrella recovered. Release the ring to rewind.');
  }
 }
}
