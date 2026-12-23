import {beds,base} from '../../src/levels/echo/gardens.js';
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
  walk(1,764);walk(2,718);assert.equal(o.support,'ferry');
  walk(0,314);tick({jump:true});tick({},100);tick({jump:true});tick({},100);
  tick({action:true});until(()=>m.surface===780);
  tick({action:true});tick({},170);assert.ok(m.surface>860);
  assert.equal(o.support,'ferry');assert.equal(o.y+44,m.surface);
  tick({action:true});until(()=>m.surface===780);
  select(1);tick({sword:true});until(()=>m.ferry===1650,{right:true});walk(2,1798);
  tick({item:true});until(()=>m.gate===1);
  select(1);until(()=>m.ferry===760,{left:true});walk(0,718);
  select(1);until(()=>m.ferry===1650,{right:true});tick({action:true});
 }else if(id===15){
  // The worker cannot jump to the terraces or reach the far receiver alone.
  walk(2,320);tick({jump:true});tick({},95);assert.equal(o.y,1112);
  walk(2,1932);tick({jump:true});tick({},95);assert.ok(!m.flower);
  walk(2,1248);assert.equal(o.support,'basket');
  walk(0,1090);tick({jump:true});until(()=>m.latch);tick({},120);
  assert.equal(m.basket,0);tick({action:true});until(()=>a.ground);
  walk(1,230);
  for(const x of [320,442,320,442,564,686,884]){
   tick({sword:true});walk(1,x);until(()=>b.ground);
  }
  assert.equal(b.support,'ballast');assert.equal(m.basket,0);
  walk(0,1090);tick({jump:true});until(()=>m.basket>.36);
  assert.equal(a.support,'ring');assert.equal(o.support,'basket');
  tick({action:true});until(()=>m.basket===0);assert.ok(!m.latch);
  tick({jump:true});until(()=>m.basket===1);
  // Miss with the umbrella, then rewind and catch the same ride.
  select(2);tick({item:true});walk(2,1420);until(()=>o.ground,{},3000);
  assert.equal(o.inventory[0],'jobFloat');assert.ok(!m.flower);
  select(0);tick({action:true});until(()=>!m.basket);
  walk(2,1248);select(0);tick({jump:true});until(()=>m.basket===1);
  select(2);tick({item:true});walk(2,1900);until(()=>m.flower);
  assert.equal(o.support,'landing');assert.equal(o.inventory[0],null);
 }else{
  walk(2,1194);tick({item:true});assert.equal(o.inventory[0],'jobBash');
  walk(1,858);tick({action:true});until(()=>m.lower===1);walk(0,510);tick({action:true});tick({},190);assert.equal(m.heat,0);
  tick({altHeld:true},98);assert.ok(m.charged);tick();until(()=>m.heat===1);
  walk(2,1194);tick({item:true});until(()=>m.cut===1);
 }
 until(()=>s.power);
 for(const i of [0,1,2])walk(i,id===14?2070:id===15?2420:1570);
 assert.ok(s.won);assert.deepEqual([a.form,b.form,o.form],[-1,-1,-1]);
});
test('Gardens • no wheel position crosses dead center or permits a jump to the far garden',()=>{
 let previous=base+1;
 for(let i=0;i<=1000;i++){
  const [left,right,far]=beds({basket:i/1000,gate:0});
  assert.ok(right.y<previous);
  previous=right.y;
  assert.ok(Math.abs(left.y+right.y-1600)<1e-6);
  assert.ok(Math.abs(left.x+right.x+left.w-2160)<1e-6);
  // Give the fastest jumper full speed from the final pixel of support.
  // Cover collision margins and an extra simulation step in both directions.
  const discriminant=570**2+2*1250*(far.y-right.y+6);
  if(discriminant>=0){
   const reach=230*(570+Math.sqrt(discriminant))/1250;
   assert.ok(right.x+right.w+34+230*.085+reach<far.x,'jump bypass at '+i);
  }
 }
});
