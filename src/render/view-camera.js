import {snapPixel} from './pixel-grid.js?v=arc46';
import {ladderAtHero} from '../core/ladder-context.js?v=look58';
export function cameraLookDirection(s,input,paused=false,previousLook=0){
 if(paused)return Math.sign(previousLook);
 const h=s.heroes[s.active];
 if(h.swimming||h.climbing||h.dead||ladderAtHero(s.level,h))return 0;
 return Number(!!input.down)-Number(!!input.up);
}
export function cameraTarget(hero,view,level={},look=0){const width=level.worldWidth??1440;return {x:view.width>width?(width-view.width)/2:Math.max(0,Math.min(width-view.width,hero.x+(hero.vx||0)*.12-view.width/2)),y:Math.max(level.worldTop??0,Math.min((level.worldBottom??790)-view.height,hero.y+22-view.height*.57+look*Math.min(180,view.height*.45)))};}
export function parallaxOffsets(camera){return [.22,.55,.82].map((speed,i)=>({layer:i,speed,x:snapPixel(-Math.max(0,camera.x)*speed),y:snapPixel(-camera.y*speed)}));}

// Snap the separation once. Rounding hero and camera independently makes
// a rigid shield jump one native pixel back and forth at cruising speed.
export function trackingCameraX(cameraX,heroX,limit){
 if(cameraX<=0||cameraX>=limit)return snapPixel(cameraX);
 return Math.max(0,Math.min(snapPixel(limit),snapPixel(heroX)-snapPixel(heroX-cameraX)));
}

// Match the camera to the held ladder drawing. Quantize the separation
// once, so the camera cannot slide past a grip and snap back on each pull.
export function trackingClimbY(cameraY,focus,painted,top,bottom,alpha){
 const limit=Math.floor(bottom/2)*2;
 const ordinary=Math.min(snapPixel(cameraY),limit);
 if(!painted||(!painted.ladderContact&&!painted.ladderPassenger)||limit<=top)return ordinary;
 const y=focus.y+((focus.prevY??focus.y)-focus.y)*(1-alpha);
 const offset=painted.y-snapPixel(y-cameraY)-ordinary;
 const room=Math.max(0,Math.min(cameraY-top,limit-cameraY));
 const weight=Math.min(1,room/24);
 return Math.min(limit,Math.max(snapPixel(top),ordinary+snapPixel(offset*weight)));
}

// During a glide the sprite moves continuously in both axes. Round the
// camera-to-sprite distance once, keeping the viewport inside the level.
export function trackingGlideY(cameraY,heroY,top,bottom){
 const limit=Math.floor(bottom/2)*2;
 if(limit<=top)return limit;
 if(cameraY<=top||cameraY>=bottom)return Math.min(limit,snapPixel(cameraY));
 return Math.max(snapPixel(top),Math.min(limit,snapPixel(heroY)-snapPixel(heroY-cameraY)));
}
