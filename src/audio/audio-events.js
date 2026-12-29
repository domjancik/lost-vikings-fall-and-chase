import {energyEdges,energySnapshot,workingSounds} from './materials.js';
import {steamPhase} from '../levels/clockwork/campaign.js';
import {laserPhase} from '../levels/momentum/campaign.js';
import {WATER_AIR} from '../core/water.js';

// Snapshot the moving parts whose parents are modified in place by the simulation.
function hazardPhase(s){
 const g=s.machine;
 if(s.level.mechanic==='momentum'&&g.highReached&&!g.safety)return laserPhase(g.clock);
 if(s.level.mechanic==='clockwork'&&g.wheel.mode==='docked'&&!g.exitLatched)return steamPhase(g.steamClock);
 return 'off';
}
function machineEdges(s,g,old,add){
 const room=s.level.mechanic;
 if(room==='overload'){
  if(g.sound&&g.sound!==old.sound)add(g.sound.name,g.sound.x);
  if(g.cut!==old.cut||g.tie!==old.tie||g.cleared!==old.cleared)add('hallRope',g.cut!==old.cut?550:g.tie!==old.tie?210:3620);
  if(g.spring>old.spring)add('impact',730);
  if(g.count>old.count||g.latch!==old.latch)add('gateStop',1605);
  if(g.blocks>old.blocks)add('shieldHit',g.car+240);
  if(g.reload>old.reload)add('arrow',3360);
  if(g.locked!==old.locked||g.wind===390&&old.wind!==390)add('gateStop',730);
  if(g.speed===0&&old.speed>0)add('gateStop',g.car+160);
 }
 if(g.hazard!==old.hazard&&g.hazard!=='off'){
  if(room==='momentum')add(g.hazard==='charge'?'laserCharge':'wardenLaser',2160);
  if(room==='clockwork')add(g.hazard==='charge'?'steamCharge':'steamJet',2140);
 }
 if(g.carrierV===0&&old.carrierV>0)add('gateStop',g.carrier.x);
 if(room==='cycle'){
  if(g.brakePose===1&&g.damper===1&&(old.brakePose<1||old.damper<1))add('steamJet',1360);
  if(g.route!==old.route)add('lever',g.carrier.x);
 }
 if(room==='clockwork'){
  if(g.winding&&!old.winding)add('chain',450);
  if(g.catchWound&&!old.catchWound)add('orbitLatch',450);
  if(g.wheelMode==='opening'&&old.wheelMode!=='opening')add('lever',g.wheel.x);
 }
 if(room==='water'&&g.valvePose===1&&old.valvePose<1)add('gateStop',752);
 if(room==='lode'){
  if(!g.liftSpeed&&old.liftSpeed)add('gateStop',2760);
  if(!g.bridgeSpeed&&old.bridgeSpeed)add('gateStop',2100);
 }
 // A moving gate has a continuous pose. Only its arrival hits a stop.
 if(typeof g.gate==='number'&&g.gate!==old.gate&&(g.gate===1||g.gate===0)){
  const x={orchard:1550,nightshift:1100,observatory:2470,echo:s.level.echo===0?2070:1450};
  if(x[room])add('gateStop',x[room]);
 }
 if(['suncrane','nightshift','chair'].includes(room)){
  if(g.sound&&g.sound!==old.sound){
   const {name,x}=g.sound;
   const volley=room==='chair'&&name==='reflect'&&g.parry===old.parry;
   const changed=name==='portal'&&s.heroes.some(h=>h.changed===s.time);
   if(!volley&&!changed&&!(g.spark&&(name==='reflect'&&room==='nightshift'||name==='bash'&&!old.spark)))add(({clang:'shieldHit',cut:'hallRope',gate:'gateStop',power:'portal',bash:'impact'})[name]||name,x);
  }
  if(Number.isFinite(g.x)&&Math.floor(g.x/116)!==Math.floor(old.x/116))add('chain',g.x);
  if(room==='nightshift'&&g.fuse>0&&!(old.fuse>0))add('sewerIgnite');
  if(room==='chair'&&g.greeting&&!old.greeting)add('hallGlobe',g.friend);
 }
 if(room==='observatory'){
  if(g.sound&&g.sound!==old.sound)add(g.sound.name==='break'?'impact':g.sound.name==='join'?'reflect':'arrow',g.sound.x);
  if(g.seat&&!old.seat||g.released&&!old.released)add('chain');
  if(g.struck&&!old.struck)add('plunger');
 }
 if(room==='echo'){
  if(g.hook&&!old.hook||g.latch&&!old.latch)add('chain');
  if(!!g.engaged!==!!old.engaged)add(g.engaged?'cart':'lever',g.ferry);
  if(g.bashing&&!old.bashing)add('bash');
  if(g.draining&&!old.draining)add('pump');
  if(g.drain===1&&old.drain<1||g.cut===1&&old.cut<1)add('impact');
  if(g.basket&&!old.basket||g.stroke<old.stroke&&old.stroke===1)add('lift');
  if(g.stroke!==(old.stroke??0)&&(g.stroke===0||g.stroke===1))add('gateStop');
  if(g.charged&&!old.charged||g.flower&&!old.flower)add('pickup');
  if(g.shot&&!old.shot)add(g.strong?'arrow':'shoot',g.shot);
  if(g.severed&&!old.severed)add('hallRope',904);
  if(g.lower===1&&old.lower<1)add('gateStop',904);
  if(g.heat&&!old.heat)add('forge',1180);
 }
 if(room==='orchard'){
  if(g.dig!==old.dig)add(g.dig===3?'pump':'impact',350);
  if(g.bell==='held'&&old.bell!=='held')add('pickup',896);
  if(g.bell==='shrine'&&old.bell!=='shrine')add('chain',1062);
  if(g.water&&!old.water)add('sewerSplash',410);
  if(g.wind>old.wind)add('bell',1062);
  if(!g.wind&&old.wind)add('lever',1062);
  if(g.cut&&!old.cut)add('hallRope',1400);
 }
 if(room==='nursery'){
  if(g.steps>old.steps)add('hallWood',344+32*g.steps);
  if(g.press!==old.press&&(g.press===1||g.press===0))add('gateStop',494);
  if(g.loaded&&!old.loaded)add('pickup',1100);
  if(g.cut&&!old.cut)add('hallRope',1540);
  if(g.open&&!old.open)add('impact',1540);
  if(g.haul!==null&&old.haul===null)add('chain',1740);
  if(g.drop&&!old.drop)add('lift',1250);
  if(g.cartY===1080&&old.cartY<1080)add('gateStop',1250);
 }
}
import {departureMethod} from '../render/level-transition.js?v=alehall135';
import {mechanismSnapshot,mechanismSounds} from '../campaigns/story/story-audio.js?v=arc46';
// Observe simulation changes, not held inputs: effects occur once at their real trigger.
export function createSoundEvents(){let previous=null,state=null,lastStep=[0,0,0],lastFuse=0,lastMachine=0,lastAmbient=0;return s=>{
 const heroes=s.heroes.map(h=>({...h,inventory:[...h.inventory]})),g={...s.machine,at:s.time,fuseX:['chair','nightshift'].includes(s.level.mechanic)?s.heroes[2].x:null,energy:energySnapshot(s.machine),wheelAngle:s.machine.wheel?.angle,hazard:hazardPhase(s),carrierV:s.machine.carrier?.v,route:s.machine.carrier?.high,wheelMode:s.machine.wheel?.mode,floatX:s.machine.float?.x,transferMask:s.machine.transferred?.reduce((n,on,i)=>n+(on?1<<i:0),0),draftMask:s.machine.drafts?.reduce((n,on,i)=>n+(on?1<<i:0),0),ingredients:[...(s.machine.ingredients||[])]};
 const current={mechanisms:mechanismSnapshot(s),time:s.time,heroes,g,shots:s.shots.filter(p=>p.kind!=='hall-cup').map(p=>({ref:p,kind:p.kind})),bombs:s.bombs.length,blast:s.blast?.time,impact:s.impact?.time,fuse:s.fuse,power:s.power,turret:s.turret,crate:s.crate,failed:s.failed,won:s.won,feedback:s.feedback?.sequence};
 if(state!==s){state=s;previous=current;lastStep=[s.time,s.time,s.time];lastFuse=lastMachine=lastAmbient=s.time;return [];}
 const events=[],add=(name,x=s.heroes[s.active].x,id=s.active)=>events.push({name,x,id}),p=previous;
 if(s.campaign==='cycle'){machineEdges(s,g,p.g,add);energyEdges(g,p.g,add);}
 for(const h of heroes){const old=p.heroes[h.id];
  if(h.form!==old.form&&!(h.id===2&&(g.energy||p.g.energy)))add('form',h.x,h.id);
  else if(h.hook&&!old.hook||h.hanging&&!old.hanging)add('chain',h.x,h.id);
  if(h.thrust&&!old.thrust)add('pump',h.x,h.id);
  if(h.float&&!old.float||h.roll&&!old.roll)add('bash',h.x,h.id);
  if(h.support==='current'&&old.support!=='current'||h.underwater&&!old.underwater)add('sewerSplash',h.x,h.id);
  if(old.underwater&&!h.underwater)add('airPocket',h.x,h.id);
  if(h.underwater&&old.air>WATER_AIR/4&&h.air<=WATER_AIR/4)add('lowAir',h.x,h.id);
  if(h.climbing&&h.climbMoving&&Math.abs(h.y-old.y)>.01&&s.time-lastStep[h.id]>.2){
   add('ladder',h.x,h.id);lastStep[h.id]=s.time;
  }
  if(h.hp<old.hp)add(h.hp<=0?'death':'hurt',h.x,h.id);if(h.hp>old.hp)add('heal',h.x,h.id);
  if(old.ground&&!h.ground&&h.vy<-100)add('jump',h.x,h.id);if(!old.ground&&h.ground&&old.vy>130)add('land',h.x,h.id);
  if(!h.climbing&&!h.magnet&&h.ground&&Math.abs(h.vx)>35&&Math.abs(h.x-old.x)>.01&&s.time-lastStep[h.id]>(h.id===2?.32:.23)){add('step',h.x,h.id);lastStep[h.id]=s.time;}
  if(h.swing>0&&!(old.swing>0))add('sword',h.x,h.id);if(h.bash>0&&!(old.bash>0))add('bash',h.x,h.id);
  if(h.form===old.form&&h.shieldUp!==old.shieldUp)add(h.shieldUp?'shieldRaise':'shieldLower',h.x,h.id);
  const incoming=h.inventory.find((item,i)=>item&&item!==old.inventory[i]);
  if(incoming){
   const handoff=p.heroes.some(other=>other.id!==h.id&&other.inventory.some((v,i)=>v===incoming&&heroes[other.id].inventory[i]!==v));
   add(handoff?'handoff':'pickup',h.x,h.id);events.at(-1).item=incoming;
  }else if(s.campaign==='cycle'&&old.inventory.some((item,i)=>item&&!h.inventory[i])&&h.hp===old.hp){
   if(!heroes.some(other=>other.id!==h.id&&other.inventory.some((v,i)=>v&&v!==p.heroes[other.id].inventory[i])))add('useItem',h.x,h.id);
  }
  if(h.form===old.form&&!(h.id===2&&g.energy)&&Math.abs(h.x-old.x)>180)add('portal',h.x,h.id);
 }
 for(const shot of current.shots){const old=p.shots.find(x=>x.ref===shot.ref);if(!old&&shot.kind==='bolt'&&s.level.mechanic==='lode')continue;if(!old)add(shot.kind==='arrow'?'bow':shot.kind==='fire'?'forge':shot.kind==='ghost'?'ambient':shot.kind==='bolt'?'shoot':'lever',shot.ref.x,1);else if(old.kind!==shot.kind)add('reflect',shot.ref.x,2);}
 for(const old of p.shots){if(s.level.mechanic==='lode')continue;if(!current.shots.some(x=>x.ref===old.ref)&&old.ref.dead){const o=heroes[2];if(old.kind!=='arrow'&&Math.abs(old.ref.x-o.x)<65&&Math.abs(old.ref.y-o.y)<65&&!heroes.some(h=>h.hp<p.heroes[h.id].hp))add('shieldHit',o.x,2);else if(old.ref.x>0&&old.ref.x<(s.level.worldWidth??1440)&&old.ref.y<(s.level.deathY??650)){add('impact',old.ref.x);if(old.kind==='arrow')Object.assign(events.at(-1),{arrow:true,y:old.ref.y});}}}
 if(current.impact!==p.impact&&current.impact!==undefined)add('impact',s.impact.x);
 if(current.bombs>p.bombs)add('bombPlace');if(current.blast!==p.blast&&current.blast!==undefined)add('explosion',s.blast.x);
 if(s.bombs.length&&s.time-lastFuse>Math.max(.09,Math.min(...s.bombs.map(b=>b.fuse))*.22)){add('fuse',s.bombs[0].x);lastFuse=s.time;}
 if(!p.fuse&&s.fuse)add('pickup',675);if(!p.power&&s.power)add('unlock',s.level.exit?.x||1356);if(p.crate&&!s.crate)add('impact',455);if(p.turret&&!s.turret&&s.round===0)add('explosion',1204);
 // The final portal has already sounded on the crossing home.
 if(!p.won&&s.won&&s.level.mechanic!=='chair')add(({fall:'sewerWood',water:'sewerWater',door:'ambient',transfer:'lens',portal:'portal',stair:'hallDoor',rail:'chain',lift:'chain',bridge:'hallWood',cradle:'chain',salvage:'hallDoor'})[departureMethod(s).kind],s.level.exit?.x||1356);if(!p.failed&&s.failed&&!events.some(e=>e.name==='death'))add('death');
 const changes={valveClosed:'lever',drainStarted:'pour',chainCut:'chain',halfLanded:'impact',halfPushed:'chain',joined:'unlock',launchAt:'plunger',dockAt:'impact',exitLatched:'bell',pinBroken:'impact',returnAt:'lift',guideClink:'impact',catchEvent:'impact',steerHit:'impact',pushStarted:'chain',highReached:'bell',tileEvent:'chain',bumperAt:'reflect',catchBroken:'impact',upperSet:'lever',lowerSet:'lever',released:'chain',damperReleased:'lever',selector:'lever',plungerAt:'plunger',charged:'unlock',liftOn:'lever',hatch:'unlock',bell:'bell',mirror:'unlock',seal:'chain',brake:'impact',parked:'unlock',signal:'lever',ore:'chain',heat:'forge',air:'pump',ovenMode:'lever',oven:'oven',baked:'bell',lamp:'lens',lens:'lens',angle:'lever',sunset:'bell',ocean:'bell',motor:'chain',gate:'explosion',safe:'unlock',lane:'lever',screen:'chain',chime:'bell',aligned:'unlock',reed:'chain',resonance:'bell',bass:'chain',draftMask:'lift',dispatch:'lever',delivery:'unlock',gallery:'lens',archive:'pickup',restraint:'chain',interlock:'lever',transferMask:'portal',cord:'chain',cable:'chain',staff:'unlock'};
 for(const [key,name] of Object.entries(changes)){
  if(key==='gate'&&typeof g.gate==='number')continue;
  if(s.level.mechanic==='echo'&&(key==='heat'||key==='charged'))continue;
  if(s.level.mechanic==='orchard'&&(key==='bell'||key==='angle'))continue;
  if(g[key]!==p.g[key]&&g[key]!==undefined&&(key!=='air'||g[key]>p.g[key]))add(name,{valveClosed:940,drainStarted:1900,ore:940,heat:1000,air:520,ovenMode:1000,baked:1000,lane:480}[key]);
 }
 if(current.feedback!==p.feedback&&/no nearby|bag full|already at full|item kept|wrong|move the vikings/i.test(s.feedback?.message||''))add('wrong');
 if(g.ingredients.length>p.g.ingredients.length)add('mix',620);if(g.lastBankHit?.time!==p.g.lastBankHit?.time&&g.lastBankHit)add(g.lastBankHit.correct?'bell':'wrong',890);
 if(g.oreCutAt!==undefined&&s.time-g.oreCutAt>=1.1&&(p.g.oreCutAt===undefined||p.time-g.oreCutAt<1.1))add('pour',1000);
 mechanismSounds(current.mechanisms,p.mechanisms,add,s.time-lastMachine>.22);
 if(s.time-lastMachine>.22){
  if(s.campaign==='cycle')workingSounds(s,g,p.g,events);
  if(s.level.mechanic==='water'){
   if(g.wound!==p.g.wound)add('motor',1660,1);
  }
  if(s.level.mechanic==='orchard'&&Math.abs(g.angle-p.g.angle)>.0001)add('lift',376);
  if(s.campaign==='cycle'&&s.level.mechanic!=='clockwork'&&Math.abs(g.carrier?.v)>0)add('lift',g.carrier.x);
  if(g.liftOn&&Math.abs(g.liftY-p.g.liftY)>.01)add('lift',590);
  if(!['momentum','clockwork'].includes(s.level.mechanic)&&Math.abs(g.cartX-p.g.cartX)>.01)add('cart',g.cartX);
  lastMachine=s.time;
 }
 if(s.time-lastAmbient>2.4&&!(s.level.mechanic==='chair'&&g.phase==='dawn')){add('ambient',s.round===5?1250:s.round===7?870:720);events.at(-1).bed=true;lastAmbient=s.time;}
 if(s.combat?.time!==p.combat&&s.combat)add('impact',s.combat.x);current.combat=s.combat?.time;previous=current;return events.filter((e,i)=>events.findIndex(x=>x.name===e.name&&x.id===e.id)===i);
 };}
