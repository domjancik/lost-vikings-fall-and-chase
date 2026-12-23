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
test('low water cannot reach the clay, missed riders can reboard and a missed dig costs nothing',()=>{
 const s=createState(14,'cycle'),[link,runner,h]=s.heroes;
 const run=(k,n)=>{while(n--)step(s,k,1/120)};
 s.active=2;run({right:true},480);run({item:true},1);
 assert.equal(h.inventory[0],'jobDig');assert.equal(h.support,'ferry');assert.equal(s.machine.ferry,760);
 s.active=1;run({right:true},366);run({},32);
 assert.equal(runner.support,'ferry');assert.equal(s.machine.ferry,760);
 s.active=1;run({sword:true},1);run({right:true},720);
 assert.equal(s.machine.ferry,1650);assert.equal(h.support,'ferry');
 s.active=2;run({jump:true,right:true},1);run({right:true},100);
 run({item:true},1);assert.equal(h.inventory[0],'jobDig');
 assert.equal(s.machine.surface,1140);assert.ok(!link.hauling);
});

test('Kingdom • brake mid-channel, reverse, recover a fall and leave the ferry behind',()=>{
 const s=createState(14,'cycle'),[,driver,rider]=s.heroes,m=s.machine;
 const run=(k,n)=>{while(n--)step(s,k,1/120)};
 s.active=2;run({right:true},478);run({},30);
 s.active=1;run({right:true},366);run({},30);
 const offset=rider.x-m.ferry;
 assert.equal(driver.support,'ferry');
 run({sword:true},1);run({right:true},160);
 const stop=m.ferry;
 assert.ok(stop>960&&stop<1400);
 run({action:true},1);run({},40);
 assert.equal(m.ferry,stop);
 assert.ok(!driver.roll);
 assert.ok(Math.abs(rider.x-m.ferry-offset)<.01);
 run({sword:true},1);run({left:true},70);
 assert.ok(m.ferry<stop);
 run({action:true},1);run({left:true},80);
 assert.notEqual(driver.support,'ferry');
 run({},400);
 assert.equal(m.ferry,760);
 assert.equal(rider.support,'ferry');
 assert.ok(driver.x<=680);
});
