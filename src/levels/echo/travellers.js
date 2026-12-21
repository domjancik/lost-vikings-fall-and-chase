import {prepareMotion} from '../../core/movement.js';
export const roster={
 dizzy:['TUMBLE','DROP',570,0],samurai:['JUMP','SLASH',460,1],lemming:['JUMP','BLOCK',398,2],
 link:['HOOK','HAUL',0,0],sonic:['ROLL','BRAKE',0,0],prince:['LEAP','DROP',570,0],
 gunner:['JUMP','BUSTER',570,0],diver:['MOOR','RELEASE',0,1]
};
export const orchard=['dizzy','samurai','lemming'],nursery=['sonic','lemming','link','samurai'];
export const echoes=[['link','diver','lemming'],['prince','dizzy','lemming'],['gunner','samurai','lemming']];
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
 prepareMotion(s,role?{...input,jump:false,action:false}:input,dt);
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
 if((role==='dizzy'||role==='prince')&&alt&&!a.ground)a.vy=Math.max(160,a.vy);
 if(role==='samurai'&&alt&&!a.slash){a.slash=.56;a.tool=.56;}
 if(role==='lemming'){
  if(alt&&a.ground)a.block=!a.block;
  if(a.block)a.moveX=a.vx=0;
 }
 if(role==='sonic'){
  if(primary)a.roll=true;
  if(alt)a.roll=false;
  if(a.roll){
   const last=a.rollSpeed??a.vx,target=(Number(!!input.right)-Number(!!input.left))*310;
   const delta=dt*(target?1640:2600);
   a.rollSpeed=last+Math.max(-delta,Math.min(delta,target-last));
   a.moveX=(last+a.rollSpeed)*dt/2;a.vx=a.rollSpeed;
   a.spin=(a.spin||0)+a.moveX/19;
  }else a.rollSpeed=undefined;
 }
 return {role,primary,alt};
}
