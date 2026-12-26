import test from 'node:test';
import assert from 'node:assert/strict';
import {runOverload} from '../routes/overload.js';
import {createState,step} from '../../src/core/engine.js';
import {setup} from '../../src/levels/overload/campaign.js';

for(const hz of [60,120,240])test('Overload reset, second aim, dock and full reunion at '+hz,()=>{
 const {s}=runOverload(hz,true);
 assert.ok(s.won&&!s.failed&&s.machine.locked&&s.machine.misses>=2);
});
test('Omitting any role prevents the same inputs from delivering the carriage',()=>{
 const {commands}=runOverload();
 for(let skip=0;skip<3;skip++){
  const s=createState(4,'cycle');setup(s);
  for(const {id,...input} of commands){
   s.active=id;step(s,id===skip?{}:input,1/120);
  }
  assert.equal(s.machine.locked,false);
 }
});
