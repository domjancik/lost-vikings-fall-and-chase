import {revealMechanism} from '../../core/mechanism.js';
import {planClimb} from '../../core/ladder-context.js';
import {prepareCrew,changeForm} from '../../core/crew.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const approach=(x,y,d)=>x+clamp(y-x,-d,d);
// The plunger sits entirely on the east span. The shaft stays clear in both directions.
export const plunger={x:1590,width:164,top:210,base:240,travel:14};
export const level={
 name:'THE WEIGHT OF NOTHING',mechanic:'observatory',worldWidth:2880,worldTop:0,worldBottom:1760,deathY:1850,
 subtitle:'Someone drew a world here, then rubbed out its weight.',
 story:['Someone drew a world here, then rubbed out its weight.'],
 hint:'Climb to the hanging rock with Baleog. Lift the projector on Olaf’s saucer. Jump into the left well. Turn with Left and Right. Hold Alt to thrust, release to coast. Turn around and thrust to slow down. Face right and fire through the barrel. Shift the window to bend the path. Take the small passage, then launch through the open roof. Steer right onto the switch and return through the hatch.',
 floors:[{x:0,w:2880,y:1540}],platforms:[{x:1760,w:128,y:690},{x:1510,w:540,y:948}],
 ladders:[{x:824,top:1434,bottom:1540},{x:1650,top:948,bottom:1540},{x:1340,top:1240,bottom:1540}],
 exit:{x:2740,y:1540,w:180}
};
export const forms=[['FIRE','THRUST'],['DRIFT','—'],['DROP','—']];
export const names=['SHIP','ROCK','SAUCER'];
// All stops are machine contacts, independent of the transformation fields.
export const gantry={top:276,bottom:338,ends:[[0,540],[638,1260],[1480,2468]]};
export const track={left:758,right:1444,halfHull:60,rideY:1390};
function spansAt(m){
 return m.hatch<1?[...gantry.ends,[1260+220*m.hatch,1480]]:gantry.ends;
}
export function underGantry(x,m){
 return spansAt(m).some(([a,b])=>x>=a&&x<b);
}
export function setup(s){
 s.level=level;s.enemies=[];s.turret=s.crate=false;
 s.machine={lens:824,seat:0,shots:[],dust:[],gate:0,hatch:0,preview:[],struck:false};
 s.machine.preview=aim(s.machine);
 for(const h of s.heroes)Object.assign(h,{x:160-54*h.id,y:1496,ground:true,form:-1,angle:0});
}
// The tread reaches full width two native rows below its crop origin.
function upperBlocks(m){
 const spans=spansAt(m);
 const {x,width,top,base,travel}=plunger;
 return [
  // The engine adds 15 units of sole overlap per side. Keep the foot centre over the cap.
  {x:x-14,w:28,y:top+travel*m.gate,bottom:base,support:'bell'},
  {x:x-width/2,w:width,y:base,bottom:gantry.top},
  ...spans.map(([a,b])=>({x:a,w:b-a,y:gantry.top,bottom:gantry.bottom}))
 ];
}
export const floors=s=>[...upperBlocks(s?.machine||{gate:0,hatch:0}),...level.floors,...level.platforms];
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
export function steerShip(s,h,v,keys,dt){
 const m=s.machine,dir=Number(!!keys.right)-Number(!!keys.left);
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
}
export function steerSaucer(h,vx,dir,dt){
 h.vx=approach(vx,dir*252,dt*1800);h.moveX=h.vx*dt;h.vy=-1250*dt;
}
export function advance(p,m,dt,insideField=(x,y)=>region(m,x,y)>=0){
 const n=Math.ceil(dt*240),step=dt/n;
 for(let i=0;i<n;i++){
  const a=insideField(p.x,p.y)?0:1250;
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
 prepareCrew(s,a.form<0||a.small?input:null,dt);
 s.shots=s.shots.filter(p=>{
  if(p.x<=0||p.x>=level.worldWidth)return false;
  if(p.x>=540&&p.x<=638&&p.y<1300)return false;
  if(p.x>=2468&&p.x<=2580&&p.y<1550-240*m.gate)return false;
  return !(p.x>=1760&&p.x<=1888&&p.y>=690&&p.y<916);
 });
 const dir=Number(!!input.right)-Number(!!input.left);
 const climbs=[];
 for(const h of s.heroes){
  const keys=h===a?input:{},v=old[h.id];
  // Only bodies that can grip rungs can interrupt free flight here.
  const grip=!h.formLocked&&(h.form<0||h.form===1)&&(!h.small||h.x>1600&&h.y>904);
  const plan=planClimb(s,h,input,dt,grip);
  if(plan){climbs.push([h,plan.x,plan.y,keys]);continue}
  if(h.form===0){
   steerShip(s,h,v,keys,dt);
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
   steerSaucer(h,v.vx,h===a?dir:0,dt);
  }else if(h.coast&&!h.ground){
   h.vx=v.vx+(h===a?dir*dt*310:0);h.moveX=h.vx*dt;
  }
 }

 const surfaces=floors(s);
 integrateMotion(s,surfaces,[
  ...surfaces.filter(p=>p.bottom).map(p=>({x:p.x,w:p.w,top:p.y,bottom:p.bottom,on:true})),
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
  if(h.y<gantry.bottom&&v.y>=gantry.bottom&&surfaces.some(p=>p.bottom===gantry.bottom&&h.x+16>p.x&&h.x-16<p.x+p.w)){
   h.y=gantry.bottom;h.vy=0;
  }
  if(h.y<level.worldTop){h.y=level.worldTop;h.vy=0}
  if(h.ground)h.coast=false;
  const zone=region(m,h.x,h.y+22);
  if(h===o&&zone===3&&!h.climbing){
   if(h.form!==2){h.y=track.rideY;h.vy=0}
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
   changeForm(s,h,next);
  }
 }
 if(b.small&&b.y>=904&&b.y<906&&b.x>=1740)changeForm(s,b,-1);
 if(!m.released&&b.small&&b.x>1820&&b.x<1860&&b.y===904){
  m.released=true;revealMechanism(s,'hatch',1.8,{x:1226,y:232,width:288,height:148});
 }
 const half=m.fragment;
 if(half&&b.form===1&&Math.abs(b.y-half.y)<2&&
    (b.x-half.x)*(old[1].x-half.x)<=0&&b.vx<=0){
  b.x=half.x;b.y=half.y;b.vx=b.vy=0;
  b.small=b.drifting=false;m.fragment=null;b.joinedAt=b.animTime;
  cue(s,'join',b.x,b.y);
 }
 if(!m.struck&&s.heroes.some(h=>h.support==='bell')){
  m.struck=true;revealMechanism(s,'gate',2.2,{x:2470,y:1312,width:286,height:244});
 }
 m.hatch=approach(m.hatch,m.released?1:0,dt*1.1);
 m.gate=approach(m.gate,m.struck?1:0,dt*.7);
 for(const h of s.heroes)if(h.support==='bell')h.y=plunger.top+plunger.travel*m.gate-44;
 // A saucer in the projected field cannot lift its own projector.
 const carrying=o.form===2&&!o.lowering&&o.y===track.rideY&&region(m,o.x,o.y+22)===3&&
  o.x>=track.left+track.halfHull&&o.x<=track.right-track.halfHull&&Math.abs(o.x-m.lens)<=72;
 m.seat=approach(m.seat,carrying?1:0,dt*5);
 m.lens=approach(m.lens,carrying?o.x:824,dt*(carrying?320:150));
 if(m.last!==m.lens){m.preview=aim(m);m.last=m.lens}
 shots(s,dt);
 s.power=m.struck;s.won=m.gate===1&&s.heroes.every(h=>h.x>2670&&h.ground);
}
