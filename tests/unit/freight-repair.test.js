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
 }
});
test('a miss lets the maker reuse one dropped cell and another volley is recoverable',async()=>{
 const {default:routes}=await import('../../src/app/debug-routes.js');
 const cmd=routes[7].find(c=>c[1]===1&&c[3].action),original=cmd[3];
 let s;
 try{
  cmd[3]={...original,action:false};
  s=(await seekStage(7,21)).state;
 }finally{cmd[3]=original}
 assert.ok(!s.machine.tender.flee);
 const g=s.machine;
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
