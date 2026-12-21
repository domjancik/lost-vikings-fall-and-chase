import {integrateMotion} from '../../core/movement.js';
import {giveItem,message} from '../../core/inventory.js';

export const base=1156,span=2540,hub={x:1080,y:672},handle=1090;
export const contour=Array.from({length:741},(_,i)=>[i*2,166+2*Math.round(6*Math.sin(i*.06)),2320+2*Math.round(6*Math.cos(i*.07))]);
export const terraces=[320,442,320,442,564,686].map((x,i)=>({x:x-56,y:base-110*(i+1),w:112}));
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
export function gardens(s,a,input,dt){
 const m=s.machine,[prince,,worker]=s.heroes,old=beds(m);
 if(!m.latch&&!m.flower&&Math.abs(prince.x-handle)<54&&prince.y<1000&&prince.vy<0)m.latch=true;
 if(m.flower||a===prince&&(input.action||input.left||input.right))m.latch=false;
 m.tension=approach(m.tension||0,m.latch?1:0,dt*2.6);
 const loaded=s.heroes.some(h=>h.support==='ballast'&&h.ground);
 const drive=loaded&&m.latch;
 m.stroke=approach(m.stroke||0,drive?1:0,dt*(drive?.21:.25));
 m.basket=ease(m.stroke);
 if(s.heroes.some(h=>h.support==='landing'))m.flower=true;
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
 integrateMotion(s,[...s.level.floors,...terraces,...moving],[{x:2180,w:122,top:base-360,bottom:base-532*m.gate,on:m.gate<.7}],dt);
 for(const h of s.heroes)if(h.walkOrigin!==undefined){
  if(h.ground)h.walk-=Math.abs(h.x-h.prevX)/9-Math.abs(h.x-h.walkOrigin)/9;
  delete h.walkOrigin;
 }
 if(m.latch){
  prince.face=1;prince.x+=(handle-20-prince.x)*Math.min(1,dt*16);
  prince.y=1000+52*m.tension;prince.vx=prince.vy=0;prince.ground=false;prince.support='ring';
 }
 if(worker.float&&worker.ground&&worker.support!=='basket'){
  worker.float=false;
  if(worker.support!=='landing'){
   giveItem(worker,'jobFloat');message(s,'Umbrella recovered. Release the ring to rewind.');
  }
 }
}
