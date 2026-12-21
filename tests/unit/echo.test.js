import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {selectHudHero} from '../../src/app/controls.js';
import {campaignNext} from '../../src/campaigns/machines/cycle-order.js';
for(const id of [14,15,16])test('Echo chapter '+id+' from arrival to exit',()=>{
 const s=createState(id,'cycle'),m=s.machine,[a,b,o]=s.heroes;
 const tick=(k={},n=1)=>{while(n--)step(s,k,1/120)};
 const until=(fn,k={},n=1500)=>{
  while(!fn()&&n-->0)tick(k);
  if(!fn())assert.fail(String(fn)+' '+JSON.stringify([s.active,m,s.heroes.map(h=>[h.x,h.y,h.support,h.inventory])]));
 };
 const select=i=>{if(s.active!==i)selectHudHero(s,i)};
 function walk(i,x){
  select(i);const h=s.heroes[i],right=h.x<x;
  until(()=>s.won||(h.x-x)*(right?1:-1)>=-8,{left:!right,right});tick({},28);
 }
 assert.equal(campaignNext('fall',id===14?12:id-1,17),id);
 select(2);tick({item:true});assert.ok(o.inventory[0]);
 walk(2,310);assert.equal(o.form,2);
 if(id===14){
  tick({item:true});until(()=>m.stairs===9);
  walk(0,650);tick({jump:true});until(()=>m.hook===1);
  walk(1,954);tick({sword:true});walk(1,602);assert.equal(m.tow,1);
  walk(2,902);selectHudHero(s,2);tick({item:true});until(()=>m.drain===1);
 }else if(id===15){
  walk(0,370);tick({jump:true,right:true});walk(0,504);tick({},52);
  assert.equal(a.y,640);tick({jump:true,right:true});walk(0,666);tick({},52);
  assert.equal(a.y,530);tick({jump:true});until(()=>m.latch);
  walk(1,330);tick({sword:true});walk(1,544);tick({action:true});until(()=>m.roll===1);
  walk(2,826);until(()=>m.basket===1);tick({item:true});
  walk(2,1236);until(()=>m.flower);
 }else{
  walk(1,904);walk(0,510);tick({jump:true});until(()=>m.charged);
  tick({action:true});select(1);until(()=>m.shot>810);tick({sword:true});until(()=>m.heat===1);
  walk(2,1194);tick({item:true});until(()=>m.cut===1);
 }
 until(()=>s.power);
 for(const i of [0,1,2])walk(i,1570);
 assert.ok(s.won);assert.deepEqual([a.form,b.form,o.form],[-1,-1,-1]);
});
