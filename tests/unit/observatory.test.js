import test from 'node:test';
import assert from 'node:assert/strict';
import {observatoryRun,simulateObservatoryRoute} from '../routes/observatory.js';
import {insetDirection} from '../../src/render/mechanism-inset.js';
import {advance,plunger,gantry,track} from '../../src/levels/observatory/campaign.js';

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
 r.tick(2,{jump:true});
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
 r.until(0,{up:true},()=>e.form===0&&e.y<1220);
 r.until(0,{altHeld:true},()=>e.y<=338);
 assert.equal(e.y,338);
 r.hold(0,{altHeld:true},2);
 assert.ok(e.y>=338);
 r.until(0,{},()=>e.y===1496);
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
 r.hold(0,{altHeld:true},.4);
 r.hold(0,{right:true},2);
 assert.equal(e.x,1744);
 assert.equal(r.state.machine.hatch,0);
});

test('Flying over the duct and approaching from the right cannot operate the panel',()=>{
 const r=observatoryRun(),[e]=r.state.heroes;
 r.liftLens();
 r.right(2,1324);
 r.right(0,1330);
 r.until(0,{up:true},()=>e.form===0&&e.y<1220);
 r.until(0,{altHeld:true},()=>e.y===338);
 r.until(0,{},()=>e.form===0);
 r.until(0,{altHeld:true},()=>e.vy<=0);
 r.hold(0,{right:true},.46);
 r.hold(0,{altHeld:true},.38);
 r.until(0,{},()=>e.form===-1);
 r.until(0,{},()=>e.ground);
 r.right(0,1960);
 r.until(0,{},()=>e.y===904);
 r.hold(0,{left:true},1);
 assert.equal(e.x,1904);
 assert.equal(r.state.machine.hatch,0);
});

