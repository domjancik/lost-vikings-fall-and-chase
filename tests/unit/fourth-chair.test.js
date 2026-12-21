import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {sewerLights} from '../../src/levels/sewer/light.js';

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
