import {damage} from './health.js';
export const WATER_AIR=12;
const approach=(x,y,d)=>x+Math.max(-d,Math.min(d,y-x));
export const waterSurface=s=>s.machine[s.level.basin.surfaceKey||'waterY'];
export function submerged(s,x,y){
 const b=s.level.basin;
 if(!b||x<=b.left||x>=b.right||y<=waterSurface(s)||y>b.bottom)return false;
 return !b.pockets||!airPockets(s).some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);
}
export const airPockets=s=>(s.level.basin.pockets||[]).map(p=>p.anchor?{...p,x:p.x+s.machine[p.anchor].x}:p);
export function waterInAirPocket(s,h){const headY=h.y-20;return airPockets(s).some(p=>h.x>p.x+10&&h.x<p.x+p.w-10&&headY>p.y&&headY<p.y+p.h);}
function setSwimming(s,h){
 const swimming=h.id===0&&h.x>s.level.basin.left&&h.x<s.level.basin.right&&h.y+44>waterSurface(s)+4&&h.breach===0&&!waterInAirPocket(s,h)&&!h.climbing;
 // Crossing the surface used to replace a falling velocity with stale/zero
 // swim velocity, suspending Erik with only his feet in the water. Carry the
 // entry momentum into water drag, including a returning surface jump.
 if(swimming&&!h.swimming)h.swimVy=Math.max(-180,Math.min(250,h.vy));
 h.swimming=swimming;
 if(swimming){h.ground=false;h.coyote=0;h.land=0;}
}

function breathing(s,dt){
 for(const h of s.heroes){const refuge=waterInAirPocket(s,h);
  // Swimming turns Erik's head down to the horizontal body plane. Pocket
  // entry uses the standing head because he turns upright in its air cavity.
  const headY=h.y+(h.swimming&&!refuge?4:-20),under=h.x>=s.level.basin.left&&h.x<=s.level.basin.right&&headY>waterSurface(s)+2;
  h.underwater=under&&!refuge;h.inAirPocket=under&&refuge;
  if(h.underwater){h.air=Math.max(0,h.air-dt);if(h.air===0){h.airDamage+=dt;if(h.airDamage>=1){h.airDamage-=1;damage(s,h,1);if(s.failed)s.failure=['Erik','Baleog','Olaf'][h.id]+' ran out of air. Reach the surface or an open-bottom bell.';}}}
  else{h.air=Math.min(WATER_AIR,h.air+dt*8);h.airDamage=0;}
 }
}

export function enterWater(s,dt){
 if(!s.level.basin||s.level.basin.current)return;
 for(const h of s.heroes){h.air??=WATER_AIR;h.airDamage??=0;h.waterFloat=h.id===2&&h.x>s.level.basin.left&&h.x<s.level.basin.right&&h.y+44>=waterSurface(s)-8;
  h.breach=Math.max(0,(h.breach||0)-dt);
  if(h.id===0&&h.breach>0&&h.vy>=0&&h.y+44>waterSurface(s)+4)h.breach=0;
  setSwimming(s,h);
 }
}
export function waterMotion(s,input,dt){
 if(!s.level.basin||s.level.basin.current)return;
 const {left,right,up,down}=input;
 s.heroes[0].swimIntent={left,right,up,down};
 const surfaceVelocity=s.machine.surfaceVelocity||0;
 for(const h of s.heroes){
  if(h.climbing)continue;
  const active=h.id===s.active,wet=submerged(s,h.x,h.y+40);
  if(h.waterFloat){
   // Damped buoyancy changes velocity, never position. Entering from depth
   // takes time to rise; the feed-forward term follows a receding surface.
   const acceleration=Math.max(-800,Math.min(800,16*(waterSurface(s)-24-h.y)-8*(h.vy-surfaceVelocity)));
   h.vy=Math.max(-180,Math.min(180,h.vy+acceleration*dt))-1250*dt;h.ground=false;continue;
  }
  if(h.swimming&&h.id===0&&h.breach===0){
   if(active&&input.jump&&h.y+44<waterSurface(s)+65){h.breach=.65;h.vy=-570;h.swimming=false;h.ground=false;}
   else{const dir=active?Number(!!input.right)-Number(!!input.left):0,vertical=active?Number(!!input.down)-Number(!!input.up):0;
    h.vx=approach(h.vx,dir*175,650*dt);h.moveX=h.vx*dt;h.swimVy=approach(h.swimVy||0,vertical*160,600*dt);h.vy=h.swimVy-1250*dt;h.ground=false;
    if(active&&input.down&&h.support===s.level.basin.dropSupport&&h.support)h.y+=8;
   }
  }else if(wet&&h.id===1){if(s.machine.operator!==h.id){h.vx=Math.max(-110,Math.min(110,h.vx));h.moveX=h.vx*dt;}h.vy=Math.min(h.vy,190-1250*dt);}

 }
}
export function leaveWater(s,dt){
 if(!s.level.basin||s.level.basin.current)return;
 const erik=s.heroes[0];setSwimming(s,erik);
 breathing(s,dt);
 // Only deliberate swimming travel drives the stroke. Released controls,
 // inactive characters, passive currents and contact with a wall/floor freeze
 // its current key instead of running a perpetual elapsed-time animation.
 const input=erik.swimIntent||{};
 if(erik.swimming&&s.active===0&&(input.left||input.right||input.up||input.down)){
  const dx=Number(!!input.right)-Number(!!input.left),dy=Number(!!input.down)-Number(!!input.up),intent=Math.hypot(dx,dy);
  const distance=intent?Math.max(0,((erik.x-erik.prevX)*dx+(erik.y-erik.prevY)*dy)/intent):0;
  erik.swimDistance=(erik.swimDistance||0)+distance;
 }
}
// A fast surface current recovers a missed ferry before a body can submerge.
export function sweepToBank(s,h,bankY,dt){
 const {left,current}=s.level.basin;
 h.x=Math.max(left,h.prevX-dt*current);h.vx=0;h.vy=0;h.ground=false;
 h.y=approach(h.y,waterSurface(s)-22,dt*220);h.support='current';
 if(h.x===left){h.x=left-2;h.y=bankY-44;h.ground=true;h.support='west'}
}
export function waterDeck(s){
 const d=s.level.basin.deck;
 if(d)return {x:2*Math.round(s.machine[d.center]/2)-d.w/2,y:2*Math.round(waterSurface(s)/2),w:d.w,h:d.h};
}
