import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {sewerOccluders} from '../../src/levels/sewer/light.js';
import {remoteView} from '../../src/render/mechanism-inset.js';
import {followMechanism} from '../../src/campaigns/machines/cycle-reveals.js';

function outlet(){
 const s=createState(10,'cycle');
 s.machine.lurkers=[];
 Object.assign(s.machine.hatch,{open:true,pose:1});
 return s;
}

test('the rope keeps the actual cut height and releases one synchronized, braked stroke',()=>{
 for(const hz of [60,120]){
  const s=outlet(),{rope,gates}=s.machine;
  s.shots.push({kind:'arrow',x:2128,y:716,vx:580,life:2});
  step(s,{},1/hz);
  assert.equal(rope.cut,true);
  assert.ok(Math.abs(rope.cutY-716)<1);
  const rates=[];
  for(let n=0;n<1.6*hz;n++){
   const before=rope.pose;
   step(s,{},1/hz);
   assert.equal(gates[0].pose,rope.pose);
   rates.push((rope.pose-before)*hz);
  }
  assert.ok(rates.every(v=>v>=0&&v<1));
  assert.ok(rates[0]<.025&&rates.at(-1)<.025&&Math.max(...rates)>.9);
  step(s,{},1/hz);
  assert.equal(rope.pose,1);
 }
});

test('the moving tread carries actual foot contact on either approach and leaves a near miss below',()=>{
 for(const x of [2144,2146,2160,2240,2280]){
  const s=outlet(),h=s.heroes[0];
  Object.assign(h,{x,y:716,vy:0,ground:true});
  s.machine.rope.cut=true;
  for(let n=0;n<210;n++){
   step(s,{},1/120);
   const deck=sewerOccluders(s).find(a=>a.kind==='landing');
   assert.ok(Math.abs(h.y+44-(x===2144?760:deck.y))<.01,'foot at '+x);
  }
 }
});

test('the outlet reveal keeps the counterweight clear of the inset bearing and the phone picker',()=>{
 const s=outlet();
 s.shots.push({kind:'arrow',x:2128,y:736,vx:580,life:2});
 step(s,{},1/120);
 const phone={width:1140,height:527,mobile:true,uiScale:390/527};
 const {focus}=remoteView(s,{x:1350,y:438},phone,followMechanism);
 assert.ok(focus.x<=2300&&focus.x+focus.width-44>=2452);
 assert.ok(focus.y<=580&&focus.y+focus.height>=760);
 assert.equal(remoteView(s,{x:1800,y:438},phone,followMechanism),undefined);
});
