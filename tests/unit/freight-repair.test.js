import test from 'node:test';
import assert from 'node:assert/strict';
import {seekStage} from '../../src/app/debug-stages.js';
import {step} from '../../src/core/engine.js';
import {hitRepairOrb} from '../../src/core/repair-orb.js';

function ticks(s,count,input={}){
 for(let n=0;n<count;n++)step(s,n?{}:input,1/120);
 assert.ok(!s.failed);
}
test('the gallery bow lane passes below the glass while the passenger lane connects',async()=>{
 for(const high of [false,true]){
  const {state:s}=await seekStage(7,11);
  assert.equal(s.heroes[1].support,2);
  if(!high){s.active=2;ticks(s,58,{action:true});}
  s.active=1;
  ticks(s,135,{right:true,action:true});
  assert.equal(!!s.machine.tender.flee,high);
  if(high){ticks(s,480);assert.equal(s.machine.inspectors[2].hp,0);assert.equal(s.machine.tender.work,0);}
 }
});
test('a miss lets the maker reuse one dropped cell and another volley is recoverable',async()=>{
 const {state:s}=await seekStage(7,11);
 const g=s.machine;
 assert.equal(g.tender.job,'gallery');
 assert.equal(g.inspectors[2].x,g.tender.x);
 assert.ok(g.tender.work>0&&g.tender.work<1);
 s.active=2;ticks(s,381,{action:true});
 assert.equal(g.inspectors[2].hp,1);
 assert.equal(g.tender.job,'carrier');
 s.active=1;ticks(s,90,{right:true,action:true});
 assert.equal(g.inspectors[2].hp,0);
 assert.equal(s.items.length,0);
 ticks(s,299);
 s.active=2;
 for(let i=0;i<260;i++)step(s,{right:true},1/120);
 s.active=1;
 for(let i=0;i<170;i++)step(s,{right:true},1/120);
 function volley(){
  for(let n=0;n<3;n++)ticks(s,46,{right:true,action:true});
  ticks(s,120);
  assert.equal(g.inspectors[0].hp,0);
  assert.equal(s.items.filter(i=>i.type==='pressureCell').length,1);
 }
 volley();
 ticks(s,200);assert.ok(g.tender.work>0&&g.tender.work<1);
 ticks(s,420);
 assert.equal(g.inspectors[0].hp,3);
 assert.equal(g.tender.repairs,1);assert.equal(s.items.length,0);
 volley();
});
test('fast arrows sweep round glass without hitting its empty corners',()=>{
 const orb={x:80,y:80};
 const shot={kind:'arrow',prevX:0,prevY:80,x:200,y:80};
 assert.ok(hitRepairOrb(shot,orb));
 assert.equal(hitRepairOrb({...shot,prevY:60,y:60,x:62},orb),null);
});
