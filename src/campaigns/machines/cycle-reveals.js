import {waterGateBottom} from '../../levels/water/campaign.js?v=orbit116';
import {revealMechanism} from '../../core/mechanism.js';

// Watch changes of state, never the animation clock. A reversible control
// also shows its return stroke. List the most informative consequence first.
const at=(x,y,width=256,height=192)=>({x:x-width/2,y:y-height/2,width,height});
const rule=(kind,active,target,duration=2,both=false)=>({kind,active,target,duration,both});
const exit=(x,y)=>rule('exit',(_,s)=>s.power,at(x,y-64));
const rooms={
 overload:[
  rule('feed',m=>m.cut,at(3508,1618,232,188)),
  rule('return',m=>m.cleared,at(730,1000,224,202)),
  rule('aim',(m,s)=>!m.locked&&s.active===2&&s.heroes[2].field==='space',m=>at(1638,910+70*m.travel,254,204),30),
  rule('catch',m=>!!m.shot,m=>at(1638,910+70*m.travel,254,204),1.7),
  rule('well',m=>m.locked,at(1080,948,248,240)),
  rule('hoist',m=>m.upper.latch,at(724,650,248,240),2.6,true),
  rule('tie',m=>m.wind===210&&m.tie,at(210,460,184,160),20),
  rule('rail',m=>m.wind===390,at(1430,320,244,182)),
  rule('ladder',m=>m.landed,at(4540,350,220,248))
 ],
 alehall:[
  rule('target',m=>m.targetHit,at(164,720)),
  rule('hall-door',m=>m.door.open,at(1730,700))
 ],
 sewer:[
  rule('inlet',m=>m.valveOpened,at(1196,664,240,232)),
  rule('inspection',m=>m.hatch.open,at(2040,668,240,224),2,true),
  rule('outlet',m=>m.rope.cut,{...at(2368,660,264,240),track:true},2.4)
 ],
 water:[
  rule('bulkhead',m=>m.valveClosed,m=>at(774,waterGateBottom(m)-22,260,228)),
  rule('intake',m=>m.valveClosed,at(710,502)),
  rule('drain',m=>m.drainStarted,at(1900,920),2.4),
  exit(2300,540)
 ],
 momentum:[
  rule('return-hoist',m=>m.ball.mode==='return',m=>at(m.ball.x,m.ball.y,280,224)),
  rule('return-ladder',m=>m.highReached,at(1900,588)),
  rule('crew-lift',m=>m.safety,m=>at(m.carrier.x+90,m.carrier.y-20),4.6),
  exit(3260,508)
 ],
 clockwork:[
  rule('arch-catch',m=>m.catchWound,at(560,686,280,232)),
  rule('chain',m=>m.chainCut,at(1080,458,280,240)),
  rule('return-wheel',m=>m.wheel.mode==='recall',m=>at(m.wheel.x,m.wheel.y,280,232)),
  rule('retaining-pin',m=>m.exitLatched,at(2880,514,276,232)),
  exit(3090,530),
  rule('escape-ladder',m=>m.pinBroken,at(2900,1030))
 ],
 freight:[
  rule('feed-cart',m=>m.ventOpen,m=>at(m.cart.x+128,m.cart.y-36,288,176),3.2),
  rule('upper-draft',m=>m.cellInstalled,at(1660,564)),
  rule('west-ladder',m=>m.rescue[0],at(900,712)),
  rule('east-ladder',m=>m.rescue[1],at(1880,432)),
  rule('shutter',m=>m.shutter>0,at(2690,296)),
  exit(3120,360)
 ],
 warden:[
  rule('cradle',m=>m.disabled,m=>at(m.cargo.x+150,m.cargo.y-36,304,212)),
  rule('lift-call',m=>m.cargo.target>0,m=>at(m.cargo.x+150,m.cargo.y-36,304,212),2,true),
  exit(2800,500)
 ],
 orbit:[
  rule('restraints',m=>m.releaseAt!=null,m=>at(m.plates[0].x,m.plates[0].y,288,240)),
  rule('crane-brake',m=>m.ropeCut[4],at(2110,586)),
  rule('departure-lock',m=>m.hookDocked,at(3180,248)),
  rule('departure-door',m=>m.ropeCut[1],at(3340,238)),
  rule('departure-ladder',m=>m.ropeCut[1],at(2980,384)),
  exit(3440,300)
 ],
 lode:[
  rule('recovery-ladder',m=>m.recovery,at(1780,774)),
  rule('hinge-brake',m=>m.brakeCut,at(1996,674)),
  rule('bridge',m=>m.bridgeWanted,at(2100,722,296,232),2.6,true),
  rule('lift',m=>m.liftWanted,m=>at(2800,m.plates[2].y,280,192),2.6,true),
  exit(2480,316)
 ],
 cycle:[
  rule('carrier',m=>m.released,m=>at(m.carrier.x+80,m.carrier.y-24),3),
  rule('fan',m=>m.released,at(1360,866)),
  rule('damper',m=>m.damperReleased,at(1300,468)),
  rule('draft',m=>m.brakePose===1&&m.damper===1,at(1360,850)),
  // The selector queues a change. Only the carrier reaching the dock moves the branch.
  rule('selector',m=>m.carrier.high===260,at(850,542),2,true),
  exit(2600,260)
 ],
 orchard:[
  rule('waterwheel',m=>Math.abs(m.speed)>.55,at(626,414,288,240)),
  rule('orchard-gate',m=>m.wind>0,at(1440,706,288,232)),
  rule('orchard-release',m=>m.cut,at(1550,706,288,232))
 ],
 nursery:[
  rule('press',m=>m.press>0,at(494,450),1.5,true),
  rule('hook-ring',m=>m.loaded,at(1740,256)),
  rule('carriage',m=>m.haul!==null,m=>at(m.cartX,m.cartY-54)),
  rule('descent',m=>m.drop>0,m=>at(m.cartX,m.cartY-54),3.6),
  rule('nursery-door',m=>m.open>0,at(1000,1004))
 ],
 kingdom:[
  rule('sluice',(_,s)=>s.heroes[0].hauling,at(644,956,272,244),2.45,true),
  rule('spillway',m=>m.draining,at(1760,776)),
  rule('high-water',m=>m.gate===1,at(2070,328))
 ],
 gardens:[
  rule('garden-wheel',m=>m.stroke>0,at(1080,672,280,232),2,true),
  rule('garden-door',m=>m.flower,at(2238,1030,288,244),3),
  rule('garden-sluice',m=>m.catchTravel>0,at(3470,1040,260,244),2)
 ],
 cathedral:[
  rule('receiver',m=>m.severed,m=>at(1180,466+288*m.lower)),
  rule('forge',m=>m.heat>0,at(1260,716)),
  rule('cathedral-door',m=>m.gate>0,at(1552,686,256,240))
 ]
};
const echoes=[rooms.kingdom,rooms.gardens,rooms.cathedral];
const rulesFor=level=>level.mechanic==='echo'?echoes[level.echo]:rooms[level.mechanic];
const mask=(rules,s)=>rules.reduce((bits,r,i)=>r.active(s.machine,s)?bits|(1<<i):bits,0);

export function stepWithReveals(s,input,dt,step){
 const rules=rulesFor(s.level);
 // The Observatory emits its two events at contact in stepRoom.
 if(!rules)return step(s,input,dt);
 const before=mask(rules,s);
 step(s,input,dt);
 const after=mask(rules,s);
 if(before===after)return;
 const changes=rules.filter((r,i)=>((before^after)&(1<<i))&&(r.both||after&(1<<i)));
 if(!changes.length)return;
 const options=changes.map(({kind,target,duration})=>({
  kind,duration,focus:typeof target==='function'?target(s.machine):target
 }));
 const first=options[0];
 revealMechanism(s,first.kind,first.duration,first.focus);
 s.machine.reveal.options=options;
}

// Track moving machinery without storing callbacks in save/replay state.
export function followMechanism(s,kind,focus){
 const rules=rulesFor(s.level);
 const target=rules?.find(r=>r.kind===kind)?.target;
 return typeof target==='function'?target(s.machine):focus;
}
