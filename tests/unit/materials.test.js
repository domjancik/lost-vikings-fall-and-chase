import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createState} from '../../src/core/engine.js';
import {createSoundEvents} from '../../src/audio/audio-events.js';
import {footMaterial,beginPrintFrame,printing,printMix} from '../../src/audio/materials.js';
import {createFallFoley,clips} from '../../src/audio/fall-sfx.js';

test('contact overrides floor, including wet areas, shield, moving and magnetic supports',()=>{
 const s=createState(10,'cycle'),h=s.heroes[0];
 Object.assign(h,{x:700,y:716});
 assert.equal(footMaterial(s,h),'boot');
 h.x=2800;assert.equal(footMaterial(s,h),'wet');
 h.support='winch';assert.equal(footMaterial(s,h),'iron');
 h.support=2;assert.equal(footMaterial(s,h),'plank');
 h.underwater=true;assert.equal(footMaterial(s,h),'wet');
 for(const [id,expected] of [[11,'plank'],[7,'iron'],[8,'iron'],[9,'iron'],[13,'dirt']]){
  const room=createState(id,'cycle');
  assert.equal(footMaterial(room,{x:880,y:id===13?750:1256}),expected);
 }
});

test('shared spark states sound once on each edge in both rooms',()=>{
 for(const id of [19,20]){
  const s=createState(id,'cycle'),m=s.machine,read=createSoundEvents();
  const tick=()=>{s.time+=1/120;return read(s).map(e=>e.name).filter(n=>n.startsWith('spark')&&n!=='sparkFlow')};
  tick();
  m.spark={x:500,y:600};assert.deepEqual(tick(),['sparkBurst']);assert.deepEqual(tick(),[]);
  m.spark.flight=1;assert.deepEqual(tick(),['sparkArc']);assert.deepEqual(tick(),[]);
  for(let i=0;i<60;i++){
   s.time+=1/120;
   assert.ok(!read(s).some(e=>e.name==='sparkFlow'));
  }
  m.spark.flight=0;assert.deepEqual(tick(),['sparkLand']);
  m.spark.flight=-1;tick();m.spark.flight=0;m.sound={name:'reflect'};assert.deepEqual(tick(),['sparkMiss']);
  m.routing=true;assert.deepEqual(tick(),['sparkLink']);
  m.build=.1;assert.deepEqual(tick(),['sparkRebuild']);assert.deepEqual(tick(),[]);
  m.spark=null;assert.deepEqual(tick(),['sparkReturn']);assert.deepEqual(tick(),[]);
 }
});

test('printing shares one positioned sound and clears each frame',()=>{
 const c={canvas:{width:500,height:300},getTransform:()=>({a:1,b:0,c:0,d:1,e:-500,f:0})};
 beginPrintFrame(c,true);printing(c,200,40,.5);assert.equal(printMix(c),null);
 printing(c,625,40,.5);printing(c,875,40,.5);
 assert.deepEqual(printMix(c),{pan:0,volume:.5,id:'visible'});
 beginPrintFrame(c,false);printing(c,625,40,.5);assert.equal(printMix(c),null);
});

test('motor pulses extend a single looping voice and expire without a stop event',async t=>{
 t.mock.method(globalThis,'fetch',async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}));
 const param=()=>({setTargetAtTime(){},cancelScheduledValues(){}});
 const node=()=>({connect(){},disconnect(){},start(...args){this.startArgs=args},stop(time){this.stopAt=time},pan:param(),gain:param(),playbackRate:param()});
 const ctx={currentTime:0,decodeAudioData:async()=>({}),createBufferSource:node,createGain:node,createStereoPanner:node};
 const bank=createFallFoley();bank.prepare(ctx);await new Promise(resolve=>setImmediate(resolve));
 for(const key of ['ironL','ironR'])assert.deepEqual(bank.play(ctx,{},'step',{material:'iron'}).nodes[0].startArgs,[0,...clips[key]]);
 const v=bank.play(ctx,{},'cart'),source=v.nodes[0];
 assert.equal(source.loop,true);
 for(let i=0;i<20;i++){
  ctx.currentTime+=.55;
  assert.equal(bank.play(ctx,{},'cart'),v);
  assert.ok(source.stopAt>ctx.currentTime+.55);
 }
 ctx.currentTime=source.stopAt+.01;
 assert.notEqual(bank.play(ctx,{},'cart'),v);
 const bed=bank.play(ctx,{},'orbWork',{id:2120});
 assert.equal(bank.play(ctx,{},'orbWork',{id:'visible'}),bed);
 bank.stopLoops();
});
