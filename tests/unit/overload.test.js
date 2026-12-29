import test from 'node:test';
import assert from 'node:assert/strict';
import {runOverload} from '../routes/overload.js';
import {createState,step} from '../../src/core/engine.js';
import {setup} from '../../src/levels/overload/campaign.js';
import {createSoundEvents} from '../../src/audio/audio-events.js';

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
import {guestNames,fields,fieldAt} from '../../src/levels/overload/campaign.js';
function room(){
 const s=createState(4,'cycle');
 setup(s);
 return s;
}
test('Each volume transforms the entire crew, with no exemptions on a ladder or in transit',()=>{
 for(const [kind,x,y,w,h] of fields(room().machine)){
  const s=room();
  for(const v of s.heroes)Object.assign(v,{x:x+w/2,y:y+h/2-22,ground:false});
  step(s,{},1/120);
  for(const v of s.heroes){
   assert.equal(v.field,kind);
   assert.equal(v.form,v.id);
   assert.equal(guestNames(v)[v.id],(kind==='space'?['SHIP','ROCK','SAUCER']:['PRINCE','DIZZY','LEMMING'])[v.id]);
   v.x=30;v.y=1056;
  }
  step(s,{},1/120);
  assert.ok(s.heroes.every(h=>h.form===-1&&!h.field));
 }
});
test('A moving boundary transforms stationary crew and the normal floor remains below it',()=>{
 const s=room();
 for(const h of s.heroes){h.x=988;h.y=700}
 step(s,{},1/120);
 assert.ok(s.heroes.every(h=>h.field==='space'));
 s.machine.lens=1384;
 step(s,{},1/120);
 assert.ok(s.heroes.every(h=>!h.field));
 assert.equal(fieldAt(s.machine,1200,1078),null);
});
test('A normal jump cannot reach the foot brake and standing on the tread cannot fire it',()=>{
 const s=room();
 s.heroes[0].x=155;step(s,{jump:true},1/120);
 for(let n=0;n<160;n++)step(s,{},1/120);
 assert.equal(s.machine.brake,0);
 s.machine.cut=true;s.machine.demo=1;s.heroes[1].x=730;
 for(let n=0;n<200;n++)step(s,{},1/120);
 assert.ok(!s.machine.shot&&!s.machine.misses);
});
test('Each mechanism matters even if the other two stages are already working',()=>{
 const {commands}=runOverload();
 for(const missing of ['bow','thrust','hoist','lens','impact']){
  const s=room();
  for(const {id,...input} of commands){
   s.active=id;
   const m=s.machine;
   if(missing==='bow'&&m.wind===210&&id===1)input.action=false;
   if(missing==='thrust')input.altHeld=false;
   if(missing==='hoist'&&m.locked&&id===0)input.jump=false;
   if(missing==='lens'&&id===2&&s.heroes[2].field==='space')input.right=false;
   if(missing==='impact'&&id===1&&!m.locked)input.sword=false;
   step(s,input,1/120);
  }
  assert.ok(!s.power,missing);
 }
});
test('An early flight from the maintenance strip falls short of the unextended projection',()=>{
 for(const hz of [60,120,240]){
  const s=room(),h=s.heroes[0];
  for(let i=0;i<hz*6&&h.x<1026;i++)step(s,{right:true},1/hz);
  for(let i=0;i<hz&&h.field!=='space';i++)step(s,{up:true},1/hz);
  assert.equal(h.field,'space');
  for(let i=0;i<hz*4;i++){
   step(s,{altHeld:i<hz*.55},1/hz);
   assert.ok(h.y+22>860);
  }
  assert.equal(s.machine.brake,0);
 }
});
test('A missed ride deploys the ladder without a hidden use prompt and can be recalled',()=>{
 const s=room(),m=s.machine;
 m.cut=m.locked=true;m.travel=2;
 for(let i=0;i<180;i++)step(s,{},1/120);
 assert.equal(m.rope,1);
 assert.ok(s.level.ladders.some(l=>l.top===800&&l.bottom===1100));
 m.upper.latch=true;
 for(let i=0;i<300;i++)step(s,{},1/120);
 assert.equal(m.wind,210);
 m.upper.latch=false;
 for(let i=0;i<300;i++)step(s,{},1/120);
 assert.equal(m.wind,0);
});
test('Shooting directly from the stalled platform misses the upper tie',()=>{
 const s=room(),m=s.machine;
 Object.assign(m,{cut:true,locked:true,rope:1,travel:2,wind:210});m.upper.latch=true;
 Object.assign(s.heroes[1],{x:604,y:546,face:-1});
 s.active=1;step(s,{action:true},1/120);
 assert.equal(s.shots[0].kind,'arrow');
 for(let i=0;i<100;i++)step(s,{},1/120);
 assert.ok(m.tie);
});

import {retryFoundry} from '../../src/levels/overload/campaign.js';
import {jets} from '../../src/levels/overload/foundry.js';

test('Steam signals the safe interval, scalds on contact and vents after the cut',()=>{
 const s=room(),h=s.heroes[0];
 s.time=3.6;
 assert.ok(jets(s)[0].warning&&!jets(s)[0].h);
 Object.assign(h,{x:2340,y:884});
 s.time=4.5;
 step(s,{},1/120);
 assert.equal(h.hp,2);
 s.machine.cleared=true;
 assert.ok(jets(s).slice(0,3).every(j=>!j.h&&!j.warning));
});

