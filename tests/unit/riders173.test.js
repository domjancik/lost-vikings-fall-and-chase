import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {finishClimb} from '../../src/core/movement.js';
import {climbKey} from '../../src/heroes/ladder-contacts.js';
import {cameraAxis} from '../../src/render/view-camera.js';
for(const hz of [60,120])for(const ids of [[0],[1],[0,1]]){
 test('ladder passengers '+ids+' at '+hz+' Hz retain their offsets through deck crossings and reversal',()=>{
  const s=createState(3,'cycle'),o=s.heroes[2];
  s.active=2;
  Object.assign(o,{x:412,y:950,ground:true,shield:true,shieldUp:true,shieldPose:1});
  for(const i of ids)Object.assign(s.heroes[i],{x:412+(i?12:-12),y:870,ground:true,support:2});
  for(const input of [{up:true},{},{down:true},{up:true},{down:true}]){
   for(let j=0;j<hz*2;j++){
    step(s,input,1/hz);
    assert.equal(o.support,'ladder');
    for(const i of ids){
     const h=s.heroes[i];
     assert.equal(h.support,2);assert.equal(h.x-o.x,i?12:-12);
     assert.equal(h.y+44,o.y-36);
    }
   }
  }
  if(ids.includes(0)){
   s.active=0;step(s,{jump:true},1/hz);
   assert.notEqual(s.heroes[0].support,2);
  }
 });
}
test('ladder pulls and reversals leave the camera on the smooth motion path',()=>{
 for(const hz of [60,90,120,144])for(const alpha of [0,.25,.5,.75,1]){
  let y=650,prevCamera,prevGrip,pulls=0;
  for(const direction of [-1,0,1])for(let i=0;i<hz;i++){
   const prev=y;y+=direction*150/hz;
   const sample=prev+(y-prev)*alpha,grip=climbKey(sample,380,2,true);
   const camera=cameraAxis(sample-221.4,0,1000);
   if(prevCamera!==undefined){
    const shift=camera-prevCamera;
    assert.ok(Math.abs(shift)<=2*Math.ceil(75/hz));
    if(direction)assert.ok(shift*direction>=0);
    else if(i>0)assert.equal(shift,0);
    if(grip.y!==prevGrip)pulls++;
   }
   assert.ok(Math.abs(camera-(sample-221.4))<=1);
   prevCamera=camera;prevGrip=grip.y;
  }
  assert.ok(pulls>18);
 }
});

test('ascending shield collects a grounded rider between ladder ticks',()=>{
 const s=createState(3,'cycle'),[e,b,o]=s.heroes;
 s.active=2;
 Object.assign(o,{x:412,y:737,prevY:737,shieldUp:true});
 Object.assign(b,{x:420,y:656,ground:true});
 Object.assign(e,{x:500,y:656,ground:true});
 finishClimb(s,o,412,734.5,{up:true});
 assert.equal(b.support,2);
 assert.equal(b.y+44,698.5);
 assert.notEqual(e.support,2);
});
