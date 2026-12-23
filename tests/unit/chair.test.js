import fs from 'node:fs';
import {PNG} from 'pngjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chairRun} from '../routes/chair.js';
import {createState,step} from '../../src/core/engine.js';
import {catchY,seat} from '../../src/levels/chair/campaign.js';
const route=chairRun();
function hold(s,id,input={},frames=1){
 s.active=id;
 for(let i=0;i<frames;i++)step(s,input,1/120);
}
function at(name,skip=-1){
 const s=createState(20,'cycle');
 for(const {id,...input} of route.commands.slice(0,route.milestones.find(m=>m.name===name).frame))
  hold(s,id,id===skip&&s.machine.phase!=='welcome'?{}:input);
 return s;
}
test('Fourth Chair recovers a missed catch and brings all four to dawn',()=>{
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
test('The shot must arrive under load. Release either support and try again',()=>{
 for(const [id,key] of [[0,'jump'],[2,'action']]){
  const s=at('catch'),m=s.machine;
  assert.equal(m.bottom,catchY);assert.equal(m.cover,1);
  hold(s,1,{action:true});hold(s,id,{[key]:true});hold(s,1,{},150);
  assert.equal(m.phase,'hoist');
  hold(s,2,{jump:true});hold(s,2,{},700);
  assert.equal(m.cover,1);
  hold(s,1,{action:true});hold(s,1,{},145);
  assert.equal(m.phase,'free');
 }
});
test('Shield supports either edge, and missing the base loads no pin',()=>{
 for(const dx of [-89,-87,0,87,89]){
  const s=at('brace');s.heroes[2].x=seat+dx;hold(s,2,{},720);
  assert.equal(s.machine.cover,Math.abs(dx)<88?1:0);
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
