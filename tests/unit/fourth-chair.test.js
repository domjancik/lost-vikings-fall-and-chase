import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {sewerLights} from '../../src/levels/sewer/light.js';
import {createSoundEvents} from '../../src/audio/audio-events.js';

test('the Orb doubles back, misses once, then leaves the way lit',()=>{
 const s=createState(10,'cycle'),g=s.machine.globe;
 let peak=0,back=0,miss,lit;
 for(let i=0;i<800;i++){
  step(s,{},1/120);
  peak=Math.max(peak,g.x);back=Math.max(back,peak-g.x);
  if(g.spark)miss??=s.time;
  if(g.kindled)lit??=s.time;
 }
 assert.ok(back>36);assert.ok(lit>miss+.3);assert.equal(g.phase,'gone');
 const count=sewerLights(s).length;
 g.kindled=false;assert.equal(sewerLights(s).length,count-1);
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
