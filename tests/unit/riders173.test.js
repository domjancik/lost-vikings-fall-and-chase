import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {climbKey} from '../../src/heroes/ladder-contacts.js';
import {trackingClimbY} from '../../src/render/view-camera.js';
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
test('camera keeps every held ladder key fixed on screen at cruising speed',()=>{
 for(const sign of [-1,1])for(const alpha of [0,.25,.5,.75,1]){
  const ys=new Set();
  for(let i=0;i<120;i++){
   const y=650+sign*i*1.25,prevY=y-sign*1.25,p=prevY+(y-prevY)*alpha;
   const grip=climbKey(p,380,2,true);
   const camera=trackingClimbY(p-221.4,{y,prevY},{y:grip.y,ladderContact:grip},0,1000,alpha);
   ys.add(grip.y-camera);
  }
  assert.equal(ys.size,1);
 }
});
