import {createSoundEvents} from '../../src/audio/audio-events.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {useItem,dropItem,transferItem} from '../../src/core/inventory.js';
import {nightRun} from '../routes/nightshift.js';

const run=nightRun();
function hold(s,id,input={},frames=1){
 s.active=id;
 for(let i=0;i<frames;i++)step(s,input,1/120);
}
function at(name,skip=-1){
 const s=createState(19,'cycle');
 for(const {id,...input} of run.commands.slice(0,run.milestones.find(m=>m.name===name).frame))
  hold(s,id,id===skip?{}:input);
 return s;
}
test('Night Shift clears at three simulation rates with an arc miss and a rejected shot',()=>{
 for(const hz of [30,60,120]){
  const {state:s}=hz===120?run:nightRun(hz);
  assert.ok(s.won&&s.power&&s.machine.restored);
  assert.ok(s.heroes.every(h=>h.form===-1&&h.x>=3140));
 }
});
for(const id of [0,1,2])test('Night Shift without operator '+id+' cannot rebuild a body',()=>{
 const s=at('finish',id);
 assert.ok(!s.power&&!s.machine.restored);
 if(id===0)assert.equal(s.machine.contact,0);
 if(id===1)assert.equal(s.machine.turn,0);
 if(id===2)assert.ok(!s.machine.broken);
});
test('Stamp remains an ordinary transferable, droppable item and wrong use is free',()=>{
 const s=at('press');
 hold(s,2,{interact:true});useItem(s);
 const o=s.heroes[2];
 assert.equal(o.inventory[0],'jobBomber');
 assert.ok(!s.machine.preview);
 s.heroes[1].x=o.x;
 assert.ok(transferItem(s,2,1));
 hold(s,1,{item:true});assert.equal(s.heroes[1].inventory[0],'jobBomber');
 assert.ok(dropItem(s));hold(s,2,{interact:true});
 assert.equal(o.inventory[0],'jobBomber');
});
test('Changing hero, leaving the seam or changing slot cancels the preview',()=>{
 for(const action of ['hero','position','slot']){
  const s=at('preview'),o=s.heroes[2];
  assert.ok(s.machine.preview);
  if(action==='slot')o.itemSlot=1;
  if(action==='position')o.x=600;
  hold(s,action==='hero'?1:2);
  assert.ok(!s.machine.preview&&!s.machine.fuse);
  assert.equal(o.inventory[0],'jobBomber');
 }
});
test('Confirm uses exactly one tile and five seconds of simulation',()=>{
 const s=at('preview');
 assert.ok(useItem(s));assert.equal(s.machine.fuse,5);
 assert.ok(!useItem(s));
 hold(s,0,{},599);assert.ok(!s.machine.broken);
 hold(s,0,{},2);assert.ok(s.machine.spark);
 assert.equal(s.heroes[2].form,3);
});
test('Both broken-line edges support return or retry with no additional tile',()=>{
 const s=at('roof');
 hold(s,2,{left:true},96);
 hold(s,2,{left:true,jump:true});hold(s,2,{left:true},24);hold(s,2,{},100);
 assert.equal(s.machine.spark.x,1570);
 hold(s,2,{left:true,jump:true});hold(s,2,{left:true},90);
 assert.equal(s.machine.spark.y,330);assert.ok(s.machine.spark.x<=1390);
});
test('An unpowered vane rebounds. Releasing a loaded spring resets the crossing locally',()=>{
 const loose=at('loose');assert.ok(!loose.machine.latched&&loose.machine.kick>0);
 const s=at('bridge');assert.equal(s.machine.turn,1);
 hold(s,0,{jump:true});hold(s,0,{},64);
 assert.ok(!s.machine.latched);assert.equal(s.machine.spark.x,1930);
 hold(s,0,{},130);hold(s,1,{action:true});hold(s,1,{},300);
 assert.equal(s.machine.turn,1);
 hold(s,2,{right:true},400);hold(s,2,{down:true},400);
 assert.ok(s.machine.restored);
});
test('The receiving branch stays live after the operator steps away, then locks the spark into its body',()=>{
 const s=at('bridge'),m=s.machine;
 hold(s,2,{right:true},240);
 assert.equal(m.spark.x,2780);
 hold(s,0,{right:true},210);
 assert.equal(m.turn,0);assert.equal(m.east,true);
 hold(s,2,{down:true},240);
 assert.ok(m.build>0&&m.build<1);
 hold(s,2,{up:true},20);
 assert.equal(m.spark.y,1204);
 hold(s,2,{up:true},120);
 assert.equal(s.heroes[2].y,1256);assert.equal(m.spark,null);
});

test('Night Shift has no idle crane chain sound',()=>{
 const s=createState(19,'cycle'),next=createSoundEvents();
 next(s);hold(s,0);
 assert.ok(!next(s).some(e=>e.name==='chain'));
});
