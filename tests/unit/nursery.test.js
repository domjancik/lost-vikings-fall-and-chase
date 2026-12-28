import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {campaignNext} from '../../src/campaigns/machines/cycle-order.js';
import {patternAt} from '../../src/levels/nursery/campaign.js';

test('Nursery • three teammates complete the carriage by ordinary movement and actions',()=>{
 const s=createState(12,'cycle'),m=s.machine;
 assert.equal(campaignNext('deleted',0,22),12);
 const tick=(input={},n=1)=>{while(n--)step(s,input,1/120);};
 const h=()=>s.heroes[s.active];
 function walk(id,x){
  s.active=id;
  const right=x>h().x;
  const stop=()=>h().form===0?Math.max(7,h().vx**2/3360):7;
  for(let i=0;i<1800&&(right?h().x<x-stop():h().x>x+stop());i++)tick({right,left:!right});
  tick({},36);
  assert.ok(Math.abs(h().x-x)<18,JSON.stringify({x,hero:h(),m}));
 }
 function climb(id){
  walk(id,314);walk(id,764);tick({up:true},310);
  assert.equal(h().y,496);
 }
 walk(0,318);assert.equal(h().form,1);
 tick({item:true});tick({},150);assert.equal(m.steps,0);
 tick({action:true});tick({},150);assert.equal(m.bricks,10);
 tick({item:true});tick({},450);assert.equal(m.steps,10);
 climb(1);walk(1,650);tick({down:true,sword:true});tick({left:true},70);
 assert.ok(h().x>490,'closed press stops the seed');
 climb(2);walk(2,916);tick({},90);
 s.active=1;tick({down:true,sword:true});tick({left:true},78);tick({action:true});
 walk(1,232);tick({interact:true});assert.equal(m.owner,1);
 tick({right:true},18);tick({right:true,down:true});tick({right:true},80);
 walk(1,1100);tick({interact:true});assert.ok(m.loaded);
 walk(1,1330);tick({sword:true});tick({},110);assert.equal(h().y,346);
 tick({sword:true});tick({},700);assert.equal(m.drop,1);
 walk(0,1376);tick({jump:true});tick({},60);tick({action:true});tick({},260);
 assert.ok(s.power,JSON.stringify(m));
 walk(0,950);
 walk(1,764);tick({down:true},310);walk(1,1000);
 walk(2,764);tick({down:true},310);tick({right:true},260);
 assert.ok(s.won);
});
test('fields end in all directions and leave the orb clear',()=>{
 for(const [i,x,y] of [[0,480,454],[1,480,970],[2,1520,454],[3,1520,970]]){
  assert.equal(patternAt(x,y),i);
  for(const [u,v] of [[x,y-220],[x,y+220],[x-400,y],[x+400,y]])assert.equal(patternAt(u,v),-1);
 }
});
