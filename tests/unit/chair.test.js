import {period} from '../../src/levels/chair/volley.js';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chairRun} from '../routes/chair.js';
import {createState,step} from '../../src/core/engine.js';
import {dockY,fallTime,fallenFeed,ground,line,replacementLength,span} from '../../src/levels/chair/campaign.js';
const route=chairRun();
function hold(s,id,input={},frames=1){
 s.active=id;
 for(let i=0;i<frames;i++)step(s,input,1/120);
}
function open(s){
 for(let i=0;i<350;i++){
  if(Math.abs(s.machine.patrol%period-.92)<.01)return;
  hold(s,1,{});
 }
 throw Error('no opening');
}
function at(name,skip=-1){
 const s=createState(20,'cycle');
 for(const {id,...input} of route.commands.slice(0,route.milestones.find(m=>m.name===name).frame))
  hold(s,id,id===skip&&s.machine.phase!=='welcome'?{}:input);
 return s;
}
test('Fourth Chair seats the chamber and brings all four to dawn',()=>{
 for(const hz of [30,60,120]){
  const {state:s}=chairRun(hz);
  assert.ok(s.won);
  assert.equal(s.machine.deck,540);
  assert.ok(s.heroes.every(h=>h.y===496&&h.prevY===496&&h.prevX===h.x&&h.support==='quay'));
  assert.equal(s.machine.friend,2500);
 }
});
for(const id of [0,1,2])test('Fourth Chair needs operator '+id+' before rescue',()=>{
 const s=at('rest',id);assert.equal(s.machine.phase,'hoist');
 assert.ok(!s.won);
});
test('Only the brake holds the chamber down. A premature shot can be retried',()=>{
 const s=at('dock'),m=s.machine;
 assert.equal(m.bottom,dockY);assert.equal(m.cover,1);
 open(s);hold(s,1,{action:true});hold(s,0,{jump:true});hold(s,1,{},150);
 assert.equal(m.hits,undefined);assert.ok(m.bottom<dockY);
 hold(s,1,{},700);assert.equal(m.cover,1);
 open(s);hold(s,1,{action:true});hold(s,1,{},145);assert.equal(m.hits,1);
});
test('The floor stops work with Olaf absent, shield down or shield raised',()=>{
 for(const x of [500,1500,2150]){
  const s=at('approach');s.heroes[2].x=x;
  hold(s,2,{jump:x===1500});hold(s,1,{},900);
  assert.equal(s.machine.bottom,dockY);assert.equal(s.machine.cover,1);
  assert.equal(s.machine.reveal.kind,'aim');
  hold(s,2,{});assert.equal(s.machine.reveal,null);
 }
});
test('The maker waits for the slowest companion',()=>{
 const s=at('walk'),x=s.machine.friend;
 hold(s,0,{},600);assert.equal(s.machine.phase,'walk');
 assert.ok(s.machine.friend>=x&&s.machine.friend<=s.heroes[0].x-42);
});

test('The maker keeps a connected silhouette from crown to boots after keying',()=>{
 const image=PNG.sync.read(fs.readFileSync('assets/chair/crew.png'));
 for(let i=0;i<14;i++){
  const alpha=new Set();
  for(let x=0;x<32;x++)for(let y=0;y<32;y++){
   if(image.data[((32*Math.floor(i/4)+y)*128+i%4*32+x)*4+3])alpha.add(y);
  }
  assert.equal(alpha.size,Math.max(...alpha)-Math.min(...alpha)+1,'cell '+i);
 }
});

test('Unopposed claws fabricate a working replacement after every shot',()=>{
 const s=at('printing'),m=s.machine;
 assert.ok(m.repair>0&&m.repair<1);
 for(let i=1;i<=3;i++){
  hold(s,1,{},320);
  assert.equal(m.phase,'hoist');assert.equal(m.repair,1);assert.equal(m.hits,i);
  open(s);hold(s,1,{action:true});hold(s,1,{},140);
  assert.equal(m.hits,i+1);assert.ok(m.repair<1);
 }
});
test('Missed arc returns to the correct rail and the chamber can restore Olaf early',()=>{
 const s=at('wire'),m=s.machine;
 hold(s,2,{left:true},72);hold(s,2,{left:true,jump:true});hold(s,2,{left:true},28);hold(s,2,{},100);
 assert.equal(m.spark.x,2080);assert.equal(m.spark.y,648);
 hold(s,2,{right:true},100);hold(s,2,{down:true},390);
 assert.equal(m.spark,null);assert.equal(s.heroes[2].form,-1);
 hold(s,2,{interact:true});assert.equal(s.heroes[2].form,3);
});
test('A bypass renews power and the brake has to remain held through impact',()=>{
 const s=at('bypass'),m=s.machine;
 hold(s,1,{},420);assert.equal(m.feed,0);assert.equal(m.divert,0);
 hold(s,2,{interact:true});hold(s,2,{},110);
 open(s);hold(s,1,{action:true});hold(s,0,{right:true},160);
 assert.equal(m.phase,'hoist');assert.equal(m.tension,0);
});
test('Cutting the feed during welding also prevents a replacement pin',()=>{
 const s=at('fork'),m=s.machine;
 open(s);hold(s,1,{action:true});hold(s,1,{},136);
 assert.equal(m.hits,2);hold(s,2,{interact:true});hold(s,2,{},90);
 assert.equal(m.phase,'free');assert.ok(m.repair<1);
});
test('the cut bar falls clear before printing, settles and stays out of the live span',()=>{
 const s=at('falling'),m=s.machine;
 assert.equal(fallenFeed(0),line);
 assert.equal(fallenFeed(fallTime),ground-16);
 assert.ok(fallenFeed(fallTime+.1)<ground-16);
 assert.equal(fallenFeed(fallTime+.3),ground-16);
 assert.equal(replacementLength(m),0);
 let length=0;
 while(m.divert){
  hold(s,2,{});
  const next=replacementLength(m);
  assert.ok(next>=length&&next-length<.2);
  if(next)assert.ok(fallenFeed(s.time-m.cutAt)>line+36);
  length=next;
 }
 assert.equal(length,span);
 hold(s,2,{interact:true});
 assert.equal(m.previousScrap,true);assert.equal(replacementLength(m),0);
});
