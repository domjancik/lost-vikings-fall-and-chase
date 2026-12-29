import {sewerLightAt,sewerLights,sewerOccluders} from '../levels/sewer/light.js';
import {orbitHeroIndicator,soleIndicatorPixels} from '../levels/orbit/hero-indicator.js?v=orbit117';
import {snapPixel} from '../render/pixel-grid.js?v=arc46';

// Sample once per paint. The sprite, health, selection and timed meters
// must all cross each native pixel boundary on the same frame.
export function renderedHero(h,alpha){
 if(h.dead)return h;
 if(h.magnetSole){
  // Magnetic sprites pivot around the current snapped sole, without lerp.
  const {x,y}=h.magnetSole,sole={x:snapPixel(x),y:snapPixel(y)};
  return {...h,magnetSole:sole,x:sole.x+(h.x-x),y:sole.y+(h.y-y)};
 }
 const sample=(prev,current)=>snapPixel(prev==null?current:prev+(current-prev)*alpha);
 return {...h,x:sample(h.prevX,h.x),y:sample(h.prevY,h.y)};
}
export const feedbackLift=h=>h.float&&h.form===2&&!h.climbing?70:0;
const colors=['#db6b3d','#69b5b2','#dfb952'];
// World-space feedback is composited after water/laser/stomp refraction. It
// must never become part of the scene texture sampled by those optical passes.
export function drawHeroFeedback(s,box,text){
 let lights,walls;
 for(const h of s.heroes){
  if(h.sweptAway||s.level?.mechanic==='sewer'&&s.machine.captured[h.id])continue;
  if(s.level?.mechanic==='sewer'&&s.active!==h.id&&!sewerLightAt(s,h.x,h.y,lights??=sewerLights(s),walls??=sewerOccluders(s)))continue;
  if(h.boots)for(const p of soleIndicatorPixels(h))box(h.magnet?'#b7e7df':'#669ba9',p.x,p.y,2,2);

  const badge=orbitHeroIndicator(h),top=h.y-feedbackLift(h);
  if(h.id===s.active)text('▼',badge?.x??h.x,badge?.y??top-(h.shieldUp?58:46),colors[h.id],13,badge?.angle??0);
  for(let n=0;n<3;n++)box(n<h.hp?colors[h.id]:'#514953',(badge?.healthX??h.x)-10+n*8,badge?.healthY??top-38,5,3);
 }
}
