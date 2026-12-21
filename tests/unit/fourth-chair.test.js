import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {sewerLights} from '../../src/levels/sewer/light.js';
import {createSoundEvents} from '../../src/audio/audio-events.js';

test('the Orb fabricates three usable supplies in sequence with no phantom light',()=>{
 const s=createState(10,'cycle'),g=s.machine.globe;
 const expected=['inspectionLamp','lampOil','bullseyeLens'];
 const portable=()=>sewerLights(s).filter(l=>l.portable).length;
 assert.deepEqual(s.items,[]);assert.equal(portable(),0);
 let count=0;
 for(let i=0;i<1200;i++){
  step(s,{},1/120);
  if(g.phase==='make')assert.equal(g.made,s.items.length);
  if(count!==s.items.length){
   assert.equal(s.items.length,++count);
   assert.deepEqual(s.items.map(a=>a.type),expected.slice(0,count));
   assert.equal(portable(),1);
  }
 }
 assert.equal(g.phase,'gone');assert.equal(count,3);
 assert.deepEqual(s.items.map(a=>[a.x,a.y]),[[390,716],[445,716],[500,716]]);
 assert.ok(!sewerLights(s).some(l=>l.id==='creation'));
});
test('door, Warden and mill play one visitor cue per first arrival',()=>{
 for(const [id,key] of [[11,'door'],[5,'visitorAt'],[13,'rang']]){
  const s=createState(id,'cycle'),sounds=createSoundEvents();sounds(s);
  if(id===11)s.machine.door.pose=1;else s.machine[key]=1;
  const count=()=>sounds(s).filter(e=>e.name==='visitor').length;
  assert.equal(count(),1);assert.equal(count(),0);
 }
});
test('the workshop pauses on either routing change without freezing the carrier clock',()=>{
 const s=createState(0,'cycle'),m=s.machine;
 step(s,{},1/120);assert.equal(m.pauseAt,undefined);
 for(const state of [true,false]){
  m.selector=state;step(s,{},1/120);
  const trigger=m.pauseAt;assert.equal(trigger,s.time);
  for(let i=0;i<30;i++)step(s,{},1/120);
  assert.equal(m.pauseAt,trigger);assert.ok(s.time>trigger);
 }
});
