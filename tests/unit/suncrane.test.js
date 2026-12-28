import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {sunRun} from '../routes/suncrane.js';
import {low,top,dock,stops,foot,lintel} from '../../src/levels/suncrane/campaign.js';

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
 hold(s,0,{jump:true},1);hold(s,1,{},540);
 assert.equal(m.y,low);
 hold(s,0,{right:true},420);
 assert.equal(m.y,top);
 hold(s,2,{right:true},150);
 hold(s,0,{jump:true},1);hold(s,1,{},250);
 assert.equal(m.y,stops[1].top-116);
});
test('A high return cannot cut through the suspended wall',()=>{
 const s=at('high'),m=s.machine;
 hold(s,2,{jump:true},1);hold(s,1,{},650);
 assert.equal(m.x,stops[0].right+70);
 assert.equal(m.y,top);
});
test('Erik runs in place without transforming, and the tread holds on a swap',()=>{
 const s=at('drum'),e=s.heroes[0],before=e.walk;
 hold(s,0,{right:true},80);
 assert.equal(e.x,826);assert.equal(e.form,-1);assert.ok(e.walk>before);
 const y=s.machine.y;assert.ok(y<low);
 hold(s,1,{},90);assert.equal(s.machine.y,y);
 hold(s,0,{left:true},40);assert.ok(s.machine.y>y);
 hold(s,0,{jump:true},1);assert.equal(s.machine.runner,false);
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

test('The organ forces a lift and the loading beam holds the basket at catch height',()=>{
 const m=at('organ').machine;
 assert.equal(m.x,foot.left-70);
 assert.equal(m.y,low);
 const s=at('clearance');
 assert.equal(s.machine.y,lintel.bottom+116);
 hold(s,2,{right:true},180);
 assert.ok(s.machine.x>foot.right);
});
test('One wingbeat starts a single response followed by a distinct workshop reply',()=>{
 for(const hz of [30,60,120]){
  const s=createState(18,'cycle'),events=[];
  for(const {id,...input} of sunRun(hz).commands){
   s.active=id;step(s,input,1/hz);
   const sound=s.machine.sound;
   if(sound?.at===s.time&&s.machine.noteAt!=null)events.push(sound);
  }
  assert.deepEqual(events.map(e=>e.name),['birdVoice','pipeNear','pipeMiddle','gate','pipeFar','pipeAnswer']);
  assert.ok(events.at(-1).at-events.at(-2).at>2);
 }
});
