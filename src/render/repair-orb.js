import {maker} from '../levels/chair/glass.js';
import {printFront} from '../levels/nursery/field-optics.js';
import {repairRadius} from '../core/repair-orb.js';
import {snapPixel as q} from './pixel-grid.js';

// All coordinates, including the working edge of the new material, are world units.
export function drawRepairOrb(c,orb,t,work=null){
 const {x,y}=orb;
 if(work){
  printFront(c,work.x,work.y,work.width,t);
  const span=Math.min(26,work.width*.4);
  const count=Math.max(4,Math.ceil(Math.hypot(work.x-x,work.y-y-30)/6));
  for(const d of [-1,1])for(let j=0;j<count;j++){
   const f=(j+(t*21)%1)/count;
   c.fillStyle=j%3?'#dc8a3b':'#fff7ba';
   c.fillRect(q(x+(work.x-x)*f+d*(4+(span-4)*f)),q(y+30+(work.y-y-30)*f),2,2);
  }
 }
 maker(c,x,y,repairRadius/2,t,!!work);
}
