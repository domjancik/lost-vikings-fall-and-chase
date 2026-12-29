import {segmentEllipseHit} from './projectile-collision.js';

export const repairRadius=22;
export function hitRepairOrb(shot,orb){
 if(shot.kind!=='arrow')return null;
 return segmentEllipseHit(shot.prevX,shot.prevY,shot.x,shot.y,
  {x:orb.x,y:orb.y,rx:repairRadius,ry:repairRadius,roll:0});
}
