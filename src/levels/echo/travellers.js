import {prepareCrew} from '../../core/crew.js';
export const roster={
 dizzy:['TUMBLE','DROP',570,0],samurai:['JUMP','SLASH',460,1],lemming:['JUMP','BLOCK',398,2],
 link:['HOOK','—',0,0],sonic:['JUMP','BRAKE',0,0],prince:['LEAP','STEP',570,0],
 gunner:['JUMP','BUSTER',570,0]
};
export const orchard=['dizzy','samurai','lemming'],nursery=['sonic','lemming','link','samurai'];
export const echoes=[['link','sonic','lemming'],['prince','dizzy','lemming'],['gunner','samurai','lemming']];
export const labels=row=>row.map(k=>roster[k].slice(0,2));
export function advanceHook(h,x,y,dt){
 const k=h.hook;k.t=Math.min(1,k.t+dt*1.42);
 const u=k.t*k.t*(3-2*k.t);
 h.x=k.x+(x-k.x)*u;h.y=k.y+(y-k.y)*u-80*Math.sin(Math.PI*u);
 h.vy=h.vx=0;h.ground=k.t===1;if(h.ground)h.hook=null;
}
export function prepareTravellers(s,input,dt,row,{kickPost}={}){
 const a=s.heroes[s.active],role=row[a.form],primary=!!(input.jump||input.sword),alt=!!input.action;
 for(const h of s.heroes){
  const key=row[h.form];
  h.profile=key?roster[key][3]:undefined;
  if(!key)continue;
  h.shield=h.shieldUp=false;h.bash=h.bashBuffer=h.jumpBuffer=0;
  if(key==='dizzy')h.airTime=h.ground?0:(h.airTime||0)+dt;
  if(key==='samurai')h.slash=Math.max(0,(h.slash||0)-dt);
 }
 const previous=a.vx;
 if(role&&a.ground&&!a.climbing&&!previous&&!!input.left!==!!input.right)a.stepStart=a.walk||0;
 prepareCrew(s,input,dt);
 if(!role||a.climbing)return;
 const [, ,speed]=roster[role];
 if(primary&&speed&&(a.ground||a.coyote>0)){
  a.vy=-speed;a.ground=false;a.support=null;a.coyote=0;a.takeoff=.1;a.block=false;
 }
 if(role==='samurai'){
  if(a.ground)a.kick=false;
  if(primary&&a.takeoff===.1&&Math.abs(a.x-kickPost)<66){
   a.vy=-820;a.kick=true;a.face=1;a.vx=350;
  }
  if(a.kick&&!a.ground)a.moveX=dt*260;
 }
 if(role==='link'&&primary&&!a.hook){a.hook={x:a.x,y:a.y,t:0};a.face=1;}
 if(role==='dizzy'&&alt&&!a.ground)a.vy=Math.max(160,a.vy);
 if(role==='samurai'&&alt&&!a.slash){
  a.slash=.56;
  if(s.level.mechanic==='orchard')a.tool=a.slash; // Orchard checks blade contact against the rising knot.
 }
 if(role==='lemming'){
  if(alt&&a.ground)a.block=!a.block;
  if(a.block)a.moveX=a.vx=0;
 }
 if(role==='prince'){
  a.careful=!!(a.ground&&(alt||input.altHeld));
  if(a.careful){
   const dir=Number(!!input.right)-Number(!!input.left);
   a.vx=dir*66;a.moveX=a.vx*dt;
   const floor=[...s.level.floors,...s.level.platforms].find(p=>Math.abs(p.y-a.y-44)<1&&a.x>=p.x&&a.x<=p.x+p.w);
   if(floor&&dir){
    const room=dir>0?floor.x+floor.w-a.x:a.x-floor.x;
    a.moveX=dir*Math.min(Math.abs(a.moveX),Math.max(0,room-3));
    if(!a.moveX)a.vx=0;
   }
  }
 }
 if(role==='sonic')spinMotion(a,input,primary,alt,previous,dt);
 return {role,primary,alt};
}

// A rolling body carries momentum. Only a coupled tread can turn on the spot.
function spinMotion(h,input,primary,brake,v,dt){
 const dir=Number(!!input.right)-Number(!!input.left),tread=h.support==='ferry'||h.support==='winch';
 const approach=(target,rate)=>v+Math.max(-rate*dt,Math.min(rate*dt,target-v));
 h.crouch=false;
 if(brake&&h.ground){
  h.chargeSpin=0;h.roll=false;h.moveX=h.vx=0;return;
 }
 if(h.ground&&input.down&&!h.roll&&Math.abs(v)>=100)h.roll=true;
 if(h.ground&&input.down&&(!h.roll||h.chargeSpin)){
  h.crouch=true;
  if(primary)h.chargeSpin=Math.min(1,(h.chargeSpin||0)+.4);
  if(h.chargeSpin){
   h.roll=true;h.spin=(h.spin||0)+dt*h.face*(18+26*h.chargeSpin);
  }
  h.moveX=h.vx=0;return;
 }
 if(h.chargeSpin){
  v=h.face*(460+180*h.chargeSpin);h.chargeSpin=0;
 }else if(primary&&h.ground){
  h.vy=-510;h.ground=false;h.support=null;h.coyote=0;h.airSpin=true;
 }
 if(h.ground)h.airSpin=false;
 if(tread&&h.roll){
  // A ratchet holds position when the player lets go.
  h.vx=dir*340;
 }else if(h.roll){
  h.vx=approach(0,dir*v<0?1200:130);
  if(Math.abs(h.vx)<54)h.roll=false;
 }else h.vx=approach(dir*400,dir?(dir*v<0?1650:720):1680);
 h.moveX=(tread&&h.roll?h.vx:(v+h.vx)/2)*dt;
 if(h.roll||h.airSpin)h.spin=(h.spin||0)+(h.moveX||(!h.ground?dt*310:0))/30;
}
