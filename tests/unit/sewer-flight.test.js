import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {sewerApproach,lampInput} from '../routes/sewer-flight.js';
import {sewerLightAt,sewerOccluders} from '../../src/levels/sewer/light.js';

for(const hz of [60,120]){
 for(const refocus of [true,false])test('beam flushes the roach up the outlet shutter, turning away invites a bite at '+hz+'Hz (refocus '+refocus+')',()=>{
  const s=createState(10,'cycle'),e=s.machine.lurkers[0],h=s.heroes[0];
  function tick(c){
   s.active=c.id;
   if(c.item)s.heroes[c.id].itemSlot=c.slot;
   step(s,c,1/hz);
  }
  for(const c of sewerApproach(hz))tick(c);
  assert.ok(s.machine.lamp.focused&&s.machine.hatch.pose===1);
  const phases=[];
  let shadow=false,up=0,down=0;
  for(let n=0;n<hz*10.5;n++){
   const {x,y}=e;
   tick(lampInput(s,n,hz,refocus));
   if(e.phase!==phases.at(-1))phases.push(e.phase);
   assert.ok(Math.hypot(e.x-x,e.y-y)<3,'no corner jump');
   if(e.phase==='retreat'){
    assert.ok(e.x>=x&&e.dir===1);
    shadow ||= sewerLightAt(s,e.x,e.y-25)<.07;
   }
   if(e.phase==='climb'&&e.rotation===-Math.PI/2){
    assert.equal(e.x,2300);
    if(e.y<y)up+=y-e.y;else down+=e.y-y;
   }
   if(n<10*hz)assert.equal(h.hp,3);
  }
  if(!refocus)assert.ok(shadow);
  assert.ok(up>95&&down>95);
  assert.deepEqual(phases.slice(0,9),['stalk','retreat','climb','cling','climb','stalk','warning','attack','recover']);
  assert.equal(h.hp,2);
  tick({id:0,right:true});for(let n=0;n<hz;n++)tick({id:0});
  assert.equal(e.phase,'retreat','turn the beam back on to escape a second bite');
 });
 test('a rising outlet gate drops the climber onto the moving landing at '+hz+'Hz',()=>{
  const s=createState(10,'cycle'),g=s.machine,e=g.lurkers[0];
  g.hatch.open=true;g.hatch.pose=1;g.lamp.hookId='inspection';g.lamp.focused=true;
  for(let n=0;n<3*hz;n++)step(s,{},1/hz);
  assert.equal(e.phase,'cling');
  g.rope.cut=true;
  let fell=false,rode=false;
  for(let n=0;n<3*hz;n++){
   const {x,y}=e;
   step(s,{},1/hz);
   assert.ok(Math.hypot(e.x-x,e.y-y)<500/hz);
   const lift=sewerOccluders(s).find(a=>a.kind==='landing');
   fell ||= e.phase==='fall'&&e.y>y;
   if(e.riding){rode=true;assert.equal(e.y,lift.y);}
  }
  assert.ok(fell&&rode);
 });
}
