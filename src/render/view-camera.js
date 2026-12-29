import {snapPixel} from './pixel-grid.js?v=arc46';
import {ladderAtHero} from '../core/ladder-context.js?v=look58';
export function cameraLookDirection(s,input,paused=false,previousLook=0){
 if(paused)return Math.sign(previousLook);
 const h=s.heroes[s.active];
 // The spark steers vertically and operates the winch with these inputs.
 if(s.machine?.spark&&h.form===3)return 0;
 if(h.swimming||h.climbing||h.dead||ladderAtHero(s.level,h))return 0;
 return Number(!!input.down)-Number(!!input.up);
}
export function cameraTarget(hero,view,level={},look=0){const width=level.worldWidth??1440;
 let bottom=level.worldBottom??790;
 if(level.normalBottom!==undefined){
  // Restore the full view of the machinery once clear of the left thumb.
  // Only ease the target. Keep the actual camera bounds steady on hero swaps.
  const t=Math.max(0,Math.min(1,(hero.x/view.height-.42)/.5));
  bottom+=(level.normalBottom-bottom)*t*t*(3-2*t);
 }
 // Keep linked mechanisms together when both endpoints fit. Looking up or
 // down always restores manual framing, as does leaving the mechanism.
 const frame=level.frameY;
 let aim=hero.y+22-view.height*.57+look*Math.min(180,view.height*.45);
 if(!look&&frame&&frame[1]-frame[0]<=view.height)
  aim=Math.max(frame[1]-view.height,Math.min(frame[0],aim));
 let left=hero.x+(hero.vx||0)*.12-view.width/2;
 const span=level.frameX;
 if(span&&span[1]>=span[0]&&span[1]-span[0]<=view.width)
  left=Math.max(span[1]-view.width,Math.min(span[0],left));
 return {x:view.width>width?(width-view.width)/2:Math.max(0,Math.min(width-view.width,left)),y:Math.max(level.worldTop??0,Math.min(bottom-view.height,aim))};}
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
