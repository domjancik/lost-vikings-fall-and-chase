import test from 'node:test';
import assert from 'node:assert/strict';
import {chairRun} from '../routes/chair.js';
import {createState,step} from '../../src/core/engine.js';
import {wireReach,feedStart,replacementLength,selector} from '../../src/levels/chair/campaign.js';
import {period,returnDelay,caughtShot} from '../../src/levels/chair/volley.js';
const {commands,milestones}=chairRun();
function at(name){
 const s=createState(20,'cycle');
 for(const {id,...input} of commands.slice(0,milestones.find(m=>m.name===name).frame)){
  s.active=id;step(s,input,1/120);
 }
 return s;
}
function advance(s,frames,input={}){
 for(let i=0;i<frames;i++)step(s,input,1/120);
}
const ready=at('aim');
test('release sweep across the gallery gives both a readable opening and a real interception',()=>{
 for(const x of [700,830,935,1005]){
  const outcomes=[];
  for(let f=0;f<Math.round(period*30);f++){
   const s=structuredClone({...ready,itemAction:undefined}),h=s.heroes[1];
   h.x=h.prevX=x;s.machine.patrol=period*12+f/30;
   advance(s,1,{action:true});advance(s,171);
   outcomes.push(s.machine.hits?'o':'x');
  }
  const spans=outcomes.join('').repeat(2);
  const longest=Math.max(...spans.split('x').map(s=>s.length))/30;
  console.log(x,outcomes.join(''),longest);
  assert.ok(longest>.75&&longest<period*.75);
  assert.equal(outcomes[Math.round(.92*30)],'o');
 }
});
test('a caught arrow enters at contact and emerges once from the same port',()=>{
 const s=at('blocked'),m=s.machine,hit=m.catches.find(Boolean);
 assert.ok(Math.hypot(hit.dx,hit.dy)<=23.001);
 assert.deepEqual(caughtShot(hit,0),{x:hit.dx,y:hit.dy,kind:'arrow',heat:0});
 const core=caughtShot(hit,.34);
 assert.equal(core.kind,'bolt');assert.equal(Math.hypot(core.x,core.y),0);
 assert.ok(Math.abs(caughtShot(hit,returnDelay-.00001).x+20)<.01);
 assert.equal(caughtShot(hit,returnDelay),null);
 advance(s,81);assert.equal(s.shots.length,0);
 advance(s,1);assert.equal(s.shots.length,1);
 const bolt=s.shots[0];
 assert.equal(bolt.kind,'bolt');assert.equal(bolt.vx,-378);
 assert.equal(bolt.x,1336+m.catches.indexOf(hit)*84-20);
 advance(s,1);assert.equal(s.shots.length,1);
});
test('a missed shot returns as a real bolt and the sword can save its owner',()=>{
 const s=at('blocked'),h=s.heroes[1];
 assert.ok(!s.machine.hits);
 advance(s,250);assert.equal(h.hp,2);
 const parried=at('parry');
 assert.equal(parried.heroes[1].hp,3);
 assert.ok(parried.machine.parry);assert.equal(parried.shots.length,0);
 const escape=at('blocked');
 advance(escape,90,{right:true});advance(escape,200);
 assert.equal(escape.heroes[1].hp,3);
});
test('a sentry telegraphs a shot without a provocation and the sword can parry it',()=>{
 const s=at('seated');s.active=1;
 advance(s,185);assert.ok(s.machine.lock>1&&!s.shots.length);
 advance(s,65);assert.equal(s.shots[0].kind,'bolt');
 for(let i=0;i<160&&s.shots[0]?.x>s.heroes[1].x+100;i++)advance(s,1);
 const idle=structuredClone({...s,itemAction:undefined});
 advance(idle,70);assert.equal(idle.heroes[1].hp,2);
 advance(s,1,{sword:true});advance(s,70);
 assert.equal(s.heroes[1].hp,3);assert.equal(s.shots.length,0);
});
test('release clears return fire and neither guard carries on attacking during the reunion',()=>{
 const s=at('release');
 advance(s,180);assert.equal(s.shots.length,0);
});
test('rapid fire under the brake has a cost',()=>{
 const s=at('closing');
 for(let i=0;i<550;i++)advance(s,1,{action:i%44===0});
 assert.ok(s.heroes[1].hp<3);assert.ok(!s.machine.hits);
});
test('immediate recut moves the claw continuously from the last socket',()=>{
 const s=at('reset'),m=s.machine;
 let last=selector;
 for(let i=0;i<78;i++){
  advance(s,1,{interact:!i});
  const {socket,tip}=wireReach(m,s.time);
  const x=socket*selector+tip*(feedStart+replacementLength(m))+(1-socket-tip)*1640;
  assert.ok(Math.abs(x-last)<5);last=x;
 }
 assert.ok(Math.abs(last-feedStart)<1);
});
