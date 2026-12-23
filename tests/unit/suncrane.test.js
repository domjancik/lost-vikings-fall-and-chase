import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {sunRun} from '../routes/suncrane.js';
import {low,top,dock,stops} from '../../src/levels/suncrane/campaign.js';

const run=sunRun();
function hold(s,id,input,count){
 s.active=id;
 for(let i=0;i<count;i++)step(s,input,1/120);
}
function at(name,except=-1){
 const s=createState(18,'cycle');
 for(const {id,...input} of run.commands.slice(0,run.milestones.find(m=>m.name===name).frame))
  hold(s,id,id===except?{}:input,1);
 return s;
}
test('The Unfinished Kingdom clears with a miss, a reversal and an unassisted return',()=>{
 for(const hz of [30,60,120]){
  const {state:s}=hz===120?run:sunRun(hz);
  assert.ok(s.won&&s.power);
  assert.equal(s.machine.gate,1);
  assert.ok(s.heroes.every(h=>h.ground&&h.form<0&&h.x>=2800));
 }
 assert.equal(at('miss').machine.spirit,'falling');
 assert.equal(at('catch').machine.spirit,'bound');
 assert.equal(at('spark').machine.spirit,'caught');
});
for(const id of [0,1,2])test('Missing operator '+id+' breaks delivery before the group exit',()=>{
 const s=at('finish',id);
 assert.ok(!s.power&&!s.machine.gate);
 if(id===2)assert.equal(s.machine.x,1060);
 if(id===1)assert.equal(s.machine.spirit,'bound');
 if(id===0)assert.equal(s.machine.y,low);
});
test('A low basket stops at the buttress and rolls back if the shield lifts',()=>{
 const s=at('stop'),m=s.machine;
 assert.equal(m.x,stops[1].left-70);
 hold(s,2,{jump:true},1);hold(s,1,{},1500);
 assert.equal(m.x,1060);
});
test('Leaving the drum lowers the bird, re-engaging lifts it and clearing the ledge keeps the load safe',()=>{
 const s=at('high'),m=s.machine;
 assert.equal(m.y,top);
 hold(s,0,{action:true},1);hold(s,1,{},540);
 assert.equal(m.y,low);
 hold(s,0,{right:true},22);
 hold(s,0,{down:true,right:true},400);
 assert.equal(m.y,top);
 hold(s,2,{right:true},150);
 hold(s,0,{action:true},1);hold(s,1,{},250);
 assert.equal(m.y,stops[1].top-116);
});
test('A high return cannot cut through the suspended wall',()=>{
 const s=at('high'),m=s.machine;
 hold(s,2,{jump:true},1);hold(s,1,{},650);
 assert.equal(m.x,stops[0].right+70);
 assert.equal(m.y,top);
});
test('The tread drives on both edges and the centre, in both directions, without snapping',()=>{
 for(const x of [725,826,927])for(const dir of [-1,1]){
  const s=at('high'),e=s.heroes[0];
  Object.assign(e,{x,roll:false,vx:dir*190});
  s.machine.y=600;
  hold(s,0,{down:true,left:dir<0,right:dir>0},8);
  assert.equal(e.x,x);assert.equal(s.machine.y,600-dir*14);
 }
});
test('An empty high trolley cannot restore the eagle',()=>{
 const s=at('high',1);
 hold(s,2,{right:true},800);
 assert.equal(s.machine.x,dock);
 assert.equal(s.machine.gate,0);
});

test('The subject stays in frame through a missed shot and both catch edges settle without snapping',()=>{
 for(const dx of [-62,-60,0,60,62]){
  const s=at('catch'),m=s.machine;
  m.x=1320+dx;s.heroes[2].x=m.x-144;
  hold(s,1,{action:true},1);
  for(let i=0;i<280;i++){
   hold(s,1,{},1);
   if(m.spirit==='caught')break;
   if(m.spirit==='falling'||m.spirit==='return')assert.equal(m.reveal.focus.y+122,m.birdY);
  }
  if(Math.abs(dx)>60){assert.notEqual(m.spirit,'caught');continue}
  assert.equal(m.x+m.offset,1320);
  let previous=m.offset;
  for(let i=0;i<120;i++){
   hold(s,1,{},1);
   assert.ok(Math.abs(m.offset-previous)<4);
   previous=m.offset;
  }
  assert.ok(Math.abs(previous)<1);
 }
});
