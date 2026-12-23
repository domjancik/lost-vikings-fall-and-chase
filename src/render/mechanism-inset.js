import {activeReveal} from '../core/mechanism.js';
import {snapPixel as q} from './pixel-grid.js';
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(q(x),q(y),q(w),q(h))}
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
 const left=q(cam.x+14),top=q(cam.y+Math.min(view.height-height-12,Math.max(78,view.height*.23)));
 c.save();
 c.globalAlpha=Math.min(1,age/.1,(duration-age)/.25);
 rect(c,'#1e1520',left-6,top-6,width+12,height+12);
 rect(c,'#d49b50',left-2,top-2,width+4,height+4);
 c.drawImage(inset,left,top,width,height);
 c.restore();
}
