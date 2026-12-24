import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {createSoundEvents} from '../../src/audio/audio-events.js';
import {createAlehallSounds} from '../../src/levels/pub/audio.js';
import {alehallObjects} from '../../src/levels/pub/campaign.js';
import {createFreightSounds} from '../../src/levels/freight/audio.js';
import {createOrbitSounds} from '../../src/levels/orbit/audio.js';

test('practice cup has a single release, shield contact and landing without projectile clicks',()=>{
 const s=createState(11,'cycle'),room=createAlehallSounds(),shared=createSoundEvents();
 s.active=2;
 Object.assign(s.heroes[2],{x:1390,face:1,shieldUp:false});
 s.machine.served=true;
 room(s);shared(s);
 alehallObjects(s).find(o=>o.id==='serve').run();
 const events=[];
 for(let i=0;i<360;i++){
  step(s,{},1/120);
  events.push(...room(s),...shared(s));
 }
 assert.equal(s.machine.defenseBlocks,1);
 // The independent factory in the back room also drops cups at x2324.
 const names=events.filter(e=>e.x<1800).map(e=>e.name).filter(n=>['cupThrow','shieldHit','cupLand','lever','impact'].includes(n));
 assert.deepEqual(names,['cupThrow','shieldHit','cupLand']);
});

test('freight warns once per inspector and starts one shutter motor before power',()=>{
 const s=createState(7,'cycle'),room=createFreightSounds(),shared=createSoundEvents();
 const g=s.machine;
 room(s);shared(s);
 g.inspectors[1].phase='aim';
 assert.deepEqual(room(s),[{name:'inspectorAim',id:1,x:g.inspectors[1].x}]);
 assert.deepEqual(room(s),[]);
 g.exhaustOpen=true;
 const changes=[];
 for(let i=0;i<360;i++){
  step(s,{},1/120);
  changes.push(...room(s),...shared(s));
 }
 assert.equal(g.shutter,1);
 assert.deepEqual(changes.filter(e=>['shutterOpen','unlock'].includes(e.name)).map(e=>e.name),['shutterOpen','unlock']);
 assert.deepEqual(room(createState(7,'cycle')),[]);
});

test('breaking the crane cover has one shared bash impact',()=>{
 const s=createState(8,'cycle'),room=createOrbitSounds(),shared=createSoundEvents();
 Object.assign(s.heroes[0],{x:1730,y:606,bash:.3,bashFace:1});
 room(s);shared(s);
 step(s,{},1/120);
 assert.equal(s.machine.panelOpen,true);
 assert.equal([...room(s),...shared(s)].filter(e=>e.name==='impact').length,1);
});

test('crane attempt, clamp, release and dock are mutually exclusive with plate sounds',()=>{
 const s=createState(8,'cycle'),g=s.machine,room=createOrbitSounds();
 const names=()=>room(s).map(e=>e.name);
 g.plates[1].phase='float';
 assert.deepEqual(names(),[]);
 g.hook.attempts++;
 assert.deepEqual(names(),['hookMiss']);
 for(const dock of [false,true]){
  g.hook.attempts++;
  g.hook.plateId=1;g.plates[1].phase='hooked';
  assert.deepEqual(names(),['shieldHit']);
  g.hook.plateId=null;g.hookDocked=dock;
  g.plates[1].phase=dock?'seating':'float';
  assert.deepEqual(names(),[dock?'land':'hookRelease']);
 }
 g.plates[1].phase='parked';
 assert.deepEqual(names(),[]);
});

test('orbit warns only on approach, rearms after clearance and marks a confirmed block',()=>{
 const s=createState(8,'cycle'),g=s.machine,d=g.debris[0],room=createOrbitSounds();
 const names=()=>room(s).map(e=>e.name);
 Object.assign(s.heroes[2],{x:1100,y:680});
 Object.assign(d,{phase:'active',x:1200,y:702,vx:120,vy:0});
 assert.deepEqual(names(),[]);
 assert.deepEqual(names(),[]);
 d.vx=-120;
 assert.deepEqual(names(),['debrisWarning']);
 d.x=1215;assert.deepEqual(names(),[]);
 d.x=1190;assert.deepEqual(names(),[]);
 g.blocks++;assert.deepEqual(names(),['shieldHit']);
 d.x=1270;assert.deepEqual(names(),[]);
 d.x=1200;assert.deepEqual(names(),['debrisWarning']);
 assert.deepEqual(room(createState(8,'cycle')),[]);
});
