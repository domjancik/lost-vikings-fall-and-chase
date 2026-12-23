import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from '../../src/core/engine.js';
import {revealMechanism} from '../../src/core/mechanism.js';
import {remoteView,insetPosition} from '../../src/render/mechanism-inset.js';
import {stepWithReveals,followMechanism} from '../../src/campaigns/machines/cycle-reveals.js';
import {runCycleRoute} from '../routes/cycle-route.js';
import {runWaterRoute} from '../routes/water-route.js';
import {runClockworkRoute} from '../routes/clockwork-route.js';
import {runMomentumRoute} from '../routes/momentum-route.js';
import {runWardenRoute} from '../routes/warden-route.js';

const view={width:702,height:394};
const cam={x:0,y:0};
const trigger=(s,fn)=>stepWithReveals(s,{},1/120,fn);

test('Seeing the target at activation or panning to it retires the inset',()=>{
 const s=createState(10,'cycle'),near={x:1700,y:450};
 const winch=()=>trigger(s,()=>s.machine.hatch.open=!s.machine.hatch.open);
 winch();
 assert.equal(remoteView(s,near,view),undefined);
 assert.equal(remoteView(s,cam,view),undefined);
 winch();
 const initial=s.machine.reveal;
 assert.equal(remoteView(s,cam,view).kind,'inspection');
 trigger(s,()=>s.machine.hatch.pose=.4);
 assert.equal(s.machine.reveal,initial);
 assert.equal(remoteView(s,near,view),undefined);
 assert.equal(remoteView(s,cam,view),undefined);
});

test('A visible result yields to a remote result of the same action',()=>{
 const s=createState(5,'cycle');
 trigger(s,()=>{s.machine.disabled=true;s.power=true});
 assert.equal(remoteView(s,{x:1590,y:620},view,followMechanism).kind,'exit');
 s.time+=3;
 assert.equal(remoteView(s,cam,view),undefined);
});

test('Moving lift is followed and rounded on the native grid',()=>{
 const s=createState(5,'cycle');
 trigger(s,()=>s.machine.cargo.target=710);
 const start=remoteView(s,cam,view,followMechanism);
 s.machine.cargo.y-=101.4;
 const moved=remoteView(s,cam,view,followMechanism);
 assert.equal(start.focus.y-moved.focus.y,102);
 assert.equal(moved.focus.y%2,0);
});
test('A clamped camera leaves the selected Viking and touch picker uncovered',()=>{
 const s=createState(4,'cycle');
 revealMechanism(s,'bulkhead',2,{x:650,y:626,width:248,height:244});
 const event=remoteView(s,cam,view);
 const {left}=insetPosition(event,cam,{...view,mobile:true,uiScale:1});
 assert.ok(left>event.originX+36);
 assert.ok(left+event.focus.width<=view.width-130);
});
test('Changing the rail request leaves the view alone until the switch moves',()=>{
 const s=createState(0,'cycle');
 trigger(s,()=>s.machine.selector=true);
 assert.equal(s.machine.reveal,undefined);
 trigger(s,()=>s.machine.carrier.high=260);
 assert.equal(s.machine.reveal.kind,'selector');
});
for(const [route,expected] of [
 [runCycleRoute,['carrier','damper','draft','selector','exit']],
 [runWaterRoute,['bulkhead','drain','exit']],
 [runClockworkRoute,['arch-catch','chain','retaining-pin','escape-ladder']],
 [runMomentumRoute,['return-ladder','crew-lift','exit']],
 [runWardenRoute,['cradle','exit']]
])test(route.name+' emits remote consequences during ordinary play',()=>{
 const seen=new Set();
 route(120,s=>{
  for(const o of s.machine.reveal?.options||[]){
   seen.add(o.kind);
   const f=followMechanism(s,o.kind,o.focus);
   assert.ok(Number.isFinite(f.x+f.y));
  }
 });
 for(const name of expected)assert.ok(seen.has(name),name+' missing from '+[...seen]);
});

test('A direct reveal first painted at contact continues to fade in on subsequent frames',()=>{
 const s=createState(17,'cycle');
 revealMechanism(s,'gate',2.2,{x:2470,y:1312,width:286,height:244});
 assert.equal(remoteView(s,cam,view).age,0);
 s.time+=.8;
 assert.equal(remoteView(s,cam,view).age,.8);
});

test('The bulkhead view follows the retracting edge instead of showing empty water',()=>{
 const s=createState(4,'cycle');
 trigger(s,()=>s.machine.valveClosed=true);
 const initial=remoteView(s,cam,view,followMechanism);
 s.machine.valvePose=.75;
 const raised=remoteView(s,cam,view,followMechanism);
 assert.equal(initial.focus.y-raised.focus.y,300);
});

test('an aiming inset keeps the firing lane clear while the camera catches up',()=>{
 const event={originX:940,focus:{x:1404,width:192,height:200},keepRightClear:true};
 for(const x of [1200,620])assert.equal(insetPosition(event,{x,y:0},{width:640,height:360}).left,x+14);
});
