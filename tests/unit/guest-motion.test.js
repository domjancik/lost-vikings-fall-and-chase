import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {guestPose,rungFrame,stride} from '../../src/levels/echo/poses.js';
import {prepareTravellers,orchard} from '../../src/levels/echo/travellers.js';
import {scoop} from '../../src/levels/orchard/campaign.js';
import {planClimb} from '../../src/core/ladder-context.js';
import {finishClimb} from '../../src/core/movement.js';
import {access} from '../../src/levels/overload/foundry.js';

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
