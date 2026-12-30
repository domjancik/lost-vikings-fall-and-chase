import {enterWater,waterMotion,submerged} from './water.js';
import {prepareMotion} from './movement.js';
import {shieldControls} from './projectile-collision.js';
import {startBash} from './bash.js';

// A pose is relative to the sole, including on magnetic walls and ceilings.
export function localHeroPoint(h,x,y){
 const a=h.rotation||0,c=Math.cos(a),s=Math.sin(a);
 const sole=h.magnetSole||{x:h.x,y:h.y+44},scale=h.small?.5:1;
 return {x:sole.x+(x*c-y*s)*scale,y:sole.y+(x*s+y*c)*scale};
}

function fire(s,h){
 const angle=h.rotation||0,speed=580*h.face;
 const vx=Math.cos(angle)*speed;
 s.shots.push({kind:'arrow',...localHeroPoint(h,h.face*25,-44),
  vx,vy:Math.sin(angle)*speed,life:4});
}

// Room hit tests sweep from prevX,prevY to x,y. Other projectile kinds
// belong to the machinery or enemy that supplied their forces.
function fly(s,dt){
 for(const p of s.shots){
  if(p.kind!=='arrow')continue;
  p.prevX=p.x;p.prevY=p.y;
  const travel=dt*(submerged(s,p.x,p.y)?.5:1);
  p.x+=(p.vx??p.v)*travel;p.y+=(p.vy||0)*travel;
  p.life=(p.life??4)-dt;
 }
 s.shots=s.shots.filter(p=>p.kind!=='arrow'||(p.life>0&&p.x>0&&p.x<(s.level.worldWidth??1440)));
}

// Exactly once per playable tick. Null input means captive or at a console.
// Transformed bodies can still use movement but never consume Viking actions.
export function prepareCrew(s,input,dt){
 const h=s.heroes[s.active],ordinary=input!=null&&!(h.form>=0);
 s.cooldown=Math.max(0,(s.cooldown||0)-dt);
 for(const hero of s.heroes)hero.swing=Math.max(0,(hero.swing||0)-dt);
 if(ordinary&&h.id===2)shieldControls(h,input);
 if(!ordinary)h.bashBuffer=0;
 enterWater(s,dt);
 prepareMotion(s,ordinary?input:{left:input?.left,right:input?.right},dt);
 let strike=false;
 if(ordinary){
  startBash(s,dt);
  if(h.id===1&&!s.cooldown){
   if(input.sword){h.swing=.24;s.cooldown=.30;strike=true}
   else if(input.action){h.bow=.28;s.cooldown=.35;fire(s,h)}
  }
 }
 waterMotion(s,input||{},dt);
 fly(s,dt);
 return strike;
}

// Reset pose and action state once per boundary. Preserve momentum and cargo.
export function changeForm(s,h,form){
 if(form===h.form)return;
 h.form=form;h.changed=s.time;
 h.airTime=0;h.stepStart=h.walk||0;
 h.swing=h.bow=h.bash=h.bashBuffer=h.jumpBuffer=h.tool=h.slash=h.chargeSpin=0;
 h.roll=h.block=h.kick=h.airSpin=h.crouch=h.shieldUp=false;
 h.shield=h.id===2&&form<0;
}
