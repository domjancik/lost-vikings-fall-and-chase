import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {connectionPlan} from '../../src/render/connection-layout.js';
test('all fixed clockwork connection paths are renderable and use existing native styles',()=>{
 const src=fs.readFileSync('src/levels/clockwork/render.js','utf8');let count=0;
 for(const m of src.matchAll(/drawConnection\(ctx,(\[\[\d[^;]+?\]\]),'([^']+)'\)/g)){const points=JSON.parse(m[1]);assert.doesNotThrow(()=>connectionPlan(points,m[2]));count++;}
 assert.ok(count>=4);
});
import {departureMethod,arrivalMethod,distortionBands} from '../../src/render/level-transition.js';
import {createState} from '../../src/core/engine.js';
test('each physical crossing has a matching approach without a portal warp',()=>{
 const route=[4,2,3,7,5,8,9].map(id=>createState(id,'cycle'));
 for(const [i,state] of route.slice(0,-1).entries()){
  const method=departureMethod(state);
  assert.equal(method.to,route[i+1].level.mechanic);
  assert.deepEqual(arrivalMethod(route[i+1]),method);
  assert.deepEqual(distortionBands(method.kind,'exit',.4,800,400,{x:500,y:100}),[]);
  assert.match(fs.readFileSync('src/levels/'+state.level.mechanic+'/render.js','utf8'),/headland\(ctx?,s\)|headland\(c,s\)/);
 }
 assert.equal(departureMethod(route.at(-1)).kind,'portal');
});
