// Debris stays active throughout an orbit. Warn once as it approaches a
// traveller, then wait for clearance before rearming the same object.
function nearDebris(s,d,wasNear){
 if(s.machine.safety||d.phase!=='active')return false;
 return s.heroes.some(h=>{
  if(h.dead)return false;
  const dx=d.x-h.x,dy=d.y-(h.y+22),distance=Math.hypot(dx,dy);
  if(wasNear)return distance<150;
  return distance>42&&distance<110&&dx*d.vx+dy*d.vy<0;
 });
}
export function createOrbitSounds(){let state=null,previous=null,lastMotor=0,lastStep=[0,0,0];return s=>{
 if(s.level.mechanic!=='orbit'){state=null;return [];}
 const g=s.machine,now={
  boots:s.heroes.map(h=>h.boots),phases:g.plates.map(p=>p.phase),ropes:[...g.ropeCut],
  clamp:g.hook.plateId,attempts:g.hook.attempts,attached:s.heroes.map(h=>h.magnet?.plateId??null),
  sequence:g.sequence,dock:g.hookDocked,release:g.releaseAt,reset:g.resetAt,brake:g.ropeCut[4],
  blocks:g.blocks,debris:g.debris.map((d,n)=>nearDebris(s,d,state===s&&previous.debris[n]))
 };
 if(state!==s){state=s;previous=now;lastMotor=s.time;lastStep=[s.time,s.time,s.time];return [];}
 const events=[],add=(name,x,id=0)=>events.push({name,x,id});
 for(let n=0;n<3;n++)if(now.boots[n]!==previous.boots[n])add(now.boots[n]?'magnetOn':'magnetOff',s.heroes[n].x,n);
 for(let n=0;n<3;n++)if(now.attached[n]!==previous.attached[n]&&now.attached[n]!==null)add('magnetGrab',s.heroes[n].x,n);
 const docked=now.dock&&!previous.dock,clampChanged=now.clamp!==previous.clamp;
 if(docked)add('land',2900,2);
 else if(clampChanged)add(now.clamp===null?'hookRelease':'shieldHit',g.hook.x);
 else if(now.attempts!==previous.attempts&&now.clamp===null)add('hookMiss',g.hook.x);
 if(now.sequence!==previous.sequence&&now.sequence>previous.sequence)add('orbitLatch',[1360,3180,1168,880][g.lastSwitch??0]);
 if(now.reset!==previous.reset)add('orbitReset',1120);
 if(now.release!==previous.release)add('orbitRelease',1120);
 if(now.brake&&!previous.brake)add('chain',2110);
 for(const h of s.heroes)if(h.magnet&&Math.abs(h.magV)>40&&s.time-lastStep[h.id]>(h.id===2?.32:.23)){add('step',h.x,h.id);lastStep[h.id]=s.time;}
 for(let n=0;n<2;n++){
  const craneContact=n===1&&(clampChanged||now.dock);
  if(now.phases[n]!==previous.phases[n]&&!craneContact)add(now.phases[n]==='charge'?'pump':now.phases[n]==='parked'?'land':'chain',g.plates[n].x);
  if(n===1&&now.ropes[n]&&!previous.ropes[n])add('chain',3180,1);
  if(now.debris[n]&&!previous.debris[n])add('debrisWarning',g.debris[n].x,n);
 }
 if(now.blocks>previous.blocks)add('shieldHit',s.heroes[2].x,2);
 if(g.operator!==null&&Math.hypot(g.hook.vx,g.hook.vy)>10&&s.time-lastMotor>.45){add('cart',g.hook.x);lastMotor=s.time;}
 previous=now;return events;
};}
