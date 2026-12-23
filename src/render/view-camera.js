import {snapPixel} from './pixel-grid.js?v=arc46';
import {ladderAtHero} from '../core/ladder-context.js?v=look58';
export function cameraLookDirection(s,input,paused=false,previousLook=0){
 if(paused)return Math.sign(previousLook);
 const h=s.heroes[s.active];
 // The spark steers vertically and operates the winch with these inputs.
 if(s.level?.mechanic==='nightshift'&&h.form===3)return 0;
 if(h.swimming||h.climbing||h.dead||ladderAtHero(s.level,h))return 0;
 return Number(!!input.down)-Number(!!input.up);
}
export function cameraTarget(hero,view,level={},look=0){const width=level.worldWidth??1440;return {x:view.width>width?(width-view.width)/2:Math.max(0,Math.min(width-view.width,hero.x+(hero.vx||0)*.12-view.width/2)),y:Math.max(level.worldTop??0,Math.min((level.worldBottom??790)-view.height,hero.y+22-view.height*.57+look*Math.min(180,view.height*.45)))};}
export function parallaxOffsets(camera){return [.22,.55,.82].map((speed,i)=>({layer:i,speed,x:snapPixel(-Math.max(0,camera.x)*speed),y:snapPixel(-camera.y*speed)}));}

// The world follows the continuous camera alone. A held animation frame
// must never move the background, even when only one axis can scroll.
export function cameraAxis(position,min,max){
 if(max<min)return snapPixel(position);
 return Math.max(snapPixel(min),Math.min(Math.floor(max/2)*2,snapPixel(position)));
}

// Stabilize only the painted actor during free tracking. At a clamped
// target the actor walks across a stationary grid, including the last
// fraction of a pixel while the follow filter settles.
export function trackedActor(position,camera,screen,target,min,max){
 if(target<=min||target>=max||screen<=min||screen>=Math.floor(max/2)*2)return snapPixel(position);
 return screen+snapPixel(position-camera);
}
