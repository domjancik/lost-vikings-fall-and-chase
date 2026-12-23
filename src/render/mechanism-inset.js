import {activeReveal} from '../core/mechanism.js';
import {snapPixel as q} from './pixel-grid.js';
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(q(x),q(y),q(w),q(h))}
// Point from the controlled body to the centre of the remote view. The
// bearing stays meaningful when the camera stops at a world edge.
export function insetDirection(hero,focus){
 const dx=focus.x+focus.width/2-hero.x,dy=focus.y+focus.height/2-(hero.y+22);
 const angle=Math.round(Math.atan2(dy,dx)*4/Math.PI)*Math.PI/4;
 return [Math.round(Math.cos(angle)),Math.round(Math.sin(angle))];
}
function bearing(c,hero,focus,left,top){
 const [dx,dy]=insetDirection(hero,focus);
 const x=left+focus.width/2+dx*(focus.width/2-24);
 const y=top+focus.height/2+dy*(focus.height/2-24);
 // A brass compass stud with a stepped bright arrow on the facing rim.
 for(const [r,color] of [[20,'#2a1922'],[18,'#eeae56'],[16,'#201a25']]){
  for(let v=-r;v<r;v+=2){
   const half=q(Math.sqrt(r*r-(v+1)**2));
   rect(c,color,x-half,y+v,half*2,2);
  }
 }
 for(let j=-6;j<=6;j+=2){
  const i=8-Math.abs(j);
  rect(c,'#ffedaa',x+dx*i-dy*j-2,y+dy*i+dx*j-2,4,4);
 }
 for(let i=-8;i<=6;i+=2)rect(c,'#ffedaa',x+dx*i-2,y+dy*i-2,4,4);
}
let inset;
const selections=new WeakMap();
const placements=new WeakMap();
function visible(focus,cam,view){
 const x=focus.x+focus.width/2,y=focus.y+focus.height/2;
 // Test the contacted part, not the decorative space around it.
 // A tracked subject needs room for its whole silhouette, clear of touch buttons.
 if(focus.track){
  const margin=view.mobile?Math.ceil(130/(view.uiScale||1)):0;
  return x>=cam.x+90&&x<=cam.x+view.width-100-margin&&y>=cam.y+102&&y<=cam.y+view.height-102;
 }
 return x>=cam.x+32&&x<=cam.x+view.width-32&&y>=cam.y+40&&y<=cam.y+view.height-32;
}
export function remoteView(s,cam,view,follow){
 const event=activeReveal(s);
 if(!event?.focus.width)return;
 const key=s.machine.reveal;
 // Moving loads can leave the view while the camera changes operator.
 // One-shot switch reveals still retire permanently once seen.
 if(!selections.has(key)||event.focus.track){
  const pick=(event.options||[key]).find(o=>!visible(o.focus,cam,view));
  selections.set(key,pick||null);
 }
 const pick=selections.get(key);
 if(!pick||event.age>=pick.duration)return;
 const target=follow?.(s,pick.kind,pick.focus)||pick.focus;
 if(visible(target,cam,view)){
  selections.set(key,null);
  return;
 }
 const {width,height}=target;
 const x=q(Math.max(0,Math.min(target.x,s.level.worldWidth-width)));
 const y=q(Math.max(s.level.worldTop||0,Math.min(target.y,s.level.worldBottom-height)));
 return {...event,...pick,focus:{x,y,width,height}};
}
// Keep the near edge clear when the camera is clamped against a world wall.
// Reserve the touch picker column and the existing Clockwork operator view.
export function insetPosition(event,cam,view,split=false){
 const {focus,originX}=event,{width,height}=focus;
 const reserve=view.mobile?Math.ceil(130/(view.uiScale||1)):0;
 const room=view.width-width-14;
 const right=Math.max(14,room-reserve);
 const actor=originX-cam.x;
 const preferRight=!view.mobile&&focus.x+width/2<originX;
 const needRight=actor<width+58&&right>actor+40;
 const onRight=split?view.mobile:!event.keepRightClear&&(needRight||preferRight&&actor<right-40);
 const top=Math.max(48,Math.min(view.height-height-12,view.height*.78-height,Math.max(78,view.height*.23)));
 return {left:q(cam.x+(onRight?right:14)),top:q(cam.y+top)};
}
export function drawMechanismInset(c,s,cam,view,drawRoom,follow,split=false){
 const event=remoteView(s,cam,view,follow);
 if(!event)return;
 const {age,duration,focus}=event,{width,height}=focus;
 if(!inset)inset=document.createElement('canvas');
 if(inset.width!==width/2||inset.height!==height/2){
  inset.width=width/2;inset.height=height/2;
 }
 const g=inset.getContext('2d');
 g.resetTransform();g.clearRect(0,0,width/2,height/2);g.imageSmoothingEnabled=false;
 g.setTransform(.5,0,0,.5,-focus.x/2,-focus.y/2);
 g.save();
 const scene=drawRoom(g,s,focus,{width,height});
 g.restore();
 if(scene?.ready===false)return;
 const key=s.machine.reveal;
 let place=placements.get(key);
 if(!place||place.width!==view.width||place.height!==view.height||place.split!==split){
  const {left,top}=insetPosition(event,cam,view,split);
  place={x:left-cam.x,y:top-cam.y,width:view.width,height:view.height,split};
  placements.set(key,place);
 }
 const left=q(cam.x+place.x),top=q(cam.y+place.y);
 c.save();
 c.globalAlpha=Math.min(1,age/.1,(duration-age)/.25);
 rect(c,'#1e1520',left-6,top-6,width+12,height+12);
 rect(c,'#d49b50',left-2,top-2,width+4,height+4);
 c.drawImage(inset,left,top,width,height);
 bearing(c,s.heroes[s.active],focus,left,top);
 c.restore();
 return event.kind;
}
