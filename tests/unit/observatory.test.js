import test from 'node:test';
import assert from 'node:assert/strict';
import {observatoryRun,simulateObservatoryRoute} from '../routes/observatory.js';
import {advance} from '../../src/levels/observatory/campaign.js';

for(const hz of [60,120]){
 test('Observatory reaches the exit with all three heroes at '+hz+' Hz',()=>{
  const {state}=simulateObservatoryRoute(hz);
  assert.equal(state.won,true);
  assert.equal(state.machine.gate,1);
  assert.ok(state.heroes.every(h=>h.hp===3&&h.ground&&h.x>2670));
 });
}

test('The field removes acceleration while retaining velocity across both edges',()=>{
 const p={x:674,y:600,vx:300,vy:100},m={lens:824};
 advance(p,m,1);
 assert.equal(p.x,974);
 assert.ok(Math.abs(p.y-700)<1e-8);
 assert.equal(p.vy,100);
 advance(p,m,.1);
 assert.equal(p.vx,300);
 assert.ok(Math.abs(p.vy-225)<1e-8);
});

test('An empty pocket cannot trip the hatch. The same shot works after switching to stage Baleog',()=>{
 const r=observatoryRun(),m=r.state.machine,b=r.state.heroes[1];
 r.liftLens();
 r.sight();
 r.tick(0,{jump:true});
 r.hold(0,{},2);
 assert.equal(m.shots.length,0);
 assert.equal(m.hatch,0);
 r.stageRock();
 r.hold(1,{right:true},2);
 assert.equal(b.x,1650);
 assert.equal(m.hatch,0);
 r.tick(0,{jump:true});
 r.until(1,{},()=>b.small,2);
 assert.equal(m.hatch,0);
 r.until(1,{right:true},()=>m.hatch>0,2);
 assert.ok(b.x>1820&&b.x<1860);
 assert.ok(m.hatch<1);
});

test('Dropping the lens early spoils the shot. Remounting permits a retry',()=>{
 const r=observatoryRun(),m=r.state.machine,[,b,o]=r.state.heroes;
 r.stageRock();
 r.liftLens();
 r.tick(2,{down:true});
 r.sight();
 assert.equal(m.lens,824);
 r.tick(0,{jump:true});
 r.hold(0,{},2);
 assert.ok(!b.small);
 assert.equal(m.hatch,0);
 r.until(2,{left:true},()=>o.x<=830);
 r.liftLens();
 r.tick(0,{jump:true});
 r.until(0,{},()=>b.small,2);
 assert.equal(m.hatch,0);
});

test('Even with a launch field Erik cannot cross the closed roof or bypass the exit gate',()=>{
 const r=observatoryRun(),m=r.state.machine,[e]=r.state.heroes;
 r.liftLens();
 r.right(2,1324);
 r.right(0,1330);
 r.until(0,{up:true},()=>e.y<=338);
 assert.equal(e.y,338);
 r.hold(0,{up:true},2);
 assert.ok(e.y>=338);
 r.until(0,{down:true},()=>e.y===1496);
 r.hold(0,{right:true},7);
 assert.equal(e.x,2454);
 assert.equal(m.gate,0);
 assert.equal(m.struck,false);
});

test('A full-size traveller cannot squeeze through the duct',()=>{
 const r=observatoryRun(),[e]=r.state.heroes;
 r.right(0,1640);
 r.until(0,{up:true},()=>e.y===904);
 r.hold(0,{right:true},.46);
 r.hold(0,{up:true},.4);
 r.hold(0,{right:true},2);
 assert.equal(e.x,1744);
 assert.equal(r.state.machine.hatch,0);
});

test('Flying over the duct and approaching from the right cannot operate the panel',()=>{
 const r=observatoryRun(),[e]=r.state.heroes;
 r.liftLens();
 r.right(2,1324);
 r.right(0,1330);
 r.until(0,{up:true},()=>e.y===338);
 r.hold(0,{down:true},.36);
 r.hold(0,{action:true},.15);
 r.hold(0,{right:true},.46);
 r.until(0,{up:true},()=>e.form===-1);
 r.until(0,{},()=>e.ground);
 r.right(0,1960);
 r.until(0,{},()=>e.y===904);
 r.hold(0,{left:true},1);
 assert.equal(e.x,1904);
 assert.equal(r.state.machine.hatch,0);
});

test('Landing on the shoulders of the plunger does not open the gate',()=>{
 for(const [x,hit] of [[1296,false],[1298,true],[1340,true],[1382,true],[1384,false]]){
  const r=observatoryRun(),h=r.state.heroes[0];
  Object.assign(h,{x,y:80,ground:false});
  r.hold(0,{},.6);
  assert.equal(r.state.machine.struck,hit,String(x));
 }
});

test('The ship becomes airborne flesh with the same upward speed before gravity slows it',()=>{
 const r=observatoryRun(),h=r.state.heroes[0];
 r.right(0,350);
 r.tick(0,{jump:true});
 r.until(0,{up:true},()=>h.form===0);
 r.until(0,{up:true},()=>h.form===-1);
 assert.ok(h.vy < -800);
 const vy=h.vy;
 r.tick(0);
 assert.ok(Math.abs(h.vy-vy-1250/120)<.001);
 r.until(0,{},()=>h.form===0);
 assert.ok(h.vy<0);
});
