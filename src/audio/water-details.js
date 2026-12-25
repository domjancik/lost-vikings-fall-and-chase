import {WATER_AIR} from '../core/water.js';
import {waterJet} from '../levels/water/campaign.js';
import {WATER_DOCK_DECK} from '../levels/water/pontoon-geometry.js';
import {sewerAcoustics} from '../levels/sewer/audio.js';
import {sewerSprayGeometry} from '../levels/sewer/stream.js';

function regulator(s,b,add){
 const g=s.machine,[e,,o]=s.heroes,f=g.float,t=s.time;
 const jet=waterJet(s),center=jet.x+jet.w/2;
 // The water keeps striking the raised disc, even when almost none gets past it.
 if(b.ready&&jet.strength>.02&&t>=(b.flowAt??0)){
  add('intakeFlow',center,jet.strength*(.57-.22*jet.shelter),.93+.29*jet.shelter);
  b.flowAt=t+.12;
 }
 if(jet.strength>.02&&jet.shelter>.22&&b.shelter<=.22)
  add('sewerSplash',center,.49*jet.strength,1.37,2);
 if(b.valve<1&&g.valvePose===1)add('sewerDrip',center,.45,.76);

 // The shared immersion cue watches heads. Olaf normally stays above water.
 const afloat=o.support==='water',depth=o.y+44-g.waterY;
 if(afloat&&!b.afloat&&b.ready&&!o.underwater&&!b.under){
  add('sewerSplash',o.x,.74,.82,2);
  b.lapAt=t+.56;
 }
 if(afloat&&b.afloat){
  b.travel=o.x===b.x?0:b.travel+Math.abs(o.x-b.x);
  const settled=b.depth<16&&depth>=16;
  if((settled||b.travel>=83)&&t>=(b.lapAt??0)){
   add('wake',o.x,settled?.31:.21,settled?.84:1.24,2);
   b.travel=0;b.lapAt=t+.48;
  }
 }else b.travel=0;

 if(g.pushContact&&!b.push&&b.ready)add('hallWood',f.x-Math.sign(f.x-o.x)*f.w/2,.56,.78,2);
 if(b.deck<WATER_DOCK_DECK&&f.y===WATER_DOCK_DECK)add('gateStop',f.x,.56,.89);
 if(g.operator!==b.operator&&b.ready)add(g.operator==null?'hookRelease':'orbitLatch',1660,.41,.91);
 if(b.wound<1&&g.wound===1)add('unlock',1660,.54,.83);
 if(g.surfaceVelocity>0&&t>=(b.drainAt??0)){
  add('sewerWater',1900,.45*g.drainPose,.85);
  b.drainAt=t+1.86;
 }
 // Two arm pulls per eight-frame swim cycle. No stroke while drifting.
 const stroke=Math.floor((e.swimDistance||0)/(28*4));
 if(e.swimming&&stroke>b.stroke&&!e.underwater)add('wake',e.x,.26,1.33,0);
 if(e.breach>0&&!b.breach&&b.ready&&!b.swimUnder)add('sewerSplash',e.x,.43,1.29,0);
 for(const h of s.heroes){
  // Leave a gap before the shared low-air warning.
  if(!h.underwater||h.air<WATER_AIR/4+1.6)continue;
  const breath=Math.floor((WATER_AIR-h.air)/2.8);
  if(b.air&&breath>Math.floor((WATER_AIR-b.air[h.id])/2.8))
   add('bubbles',h.x,.31,1.06-.09*h.id,h.id);
 }
 Object.assign(b,{ready:true,afloat,depth,x:o.x,under:o.underwater,stroke,breach:e.breach,swimUnder:e.underwater,
  shelter:jet.shelter,valve:g.valvePose,push:g.pushContact,deck:f.y,operator:g.operator,wound:g.wound,air:s.heroes.map(h=>h.air)});
}

function sewer(s,b,add){
 const g=s.machine,o=s.heroes[2],h=g.hatch;
 function local(name,x,y,gain,pitch,id){
  const mix=sewerAcoustics(s,x,y);
  if(mix.volume>.015)add(name,x,gain*mix.volume,pitch*mix.pitch,id);
 }
 if(o.sprayBlock&&s.time>=(b.sprayAt??0)){
  const jet=sewerSprayGeometry(s),point=jet.reflected[0];
  if(point){
   local(b.block?'wake':'sewerSplash',point.x,point.y,.36*jet.pose,1.24,2);
   b.sprayAt=s.time+.86;
  }
 }
 if(h.blocked&&!b.blocked&&b.pose>0)local('hookMiss',2020,700,.51,.7,'blocked');
 if(h.pose!==b.pose&&b.pose!=null&&(h.pose===1||h.pose===0))local('gateStop',2020,700,.48,.9,'hatch');
 for(const hero of s.heroes){
  const depth=hero.escapePose?.depth;
  if(depth>0&&b.depth?.[hero.id]===0)local('bubbles',hero.x,hero.y,.46,.87,hero.id);
 }
 Object.assign(b,{block:o.sprayBlock,blocked:h.blocked,pose:h.pose,depth:s.heroes.map(h=>h.escapePose?.depth)});
}

function kingdom(s,b,add){
 const g=s.machine;
 if(b.ferry!=null){
  b.travel=g.ferry===b.ferry?0:b.travel+Math.abs(g.ferry-b.ferry);
  if(b.travel>=144&&s.time>=(b.lapAt??0)){
   add('wake',g.ferry,.34,g.engaged?1.27:.92);
   b.travel=0;b.lapAt=s.time+.54;
  }
  if(g.ferry===b.ferry&&b.moving&&b.engaged)add('hallCreak',g.ferry,.29,1.26);
  if(g.surface!==b.surface&&s.time>=(b.sluiceAt??0)){
   add('sewerWater',g.drain===1?1790:610,.52,g.surface<b.surface?.95:.79);
   b.sluiceAt=s.time+1.74;
  }
  for(const h of s.heroes)if(b.current[h.id]&&h.support!=='current'&&h.ground)add('wake',h.x,.45,.91,h.id);
 }else b.travel=0;
 Object.assign(b,{moving:b.ferry!=null&&g.ferry!==b.ferry,ferry:g.ferry,engaged:g.engaged,surface:g.surface,current:s.heroes.map(h=>h.support==='current')});
}

export function waterDetails(s,old,add){
 const room=s.level.mechanic;
 if(room==='water')regulator(s,old,add);
 else if(room==='sewer')sewer(s,old,add);
 else if(room==='echo'&&s.level.echo===0)kingdom(s,old,add);
}
