import {sources} from '../levels/nightshift/relief.js';
import {sewerLights} from '../levels/sewer/light.js?v=sewer136';
import {burnerPlacement,freightBurners} from '../levels/freight/hardware-layout.js?v=orbit113';
import {projectilePose} from './environment-animation.js?v=arc46';
import {snapPixel as q} from './pixel-grid.js';

// World x/y, radius, intensity, palette ramp (0 amber, 2 cold), optional beam.
// Parallax transforms are for drawing scenery only. Foreground emitters have no camera input.
export function clockPlanes(camera,view){
 const tiles=[];
 for(let x=q(camera.x*.8)-1536;x<camera.x+view.width;x+=1536)tiles.push([x,q(camera.y*.6)]);
 return tiles;
}
export function clockLights(s){
 return s.machine.exitLatched?[[3090,476,236,1.2,2]]:[];
}
export const freightMiddle=camera=>[q(camera.x*.35),q(56+camera.y*.04)];
export function freightLights(s,alpha){
 const g=s.machine,lights=[];
 for(const {x,warn,fire} of freightBurners(g)){
  if(warn||fire)lights.push([...burnerPlacement(x,360).port,192,fire?1.24:.65,0]);
 }
 for(const e of g.inspectors)if(e.hp>0&&(e.phase==='aim'||e.phase==='fire'))
  lights.push([e.x+e.direction*28,e.floor-24,138,e.phase==='fire'?1.16:.65,0]);
 // Closing the gas valve doesn't extinguish shots already in flight.
 for(const shot of s.shots)if(shot.kind==='fire'&&!shot.dead){
  const {x,y}=projectilePose(shot,alpha);
  lights.push([x,y,246,1.85,0]);
 }
 if(g.cellInstalled)lights.push([1580,592,158,.94,2]);
 if(s.power)lights.push([3120,304,238,1.2,2]);
 return lights;
}
export function roomLights(s,alpha){
 switch(s.level.mechanic){
  case 'nightshift':return sources(s);
  case 'sewer':return sewerLights(s).map(l=>[l.x,l.y,l.radius,l.intensity??1,l.id==='creation'?2:0,l.focused?l:null]);
  case 'clockwork':return clockLights(s);
  case 'freight':return freightLights(s,alpha);
  default:return null;
 }
}
