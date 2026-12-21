import test from 'node:test';
import assert from 'node:assert/strict';
import {start,tick,prompt,bucket,floor} from '../../src/levels/orchard/model.js';
function route(){
 const s=start(),[egg,sword,digger]=s.crew;
 const hold=(ticks,k={})=>{for(let i=0;i<ticks;i++)tick(s,k,1/120)};
 const until=(condition,k={},limit=750)=>{
  while(!condition()&&limit-->0)hold(1,k);
  assert.ok(condition(),String(condition)+' failed at '+s.time);
 };
 const act=()=>hold(1,{act:true});
 hold(201);
 function open(){
  until(()=>digger.y===151,{up:true});hold(49,{right:true});
  for(let i=0;i<3;i++){act();hold(70)}
  assert.equal(s.dig,3);assert.ok(s.water);
 }
 function board(){
  hold(1,{select:0});until(()=>egg.x>875,{right:true});hold(32);
  for(let j=0;j<8&&egg.ride===null;j++){
   act();hold(10);until(()=>egg.y===floor||egg.ride!==null);hold(13);
  }
  assert.notEqual(egg.ride,null);
 }
 function hang(){
  board();until(()=>prompt(s,egg)==='Jump');act();
  until(()=>s.bell==='held');until(()=>egg.y===floor);
  until(()=>egg.x>=1030,{right:true});hold(1,{use:true});assert.equal(s.bell,'shrine');
 }
 function cut(){
  hold(1,{select:1});until(()=>sword.x>=1290,{right:true});act();hold(73);
  assert.equal(s.cut,true);
 }
 return {s,egg,digger,act,hold,until,open,board,hang,cut};
}
test('Orchard • the scoop carries an idle rider through the summit without giving away the bell',()=>{
 const {s,egg,open,board,until,hold}=route();open();board();
 until(()=>egg.y<260);
 assert.equal(s.bell,'tree');
 const p=bucket(s,egg.ride);
 assert.ok(Math.abs(p.x-egg.x)<1&&Math.abs(p.y-egg.y)<1);
 hold(500);assert.equal(egg.y,floor);assert.equal(s.bell,'tree');
 board();until(()=>prompt(s,egg)==='Jump');hold(1,{act:true});until(()=>s.bell==='held');
});
test('Orchard • late cut lets the bell expire, another ring recovers and all three can exit',()=>{
 const {s,open,hang,cut,hold,until}=route();open();hang();hold(1200);
 assert.equal(s.gate,0);cut();assert.equal(s.gate,0);
 hold(1,{select:0,use:true});until(()=>s.gate===1);
 until(()=>s.crew[0].away,{right:true});assert.ok(!s.won);
 until(()=>s.crew[1].away,{right:true});assert.ok(!s.won);
 until(()=>s.crew[2].y===floor,{down:true});until(()=>s.won,{right:true});
 assert.ok(s.crew.every(h=>h.away));
});
test('Orchard • early cut is valid, unpowered gate stays shut',()=>{
 const {s,cut,open,hang,hold,until}=route();cut();assert.equal(s.gate,0);
 hold(1,{select:2});open();hang();until(()=>s.gate===1);
});
test('Orchard • out-of-reach pick cannot dig, both ends of ledge allow ladder recovery',()=>{
 const {s,act,digger,hold,until}=route();
 until(()=>digger.y===151,{up:true});act();hold(80);assert.equal(s.dig,0);
 hold(80,{left:true});assert.equal(digger.x,70);
 until(()=>digger.y===floor,{down:true});
 assert.equal(digger.x,196);
});
