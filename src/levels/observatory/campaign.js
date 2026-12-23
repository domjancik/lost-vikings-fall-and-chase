import {prepareMotion,integrateMotion,finishClimb} from '../../core/movement.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const approach=(x,y,d)=>x+clamp(y-x,-d,d);
export const level={
 name:'THE WEIGHT OF NOTHING',mechanic:'observatory',worldWidth:2880,worldTop:0,worldBottom:1760,deathY:1850,
 subtitle:'He has drawn a place where even weight can be erased.',
 story:['He has drawn a place where even weight can be erased.'],
 hint:'Climb to the hanging rock with Baleog. Lift the projector on Olaf’s saucer. Jump into the left well. Turn with Left and Right. Hold Alt to thrust, release to coast. Turn around and thrust to slow down. Face right and fire through the barrel. Shift the window to bend the path. Take the small passage, then launch through the open roof.',
 floors:[{x:0,w:2880,y:1540}],platforms:[{x:1760,w:128,y:690},{x:1510,w:540,y:948},{x:1240,w:282,y:224},{x:1258,w:164,y:190}],
 ladders:[{x:824,top:1434,bottom:1540},{x:1650,top:948,bottom:1540},{x:1340,top:1240,bottom:1540}],
 exit:{x:2740,y:1540,w:180}
};
export const forms=[['FIRE','THRUST'],['DRIFT','—'],['DROP','—']];
export const names=['SHIP','ROCK','SAUCER'];
// All stops are machine contacts, independent of the transformation fields.
export const gantry={top:276,bottom:338,ends:[[0,540],[638,1260],[1480,2468]]};
export const track={left:758,right:1444,halfHull:60};
export function underGantry(x,m){
 return gantry.ends.some(([a,b])=>x>=a&&x<b)||
  (x>=1260+220*m.hatch&&x<1480);
}
export function setup(s){
 s.level=level;s.enemies=[];s.turret=s.crate=false;
 s.machine={lens:824,seat:0,shots:[],dust:[],gate:0,hatch:0,preview:[],struck:false};
 s.machine.preview=aim(s.machine);
 for(const h of s.heroes)Object.assign(h,{x:160-54*h.id,y:1496,ground:true,form:-1,angle:0});
}
// The tread reaches full width two native rows below its crop origin.
export const floors=s=>[{x:1312,w:56,y:160+14*(s?.machine.gate||0),support:'bell'},...level.floors,...level.platforms];
export function fields(m){
 return [
  [238,1180,290,324],[238,664,290,316],[238,338,290,174],
  [742,1382,726,60],[1540,812,200,134],
  [m.lens-150,400,300,870]
 ];
}
export const inside=([l,t,w,h],x,y)=>x>=l&&x<l+w&&y>=t&&y<t+h;
export const region=(m,x,y)=>fields(m).findIndex(r=>inside(r,x,y));
export function focusShot(s,focus){
 if(s.round!==17||s.level.mechanic!=='observatory' )return focus;
 if(s.active===2&&s.heroes[2].form===2)return {...focus,y:focus.y-96,prevY:focus.prevY-96};
 if(s.active!==0)return focus;
 const shot=s.machine.shots.find(p=>p.bored)||(s.machine.lastFlight?.until>s.time&&s.machine.lastFlight);
 return shot?{...focus,x:shot.x,y:shot.y,prevX:shot.x,prevY:shot.y}:focus;
}
const cue=(s,name,x,y)=>{s.machine.sound={name,x,y,at:s.time}};
function burst(m,x,y){
 for(let j=0;j<12;j++)m.dust.push({x,y,vx:Math.cos(j*2.4)*130,vy:Math.sin(j*2.4)*130,t:.5});
}
// Integrate the same path for sighting and impact. A field removes only
// acceleration. Even a fast projectile keeps both components on crossing.
export function advance(p,m,dt){
 const n=Math.ceil(dt*240),step=dt/n;
 for(let i=0;i<n;i++){
  const a=region(m,p.x,p.y)<0?1250:0;
  p.x+=p.vx*step;p.y+=p.vy*step+.5*a*step*step;p.vy+=a*step;
 }
}
export function aim(m){
 const p={x:640,y:360,vx:900,vy:0},points=[];
 while(p.x<1700){points.push([p.x,p.y]);advance(p,m,1/30)}
 return points;
}
function shots(s,dt){
 const m=s.machine,b=s.heroes[1];
 m.shots=m.shots.filter(p=>{
  advance(p,m,dt);
  if(!p.bored&&p.x>=526&&p.x<574&&p.vx>0&&Math.abs(p.y-360)<19&&Math.abs(p.vy)<130){
   p.bored=true;p.y=360;p.vx=900;p.vy=0;
  }
  if(p.bored&&p.x<640){p.y=360;p.vy=0}
  if(p.bored)m.lastFlight={x:p.x,y:p.y,until:s.time+.85};
  if(p.bored&&b.form===1&&!b.small&&Math.hypot(p.x-b.x,p.y-b.y-22)<46){
   m.fragment={x:b.x,y:b.y};
   burst(m,b.x,b.y+22);b.small=true;b.vx=p.vx*.16;b.drifting=true;
   cue(s,'break',p.x,p.y);return false;
  }
  // Only the barrel's sighting path terminates at the target deck.
  const wall=p.x>=540&&p.x<=638&&p.y<=1300;
  const roof=p.y<=gantry.bottom&&p.y>=gantry.top&&underGantry(p.x,m);
  const deck=level.platforms.some(r=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<r.y+42);
  if(p.bored?p.y>938||p.x>1750:wall||roof||deck||p.x<=0||p.x>=level.worldWidth||p.y<=0||p.y>=level.floors[0].y){
   burst(m,p.x,p.y);return false;
  }
  return true;
 });
 for(const d of m.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.t-=dt}
 m.dust=m.dust.filter(d=>d.t>0);
}
export function stepRoom(s,input,dt){
 const m=s.machine,[e,b,o]=s.heroes,a=s.heroes[s.active];
 s.time+=dt;
 const old=s.heroes.map(h=>({vx:h.vx,vy:h.vy,x:h.x,y:h.y}));
 prepareMotion(s,a.form<0||a.small?input:{},dt);
 b.swing=Math.max(0,(b.swing||0)-dt);
 b.weaponDelay=Math.max(0,(b.weaponDelay||0)-dt);
 if(a===b&&b.form<0&&!b.weaponDelay){
  if(input.sword){b.swing=.24;b.weaponDelay=.3}
  else if(input.action){
   b.bow=.28;b.weaponDelay=.35;
   s.shots.push({kind:'arrow',x:b.x+b.face*25,y:b.y+(b.small?22:0),v:b.face*580});
  }
 }
 s.shots=s.shots.filter(p=>{
  p.prevX=p.x;p.x+=p.v*dt;
  if(p.x<=0||p.x>=level.worldWidth)return false;
  if(p.x>=540&&p.x<=638&&p.y<1300)return false;
  if(p.x>=2468&&p.x<=2580&&p.y<1550-240*m.gate)return false;
  return !(p.x>=1760&&p.x<=1888&&p.y>=690&&p.y<916);
 });
 const dir=Number(!!input.right)-Number(!!input.left);
 const climbs=[];
 for(const h of s.heroes){
  const keys=h===a?input:{},v=old[h.id];
  const ladder=level.ladders.find(l=>Math.abs(l.x-h.x)<34&&h.y+44>=l.top-3&&h.y+44<=l.bottom+1);
  // A rock resting on the ladder can always reverse back onto its rungs.
  if(ladder&&(keys.up||keys.down)&&!h.formLocked&&(h.form<0||h.form===1)&&
     (!h.small||ladder.x===1650&&h.y>904))h.climbing=true;
  if(!ladder||keys.left||keys.right||keys.jump||keys.sword)h.climbing=false;
  if(h.climbing){
   const y=clamp(h.y+(keys.up?-1:keys.down?1:0)*dt*220,ladder.top-44,1496);
   climbs.push([h,ladder.x,y,keys]);h.moveX=h.vx=h.vy=0;continue;
  }
  if(h.form===0){
   h.vx=v.vx;h.vy=v.vy;h.ground=false;
   if(keys.left||keys.right)h.angle+=dir*dt*3.4;
   else if(h.steering&&Math.abs(Math.sin(2*h.angle))<.32)h.angle=Math.round(h.angle/(Math.PI/2))*Math.PI/2;
   h.steering=!!dir;
   const dx=Math.sin(h.angle),dy=-Math.cos(h.angle);
   h.thrust=!!(keys.altHeld||keys.action);
   if(h.thrust){h.vx+=dx*dt*1420;h.vy+=dy*dt*1420}
   h.vx=clamp(h.vx,-740,740);h.vy=clamp(h.vy,-960,880);
   h.moveX=h.vx*dt;h.vy-=1250*dt;
   if(keys.jump&&!s.cooldown){
    m.shots.push({x:h.x+dx*26,y:h.y+22+dy*26,vx:dx*900,vy:dy*900});
    s.cooldown=.24;cue(s,'arrow',h.x,h.y);
   }
  }else if(h.drifting){
   // Keep the shot's impulse through zero gravity, even with Erik selected.
   // Steering blends into the drift. Only the deck outside slows the fragment.
   const steer=h===a?dir:0;
   h.vx=approach(v.vx,steer*175,dt*(steer?480:h.form===1?0:600));
   h.moveX=(h.vx+v.vx)*dt*.5;
   if(h.form===1)h.vy=-1250*dt;
   else if(!h.vx||steer)h.drifting=false;
  }else if(h.form===1&&!h.small){
   h.vx=v.vx;h.moveX=v.vx*dt;h.vy=v.vy-1250*dt;
  }else if(h.form===2){
   h.vx=approach(v.vx,h===a?dir*252:0,dt*1800);h.moveX=h.vx*dt;h.vy=-1250*dt;
  }else if(h.coast&&!h.ground){
   h.vx=v.vx+(h===a?dir*dt*310:0);h.moveX=h.vx*dt;
  }
 }
 s.cooldown=Math.max(0,s.cooldown-dt);
 integrateMotion(s,floors(s),[
  {x:540,w:98,top:0,bottom:1300,on:true},
  {x:2470,w:110,top:0,bottom:1550-240*m.gate,on:true}
 ],dt);
 for(const [h,x,y,k] of climbs){
  finishClimb(s,h,x,y,k);
  if(y===1496||y===level.ladders.find(l=>l.x===x).top-44)h.climbing=false;
 }
 for(const h of s.heroes){
  const v=old[h.id];
  // The duct clears 32 units. A fragment occupies 24, a full Viking 44.
  if(h.x>1744&&h.x<1904&&h.y+44>690.01&&h.y+(h.small?20:0)<916){
   h.x=v.x<1824?1744:1904;h.vx=0;
  }
  if(h.y<gantry.bottom&&v.y>=gantry.bottom&&underGantry(h.x,m)){
   h.y=gantry.bottom;h.vy=0;
  }
  if(h.y<level.worldTop){h.y=level.worldTop;h.vy=0}
  if(h.ground)h.coast=false;
  const zone=region(m,h.x,h.y+22);
  if(h===o&&zone===3&&!h.climbing){
   if(h.form!==2){h.y=1390;h.vy=0}
   const contact=clamp(h.x,track.left+track.halfHull,track.right-track.halfHull);
   if(contact!==h.x){h.x=contact;h.vx=0}
   if(a===h&&input.jump)h.lowering=true;
   if(h.lowering){h.y+=dt*180;h.vy=180;if(h.y>=1420)h.lowering=false}
  }
  if(h===b&&zone===4&&h.climbing&&h.y<=904){h.climbing=false;h.vy=h.vx=0}
  const next=h.climbing?-1:region(m,h.x,h.y+22)>=0?h.id:-1;
  if(next!==h.form){
   if(h.form===0){h.coast=true;h.steering=h.thrust=false}
   if(h.small&&zone===4&&next===1){
    h.drifting=true;
    h.vx=clamp(h.vx,-110,110);
   }
   h.form=next;h.changed=s.time;
  }
 }
 if(b.small&&b.y>=904&&b.y<906&&b.x>=1740)b.form=-1;
 if(!m.released&&b.small&&b.x>1820&&b.x<1860&&b.y===904){
  m.released=true;m.reveal={kind:'hatch',start:s.time};
 }
 const half=m.fragment;
 if(half&&b.form===1&&Math.abs(b.y-half.y)<2&&
    (b.x-half.x)*(old[1].x-half.x)<=0&&b.vx<=0){
  b.x=half.x;b.y=half.y;b.vx=b.vy=0;
  b.small=b.drifting=false;m.fragment=null;b.joinedAt=b.animTime;
  cue(s,'join',b.x,b.y);
 }
 if(!m.struck&&s.heroes.some(h=>h.support==='bell')){
  m.struck=true;m.reveal={kind:'gate',start:s.time};
 }
 m.hatch=approach(m.hatch,m.released?1:0,dt*1.1);
 const previousGate=m.gate;
 m.gate=approach(m.gate,m.struck?1:0,dt*.7);
 for(const h of s.heroes)if(h.support==='bell')h.y+=14*(m.gate-previousGate);
 const carrying=o.form===2&&Math.abs(o.x-m.lens)<=72;
 m.seat=approach(m.seat,carrying?1:0,dt*5);
 m.lens=approach(m.lens,carrying?o.x:824,dt*(carrying?320:150));
 if(m.last!==m.lens){m.preview=aim(m);m.last=m.lens}
 shots(s,dt);
 s.power=m.struck;s.won=m.gate===1&&s.heroes.every(h=>h.x>2670&&h.ground);
}
