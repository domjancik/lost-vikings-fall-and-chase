import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {prepareTravellers,orchard,echoes,nursery,labels} from '../../src/levels/echo/travellers.js';
import {integrateMotion} from '../../src/core/movement.js';
import {orbGlow,sewerGlobeIntro} from '../../src/levels/sewer/globe.js';

for(const role of ['dizzy','samurai','lemming','link','sonic'])test(role+' has the same controls and motion for every host and room',()=>{
 const traces=[];
 for(const row of [orchard,nursery,...echoes])if(row.includes(role))for(let id=0;id<3;id++){
  const s=createState(14,'cycle');s.active=id;
  const h=s.heroes[id],form=row.indexOf(role);
  Object.assign(h,{form,x:400,y:456,ground:true});
  const trace=[labels(row)[form]];
  for(let n=0;n<160;n++){
   prepareTravellers(s,{jump:n===0&&id!==1,sword:n===0&&id===1,right:n<47,action:n===36||n===145},1/120,row);
   integrateMotion(s,[{x:0,w:2000,y:500}],[],1/120);
   trace.push([h.x,h.y,h.vy,h.slash,h.block,h.hook?.t,h.shield,h.roll,h.spin]);
  }
  traces.push(trace);
 }
 assert.ok(traces.length>=6);
 for(const t of traces)assert.deepEqual(t,traces[0]);
});
test('first lamp is still in the shell when control returns, final glow fades continuously',()=>{
 const s=createState(10,'cycle'),g=s.machine.globe;
 let fade=0,last=1,first;
 for(let i=0;i<1600;i++){
  step(s,{},1/120);
  if(!sewerGlobeIntro(s)&&!first)first={...g};
  const light=orbGlow(g);
  assert.ok(Math.abs(light-last)<.1);
  if(light>0&&light<1)fade++;
  last=light;
 }
 assert.equal(first.phase,'make');assert.equal(first.made,0);assert.ok(first.phaseTime<.02);
 assert.ok(fade>10);assert.equal(last,0);
});
function boardDriver(s){
 s.active=1;
 for(let n=0;n<600&&s.heroes[1].x<730;n++)step(s,{right:true},1/120);
 for(let n=0;n<50;n++)step(s,{},1/120);
}
test('low water cannot reach the clay, missed riders can reboard and a missed dig costs nothing',()=>{
 const s=createState(14,'cycle'),[link,runner,h]=s.heroes;
 const run=(k,n)=>{while(n--)step(s,k,1/120)};
 s.active=2;run({right:true},480);run({item:true},1);
 assert.equal(h.inventory[0],'jobDig');assert.equal(h.support,'ferry');assert.equal(s.machine.ferry,760);
 boardDriver(s);
 assert.equal(runner.support,'ferry');assert.equal(s.machine.ferry,760);
 run({down:true,sword:true},1);run({right:true},720);
 assert.equal(s.machine.ferry,1650);assert.equal(h.support,'ferry');
 s.active=2;run({jump:true,right:true},1);run({right:true},100);
 run({item:true},1);assert.equal(h.inventory[0],'jobDig');
 assert.equal(s.machine.surface,1140);assert.ok(!link.hauling);
});

test('Kingdom • brake mid-channel, reverse, recover a fall and leave the ferry behind',()=>{
 const s=createState(14,'cycle'),[,driver,rider]=s.heroes,m=s.machine;
 const run=(k,n)=>{while(n--)step(s,k,1/120)};
 s.active=2;run({right:true},478);run({},30);
 boardDriver(s);
 const offset=rider.x-m.ferry;
 assert.equal(driver.support,'ferry');
 run({down:true,sword:true},1);run({right:true},120);
 const stop=m.ferry;
 assert.ok(stop>960&&stop<1400);
 run({action:true},1);run({},40);
 assert.equal(m.ferry,stop);
 assert.ok(!driver.roll);
 assert.ok(Math.abs(rider.x-m.ferry-offset)<.01);
 run({down:true,sword:true,left:true},1);run({left:true},70);
 assert.ok(m.ferry<stop);
 run({action:true},1);run({left:true},80);
 assert.notEqual(driver.support,'ferry');
 run({},400);
 assert.equal(m.ferry,760);
 assert.equal(rider.support,'ferry');
 assert.ok(driver.x<=680);
});
test('Kingdom • full tread engages either way without centering, just outside misses',()=>{
 for(const offset of [-81,-80,-40,0,40,80,81])for(const dir of [-1,1]){
  const s=createState(14,'cycle'),m=s.machine,h=s.heroes[1];
  s.active=1;m.ferry=1140;
  Object.assign(h,{form:1,support:'ferry',face:dir,x:m.ferry+offset});
  step(s,{down:true,sword:true},1/120);
  assert.equal(m.engaged,Math.abs(offset)<=80);
  assert.equal(m.ferry,1140);
  if(!m.engaged)continue;
  for(let n=0;n<120;n++)step(s,{left:dir<0,right:dir>0},1/120);
  assert.ok((m.ferry-1140)*dir>20);
  assert.ok(Math.abs(h.x-m.ferry-offset)<1e-6);
  const stop=m.ferry;
  s.active=2;
  for(let n=0;n<30;n++)step(s,{left:true},1/120);
  assert.equal(m.ferry,stop);
  assert.ok(m.engaged);
 }
});

test('Momentum requires a run or a charged launch, on either host',()=>{
 for(const [id,row] of [[0,nursery],[1,echoes[0]]])for(const hz of [60,120]){
  const s=createState(14,'cycle'),h=s.heroes[id];s.active=id;
  Object.assign(h,{form:row.indexOf('sonic'),x:400,y:456,ground:true});
  function run(input,n=1){
   while(n--){
    prepareTravellers(s,input,1/hz,row);
    integrateMotion(s,[{x:0,w:3000,y:500}],[],1/hz);
   }
  }
  run({down:true},hz/4);
  assert.equal(h.x,400);assert.ok(h.crouch&&!h.roll);
  run({down:true,jump:true});run({down:true},hz/4);
  assert.equal(h.x,400);assert.ok(h.roll&&h.spin>0);
  run({});assert.ok(h.vx>500);
  run({action:true});assert.ok(!h.roll&&h.vx===0);
  run({right:true},hz);assert.equal(h.vx,400);
  run({down:true});assert.ok(h.roll);
  run({},hz/2);assert.ok(h.vx>300&&h.vx<400);
  run({action:true});run({jump:true});
  assert.ok(h.vy<0&&h.airSpin&&!h.roll);
 }
});