test('A high shield leaves the crew exposed on the tram. A forward shield keeps everyone alive',()=>{
 for(const raised of [true,false]){
  const s=room();retryFoundry(s,2);
  s.heroes[2].shieldUp=raised;
  step(s,{interact:true},1/120);
  for(let n=0;n<1200&&!s.failed;n++)step(s,{},1/120);
  assert.equal(!!s.failed,raised);
  if(!raised){
   assert.ok(s.machine.blocks>=3&&s.machine.station===2&&s.machine.speed<0);
   assert.ok(s.heroes.every(h=>h.hp===3));
  }
 }
});

function tram(){
 const s=createState(21,'cycle');retryFoundry(s,2);
 const m=s.machine,hear=createSoundEvents();
 hear(s);
 function tick(id,keys={},frames=1){
  s.active=id;
  for(let i=0;i<frames;i++){
   const before=m.sound;
   step(s,keys,1/120);
   const events=hear(s);
   if(m.sound){
    const count=events.filter(e=>e.name===m.sound.name&&e.x===m.sound.x).length;
    assert.equal(count,before===m.sound?0:1,m.sound.name);
   }
  }
  assert.equal(s.failed,false);
 }
 function until(check,id=1){
  for(let i=0;i<2400&&!check();i++)tick(id);
  assert.ok(check(),JSON.stringify([m.car,m.speed,m.winch]));
 }
 function fire(){
  tick(1,{left:true},4);tick(1,{action:true});
  until(()=>m.winch?.phase==='loose');
  assert.equal(m.sound.name,'hallRope');
 }
 tick(0,{interact:true});
 return {s,m,tick,until,fire};
}

test('the makers rethread a missed cut, rewind with riders and allow a fresh crossing',()=>{
 const {s,m,tick,until,fire}=tram();
 until(()=>m.winch?.phase==='printing');
 tick(1,{left:true},4);tick(1,{action:true});tick(1,{},60);
 assert.equal(m.winch.phase,'printing','an early shot cannot strike an unformed tie');
 until(()=>m.speed<0);
 assert.equal(m.sound.name,'chain');
 tick(1,{right:true},4);tick(1,{action:true});tick(1,{},70);
 assert.equal(m.winch.phase,'pull','a forward shot passes the wrong way');
 fire();
 tick(0,{},60);assert.equal(m.speed,0);
 tick(0,{jump:true});tick(0,{},130);
 assert.ok(!m.ejected&&m.winch.phase==='loose','landing beside the tread misses');
 until(()=>m.winch?.phase==='pull'&&m.speed<0);
 until(()=>m.car===1296);
 assert.ok(!m.winch&&!m.ejected&&m.station===2);
 assert.ok(s.heroes.every(h=>h.support==='train'&&h.hp===3));
 tick(0,{interact:true});
 until(()=>m.speed<0);
 fire();
 tick(0,{right:true},34);tick(0,{},24);
 assert.ok(!m.ejected,'walking onto the spring has no effect');
 tick(0,{jump:true});
 until(()=>m.station===3);
 assert.equal(m.sound.name,'impact');
 assert.ok(m.ejected&&s.heroes.every(h=>h.hp===3));
 tick(0,{interact:true});
 until(()=>m.car===1296);
 assert.ok(!m.winch&&m.ejected,'the cleared drive stays clear on a return trip');
});

test('the tether holds the plate through a jump and an attached replacement can be cut again',()=>{
 const {s,m,tick,until,fire}=tram();
 until(()=>m.speed<0);
 tick(0,{right:true},34);tick(0,{},24);
 tick(0,{jump:true,left:true},1);tick(0,{left:true},44);tick(0,{},90);
 assert.ok(s.heroes[0].support==='train'&&Math.abs(s.heroes[0].x-m.car-148)<20);
 assert.equal(m.winch.phase,'pull');
 fire();until(()=>m.winch?.phase==='pull');
 fire();
 assert.ok(!m.ejected);
});

test('The last catch floor returns to the takeoff without unlocking the exit',()=>{
 const s=room();retryFoundry(s,3);
 const h=s.heroes[0];
 Object.assign(h,{x:4060,y:349,support:null,ground:false});
 for(let i=0;i<120;i++)step(s,{},1/120);
 assert.equal(h.y,536);
 while(h.x>3836&&s.time<4)step(s,{left:true},1/120);
 for(let i=0;i<280;i++)step(s,{up:true},1/120);
 assert.equal(h.y,330);
 assert.ok(!s.machine.landed&&!s.power);
});

test('Lower maintenance deck has a way back even before the grate deploys',()=>{
 const s=room(),h=s.heroes[1];s.active=1;
 Object.assign(h,{x:2140,y:1200,ground:false});
 for(let i=0;i<120;i++)step(s,{},1/120);
 assert.equal(h.y,1346);
 while(h.x>1994&&s.time<4)step(s,{left:true},1/120);
 for(let i=0;i<380;i++)step(s,{up:true},1/120);
 assert.equal(h.y,1056);
 assert.ok(!s.machine.cleared);
});

test('The steel slide intercepts a shot from behind until the brake lifts it',()=>{
 for(const brake of [0,1]){
  const s=createState(21,'cycle');
  s.machine.brake=brake;
  s.shots.push({kind:'arrow',x:552,y:849,prevX:560,prevY:849,vx:-600,vy:0,life:1});
  step(s,{},1/120);
  assert.equal(s.machine.cut,!!brake);
  assert.ok(!s.shots.some(p=>p.life>0));
 }
});
test('The guide ends on the current lip and follows each retarget',async()=>{
 const {trajectory,rim}=await import('../../src/levels/overload/campaign.js');
 for(const [travel,lens,hit] of [[0,1200,true],[1,1200,false],[1,1382,true]]){
  const m={...room().machine,lens,travel};
  const [x,y]=trajectory(m).at(-1);
  assert.equal(y,rim(m));
  assert.equal(Math.abs(x-1605)<=24,hit);
 }
});