test('Landing on the shoulders of the plunger does not open the gate',()=>{
 for(const [x,hit] of [[1560,false],[1562,true],[1590,true],[1618,true],[1620,false]]){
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
 r.until(0,{altHeld:true},()=>h.form===-1);
 assert.ok(h.vy < -800);
 const vy=h.vy;
 r.tick(0);
 assert.ok(Math.abs(h.vy-vy-1250/120)<.001);
 r.until(0,{},()=>h.form===0);
 assert.ok(h.vy<0);
});

test('Vertical arrows neither thrust nor brake. A reversed burn slows the ship.',()=>{
 const r=observatoryRun(),ship=r.state.heroes[0];
 r.right(0,350);
 r.tick(0,{jump:true});
 r.until(0,{},()=>ship.form===0);
 const initial=ship.vy;
 r.hold(0,{up:true},.05);
 r.hold(0,{down:true},.05);
 assert.equal(ship.vy,initial);
 r.hold(0,{altHeld:true},.05);
 assert.ok(ship.vy<initial);
 const speed=ship.vy;
 r.tick(0);
 assert.equal(ship.vy,speed);
 assert.equal(ship.thrust,false);
 r.until(0,{altHeld:true},()=>ship.y===338);
 r.hold(0,{right:true},.92);
 r.tick(0);
 r.hold(0,{altHeld:true},.05);
 const downward=ship.vy;
 assert.ok(downward>0);
 r.hold(0,{left:true},.92);
 r.tick(0);
 assert.equal(ship.vy,downward);
 r.hold(0,{altHeld:true},.025);
 assert.ok(ship.vy<downward&&ship.vy>0);
});

test('Saucer stays engaged with Down and drops on Action',()=>{
 const r=observatoryRun();
 r.liftLens();
 r.hold(2,{down:true},.4);
 assert.equal(r.state.heroes[2].form,2);
 r.tick(2,{jump:true});
 r.until(2,{},()=>r.state.heroes[2].ground);
 assert.equal(r.state.heroes[2].form,-1);
});

test('Baleog can reverse down the target ladder as a rock and climb back up',()=>{
 const r=observatoryRun(),b=r.state.heroes[1];
 r.stageRock();
 r.hold(1,{down:true},.05);
 assert.ok(b.climbing&&b.y>904);
 r.hold(1,{},.3);
 r.until(1,{down:true},()=>b.y===1496);
 assert.equal(b.form,-1);
 r.until(1,{up:true},()=>b.form===1);
 assert.equal(b.y,904);
});

test('Rock can re-grab a ladder after stepping off inside the saucer strip',()=>{
 const r=observatoryRun(),b=r.state.heroes[1];
 r.right(1,818);
 r.until(1,{up:true},()=>b.form===1);
 r.tick(1,{down:true});
 assert.ok(b.climbing);
 r.tick(1,{left:true});
 assert.equal(b.form,1);
 r.until(1,{down:true},()=>b.y===1496);
 assert.equal(b.form,-1);
});

test('Shot in the lowest pocket leaves the nose, crosses the field and continues under gravity',()=>{
 const r=observatoryRun(),h=r.state.heroes[0],m=r.state.machine;
 r.right(0,350);
 r.tick(0,{jump:true});
 r.until(0,{},()=>h.form===0);
 r.tick(0,{jump:true});
 assert.equal(m.shots.length,1);
 const p=m.shots[0];
 assert.ok(p.y<h.y+22-26);
 r.hold(0,{},.18);
 assert.ok(p.y<h.y-60&&p.vy===-900);
 assert.equal(m.dust.length,0);
 r.until(0,{},()=>p.y<1160,1);
 assert.ok(p.vy>-900&&p.vy<0);
 assert.equal(m.shots.length,1);
});

test('Heading survives leaving the field, touching ground and jumping back',()=>{
 const r=observatoryRun(),h=r.state.heroes[0];
 r.sight();
 r.hold(0,{right:true},.46);
 r.tick(0);
 const heading=h.angle;
 assert.equal(heading,Math.PI);
 r.until(0,{altHeld:true},()=>h.ground);
 assert.equal(h.form,-1);
 r.tick(0,{jump:true});
 r.until(0,{},()=>h.form===0);
 assert.equal(h.angle,heading);
});

test('Only solid overhead spans stop upward movement, including a partly withdrawn shutter',()=>{
 for(const [x,blocked] of [[354,true],[840,true],[1330,false],[1420,true],[1900,true],[2700,false]]){
  const r=observatoryRun(),h=r.state.heroes[0];
  r.state.machine.hatch=.5;
  Object.assign(h,{x,y:340,vy:-720,ground:false});
  r.tick(0);
  assert.equal(h.y===338,blocked,String(x));
  assert.equal(h.vy===0,blocked,String(x));
 }
});

test('Ship crosses the moving field top before meeting the overhead beam',()=>{
 const r=observatoryRun(),h=r.state.heroes[0];
 Object.assign(h,{x:824,y:380,vy:-600,ground:false,form:0});
 r.tick(0);
 assert.equal(h.form,-1);
 assert.ok(h.y>338&&h.vy<0);
 r.until(0,{},()=>h.y===338);
 assert.equal(h.vy,0);
});

test('Saucer tips meet each rail shoe and can immediately reverse',()=>{
 const r=observatoryRun(),o=r.state.heroes[2];
 r.liftLens();
 for(const [out,back,x] of [['right','left',1384],['left','right',818]]){
  r.hold(2,{[out]:true},3);
  assert.equal(o.x,x);
  assert.equal(o.vx,0);
  r.tick(2,{[back]:true});
  assert.notEqual(o.x,x);
 }
});

test('Baleog swings and fires in Viking form, with ordinary recovery and travelling arrows',()=>{
 const r=observatoryRun(),b=r.state.heroes[1];
 r.tick(1,{sword:true});
 assert.equal(b.swing,.24);
 r.tick(1,{action:true});
 assert.equal(r.state.shots.length,0);
 r.hold(1,{},.32);
 assert.equal(b.swing,0);
 r.tick(1,{action:true});
 const arrow=r.state.shots[0];
 assert.equal(arrow.kind,'arrow');
 assert.equal(b.bow,.28);
 r.hold(0,{},.3);
 assert.ok(arrow.x>b.x+150);
 assert.equal(b.bow,0);
});

test('Impact carries the fragment across the field without input but the ring still needs the player',()=>{
 const r=observatoryRun(),b=r.state.heroes[1],m=r.state.machine;
 r.stageRock();r.liftLens();r.sight();
 r.tick(0,{jump:true});
 r.until(0,{},()=>b.small);
 const speed=b.vx;
 assert.ok(speed>0);
 r.hold(0,{},.3);
 assert.ok(b.x>1680);
 assert.equal(b.vx,speed);
 r.hold(0,{},1);
 assert.ok(b.x>=1740&&b.x<1820);
 assert.equal(b.vx,0);
 assert.equal(m.hatch,0);
 r.until(1,{right:true},()=>m.released);
 assert.equal(m.reveal.kind,'hatch');
 const start=m.reveal.start;
 r.hold(1,{right:true},.2);
 assert.equal(m.reveal.start,start);
 assert.ok(m.hatch>0&&m.hatch<1);
});

test('Returning under inertia rejoins both halves and the same shot can split them again',()=>{
 const r=observatoryRun(),b=r.state.heroes[1],m=r.state.machine;
 r.stageRock();r.liftLens();r.sight();
 for(let i=0;i<2;i++){
  r.tick(0,{jump:true});
  r.until(0,{},()=>b.small,2);
  assert.equal(m.fragment.x,1650);
  r.right(1,1970);
  assert.ok(b.small);
  r.until(1,{left:true},()=>b.form===1);
  r.until(1,{},()=>!b.small,2);
  assert.equal(b.x,1650);
  assert.equal(m.fragment,null);
  assert.equal(b.vx,0);
 }
});

test('An inset points from the controlled hero toward the affected mechanism',()=>{
 const h={x:1840,y:904};
 assert.deepEqual(insetDirection(h,{x:1226,y:232,width:288,height:148}),[-1,-1]);
 assert.deepEqual(insetDirection({x:plunger.x,y:166},{x:2470,y:1312,width:286,height:244}),[1,1]);
});

for(const hz of [60,120]){
 test('Upper saucer cannot recapture or steer a returning projector at '+hz+' Hz',()=>{
  const r=observatoryRun(hz),m=r.state.machine,o=r.state.heroes[2];
  // Last rung inside the returning beam. Step off before the field passes.
  Object.assign(o,{x:1340,y:1210,climbing:true,ground:true});
  Object.assign(m,{lens:1350,seat:.9});
  r.tick(2,{right:true});
  assert.equal(o.form,2);
  r.hold(2,{right:true},.15);
  assert.ok(m.lens<1330&&m.seat<.2);
  r.hold(2,{},4);
  assert.equal(m.lens,824);
  assert.equal(m.seat,0);
  assert.equal(o.y,track.rideY);
  r.until(2,{left:true},()=>o.x<=830);
  r.right(2,1110);
  assert.ok(m.lens>1100&&o.y===track.rideY);
 });
 test('Solid button deck stops travel both ways. Open shaft allows both at '+hz+' Hz',()=>{
  for(const x of [1150,1340,plunger.x,1830]){
   for(const up of [false,true]){
    const r=observatoryRun(hz),m=r.state.machine,e=r.state.heroes[0];
    Object.assign(m,{released:true,hatch:1});
    Object.assign(e,{x,y:up?350:100,vy:up?-800:650,ground:false});
    r.hold(0,{},.46);
    if(x===1340){
     assert.ok(up?e.y+44<plunger.top:e.y>gantry.bottom);
     assert.equal(m.struck,false);
    }else if(up){
     assert.ok(e.y>=gantry.bottom);
     assert.equal(m.struck,false);
    }else if(x===plunger.x){
     assert.equal(e.support,'bell');
     assert.equal(e.y+44,plunger.top+plunger.travel*m.gate);
    }else assert.equal(e.y+44,gantry.top);
   }
  }
 });
}
