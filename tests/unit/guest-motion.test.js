import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {guestPose,rungFrame,stride,workerReach,registerGuestClimb} from '../../src/levels/echo/poses.js';
import {changeForm} from '../../src/core/crew.js';
import {prepareTravellers,orchard} from '../../src/levels/echo/travellers.js';
import {scoop} from '../../src/levels/orchard/campaign.js';
import {planClimb} from '../../src/core/ladder-context.js';
import {finishClimb} from '../../src/core/movement.js';
import {access} from '../../src/levels/overload/foundry.js';

test('two worker pulls change leading hand, hold a rung, and reverse without drift',()=>{
 const draw=depth=>{
  const p={id:2,form:2,y:1100+depth-44,rungOrigin:1100,climbing:true};
  registerGuestClimb(p);
  const pose=guestPose(p);
  return [pose.action,p.y,workerReach(pose.frame)];
 };
 const pull=[62,56,50,42,36,30,24,16].map(draw);
 assert.deepEqual(pull.map(r=>r[2].face),[1,1,1,1,-1,-1,-1,-1]);
 assert.equal(new Set(pull.map(r=>r[2].column)).size,8);
 assert.equal(draw(0)[0],'idle');
 assert.equal(draw(10)[0],'climb');
 assert.deepEqual(draw(29),draw(30));
 assert.equal(draw(62)[1]-draw(10)[1],52);
});

test('rest to walk lifts a foot even after riding, braking or switching actors',()=>{
 for(const id of [0,1,2]){
  const s=createState(13,'cycle'),h=s.heroes[id];s.active=id;
  Object.assign(h,{x:420,y:750,ground:true,vx:0,walk:17,form:id});
  for(const direction of ['right','left']){
   assert.equal(guestPose(h).action,'idle');
   const seen=new Set();
   for(let n=0;n<85;n++){
    step(s,{[direction]:true},1/120);
    const pose=guestPose(h);
    assert.equal(pose.action,'walk');
    if(!n)assert.notEqual(pose.frame,0);
    seen.add(pose.frame);
   }
   assert.equal(seen.size,8);
   for(let n=0;n<18;n++)step(s,{},1/120);
  }
 }
});

test('a fresh airborne transformation starts its own tumble and settles on contact',()=>{
 const s=createState(13,'cycle'),h=s.heroes[0];
 Object.assign(h,{form:0,ground:false,airTime:.57,vy:100});
 changeForm(s,h,-1);changeForm(s,h,0);
 assert.deepEqual(guestPose(h),{action:'tumble',frame:0});
 h.ground=true;h.vx=0;
 assert.equal(guestPose(h).action,'idle');
});

for(const hz of [60,120])test('all guest ladder spans retrace height keys at '+hz+' Hz',()=>{
 const s=createState(21,'cycle');
 const spans=[...access({hatch:1,chain:1,wind:390}),...([13,19,20].flatMap(id=>createState(id,'cycle').level.ladders))];
 for(const l of spans)for(const h of s.heroes){
  s.level={...s.level,ladders:[l]};s.active=h.id;
  Object.assign(h,{x:l.x,y:l.bottom-44,ground:true});
  const pull=input=>{
   const p=planClimb(s,h,input,1/hz);
   assert.ok(p);
   finishClimb(s,h,p.x,p.y,input);
   assert.equal(h.rungOrigin,l.top);
   assert.equal(h.rungBottom,l.bottom);
   const painted={...h,y:Math.round(h.y/2)*2,form:h.id};
   registerGuestClimb(painted);
   assert.ok(painted.y+44>=l.top&&painted.y+44<=l.bottom);
   return rungFrame(h,h.y+44,h.id===2?8:4);
  };
  const keys=[];
  for(let i=0;i<Math.floor((l.bottom-l.top)*hz/150);i++){
   const key=pull({up:true});
   assert.ok(Number.isInteger(key)&&key>=0&&key<(h.id===2?8:4));
   keys.push(key);
  }
  assert.equal(pull({}),keys.at(-1));
  for(let i=keys.length-2;i>=0;i--)assert.equal(pull({down:true}),keys[i]);
 }
});
test('actual lower garden climbs never request a missing atlas column',()=>{
 for(const x of [1990,3008,3830,4540])for(const actor of [0,1,2]){
  const s=createState(21,'cycle'),h=s.heroes[actor];
  if(x===4540)s.machine.hatch=1;
  s.active=actor;
  Object.assign(h,{x,y:(x>3500?580:1390)-44,ground:true});
  const keys=new Set();
  for(let t=0;t<100;t++){
   step(s,{up:true},1/120);
   assert.ok(h.climbing&&h.form===actor,x+' '+actor+' '+t);
   keys.add(guestPose(h).frame);
  }
  assert.equal(keys.size,actor===2?8:4);
 }
});
test('still and moving scoop passengers only animate their own steps',()=>{
 const s=createState(13,'cycle'),h=s.heroes[0],p=scoop(s.machine,2);
 s.active=0;
 Object.assign(h,{scoop:2,x:p.x,y:p.y-44,walk:3,ground:true,form:0});
 step(s,{},1/120);assert.equal(h.walk,3);
 for(let t=0;t<20;t++)step(s,{right:true},1/120);
 assert.ok(h.walk>3&&h.scoop===2);
});
test('walk keys follow distance, airtime loops and jobs do not share digging poses',()=>{
 assert.equal(stride({walk:80/9},80,4),0);
 assert.equal(guestPose({id:2,block:true,ground:true}).action,'block');
 assert.equal(guestPose({id:2,float:true,tool:.56}).action,'float');
 assert.equal(guestPose({id:0,airTime:1}).frame,2);
 assert.equal(guestPose({id:1,ground:false,vy:160}).frame,7);
});
test('samurai attack resolves even without an orchard tool update',()=>{
 const s=createState(20,'cycle'),h=s.heroes[1];s.active=1;
 h.form=1;
 prepareTravellers(s,{action:true},1/120,orchard);
 assert.equal(guestPose(h).action,'strike');
 for(let t=0;t<70;t++)prepareTravellers(s,{},1/120,orchard);
 assert.notEqual(guestPose(h).action,'strike');
});
