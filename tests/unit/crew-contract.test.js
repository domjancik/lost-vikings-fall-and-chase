import {cycleLevels} from '../../src/campaigns/machines/cycle-campaign.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {airPockets,submerged} from '../../src/core/water.js';
import {prepareCrew,changeForm} from '../../src/core/crew.js';
import {activeReveal,revealMechanism} from '../../src/core/mechanism.js';
import {createState,step} from '../../src/core/engine.js';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
const dt=1/120;
function spawn(id,hero){
 const s=createState(id,'cycle');
 s.active=hero;
 const h=s.heroes[hero];
 for(let n=0;n<360&&!h.ground;n++)step(s,{},dt);
 return {s,h};
}

for(const id of campaignOrder('fall',cycleLevels.length)){
 test('Shared Viking controls in '+createState(id,'cycle').level.name,()=>{
  const {s,h}=spawn(id,1);
  step(s,{sword:true},dt);
  assert.equal(h.swing,.24);
  const shot=spawn(id,1);
  step(shot.s,{action:true},dt);
  const p=shot.s.shots.find(p=>p.kind==='arrow');
  assert.ok(p);
  assert.equal(p.vx,580*shot.h.face);
  assert.ok(Math.abs(p.x-p.prevX-p.vx*dt)<1e-8);
  for(let n=0;n<12;n++)step(shot.s,{action:true},dt);
  assert.ok(Math.abs(shot.h.bow-.18)<1e-8);
  const run=spawn(id,0);
  for(let n=0;n<13;n++)step(run.s,{right:true},dt);
  step(run.s,{right:true,action:true},dt);
  assert.ok(run.h.bash);
  const guard=spawn(id,2);
  step(guard.s,{overhead:true},dt);
  assert.ok(guard.h.shieldUp);
  step(guard.s,{action:true},dt);
  assert.ok(guard.h.shield&&!guard.h.shieldUp);
 });
}
test('Boundary cancels the old pose once, keeps momentum and suppresses native actions',()=>{
 const {s,h}=spawn(0,1);
 h.vx=91;h.swing=.2;
 changeForm(s,h,0);
 assert.equal(h.vx,91);assert.equal(h.swing,0);
 h.roll=true;changeForm(s,h,0);assert.ok(h.roll);
 prepareCrew(s,{action:true},dt);assert.equal(s.shots.length,0);
 changeForm(s,h,-1);assert.equal(h.roll,false);
 prepareCrew(s,{action:true},dt);assert.ok(s.shots.some(p=>p.kind==='arrow'));
});
test('Water behaviour follows geometry in a room with no water-specific code',()=>{
 const {s,h}=spawn(0,1);
 s.level={...s.level,basin:{left:0,right:1440,bottom:1300}};
 s.machine.waterY=10;
 prepareCrew(s,{action:true},dt);
 assert.ok(s.heroes[0].swimming&&s.heroes[2].waterFloat);
 const p=s.shots.find(p=>p.kind==='arrow');
 assert.ok(Math.abs(p.x-p.prevX-p.vx*dt*.5)<1e-8);
 assert.ok(h.vy<=190);
});
test('Remote feedback follows the simulation clock and expires',()=>{
 const s={machine:{},time:1};
 revealMechanism(s,'gate',2,{y:100});
 assert.equal(activeReveal(s).age,0);
 s.time=3;assert.equal(activeReveal(s),null);
});

test('Dry pockets move with their bell and exclude projectile drag',()=>{
 const {s}=spawn(4,1);
 const [,p]=airPockets(s);
 assert.equal(submerged(s,p.x+20,p.y+10),false);
 s.machine.float.x+=80;
 assert.equal(submerged(s,p.x+20,p.y+10),true);
 assert.equal(submerged(s,p.x+100,p.y+10),false);
});
