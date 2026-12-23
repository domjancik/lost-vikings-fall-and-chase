import test from 'node:test';
import assert from 'node:assert/strict';
import {lineCharge,illuminatePipe} from '../../src/render/spark-optics.js';
import {sparkInput,flyArc} from '../../src/levels/nightshift/campaign.js';

test('heat projects onto either leg of a bend, including reversed conductors',()=>{
 for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI,.37]){
  const along=u=>lineCharge({x:30+u*Math.cos(angle),y:40+u*Math.sin(angle)},30,40,160,angle);
  assert.ok(Math.abs(along(87).u-87)<1e-6);
  assert.ok(along(87).power>.999);
  assert.ok(Math.abs(along(192).power-.25)<1e-6);
  assert.equal(along(-70),null);
 }
 assert.equal(lineCharge({x:0,y:0},160,0,200,0),null);
 assert.equal(lineCharge(null,0,0,100,0),null);
});
test('heated filaments stop at both cut ends',()=>{
 const c={globalAlpha:1,save(){},restore(){},createLinearGradient:()=>({addColorStop(){}}),
  fillRect(x,y,w){assert.ok(x>=0&&x+w<=218)}};
 for(const x of [-10,0,110,218,235])illuminatePipe(c,{x,y:0},0,0,218,0,1);
});
test('wake follows reversal, expires on stopping and clears on a missed arc',()=>{
 const p={x:0,y:0};
 for(let i=0;i<120;i++){
  const {step,dx}=sparkInput(p,i<101?{right:true}:{left:true},1/120);p.x+=dx*step;
 }
 assert.ok(p.trail.length<=18&&p.trail.some(a=>a.x>p.x)&&p.trail.some(a=>a.x<p.x));
 for(let i=0;i<40;i++)sparkInput(p,{},1/120);
 assert.ok(p.trail.every(a=>a.x===p.x));
 Object.assign(p,{flight:1,x:1450,y:0,vy:25});
 flyArc({machine:{spark:p},events:[],heroes:[]},0,0,1/120,0,1190,1390,1550,1768);
 assert.deepEqual(p.trail,[]);assert.equal(p.x,1370);
});

test('The spark accelerates and coasts to rest at each simulation rate',()=>{
 for(const hz of [30,60,120]){
  const p={x:0,y:0},dt=1/hz;
  const first=sparkInput(p,{right:true},dt);
  assert.ok(first.step>0&&first.step<310*dt);
  for(let i=0;i<hz;i++)sparkInput(p,{right:true},dt);
  const release=sparkInput(p,{},dt);
  assert.ok(release.dx===1&&release.step>0&&release.step<310*dt);
  for(let i=0;i<hz;i++)sparkInput(p,{},dt);
  assert.equal(p.speed,0);
 }
});
