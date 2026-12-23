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
export function drawMechanismInset(c,s,cam,view,drawRoom){
 const event=activeReveal(s);
 if(!event?.focus.width)return;
 const {age,duration,focus}=event,{width,height}=focus;
 if(focus.x>=cam.x&&focus.x+width<=cam.x+view.width&&
    focus.y>=cam.y&&focus.y+height<=cam.y+view.height)return;
 if(!inset)inset=document.createElement('canvas');
 if(inset.width!==width/2||inset.height!==height/2){
  inset.width=width/2;inset.height=height/2;
 }
 const g=inset.getContext('2d');
 g.setTransform(.5,0,0,.5,-focus.x/2,-focus.y/2);
 drawRoom(g,s,focus,{width,height});
 // Leave the initiating mechanism visible. On touch screens the picker
 // already occupies the right edge. Use the original bearing to avoid flips.
 const onRight=!view.mobile&&focus.x+width/2<event.originX;
 const left=q(cam.x+(onRight?view.width-width-14:14)),top=q(cam.y+Math.min(view.height-height-12,Math.max(78,view.height*.23)));
 c.save();
 c.globalAlpha=Math.min(1,age/.1,(duration-age)/.25);
 rect(c,'#1e1520',left-6,top-6,width+12,height+12);
 rect(c,'#d49b50',left-2,top-2,width+4,height+4);
 c.drawImage(inset,left,top,width,height);
 bearing(c,s.heroes[s.active],focus,left,top);
 c.restore();
}
