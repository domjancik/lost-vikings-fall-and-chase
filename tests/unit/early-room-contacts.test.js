import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from '../../src/core/engine.js';
import {seekStage} from '../../src/app/debug-stages.js';
import {dialogueLayout} from '../../src/levels/pub/dialogue.js';
import {railPoint} from '../../src/levels/momentum/campaign.js';
import {clockRail} from '../../src/levels/clockwork/campaign.js';

test('the serving line clears all three cups while still pointing to Hakon',async()=>{
 const {state:s}=await seekStage(11,6);
 const {anchor}=dialogueLayout(s,{x:1000},{width:780});
 assert.equal(anchor.x,s.machine.dialogue.x);
 assert.equal(s.machine.cups.mode,'serving');
 assert.ok(anchor.y<=s.machine.cups.from.y-36-16);
});

test('installed chain segments and curved rails maintain native registration',async t=>{
 const {Image,document}=globalThis;
 t.after(()=>Object.assign(globalThis,{Image,document}));
 const segments=[],rails=[],posts=[];
 const ctx=new Proxy({
  translate(x,y){posts.push([x,y-16]);}, // connection tiles pivot at their centre
  drawImage(image,...args){
   if(image.src?.includes('clockwork69/machine')&&args[0]===96)segments.push(args);
  }
 },{get:(obj,k)=>obj[k]??(()=>{})});
 globalThis.Image=class extends EventTarget{complete=true;naturalWidth=384;naturalHeight=208;};
 globalThis.document={createElement:()=>({getContext(){
  if(this.width!==1700)return ctx;
  const rail=[];
  rails.push(rail);
  return Object.create(ctx,{translate:{value:(x,y)=>rail.push([x,y])}});
 }})};
 const {drawClockworkWorld}=await import('../../src/levels/clockwork/render.js');
 const {drawMomentumWorld}=await import('../../src/levels/momentum/render.js');
 const camera={x:0,y:0},view={width:1120,height:576},clock=createState(3,'cycle');
 clock.machine.chainCut=true;clock.machine.cutAt=0;clock.time=1;
 drawClockworkWorld(ctx,clock,camera,view);
 const [upper,lower]=segments;
 assert.equal(upper[1]+upper[3],162);
 assert.equal(lower[1],162);
 assert.equal(lower[5]+(197-lower[1])*2,650); // exclusive material row on the shelf
 for(const x of [720,880,1040,1220,1400,1600])
  assert.ok(posts.some(([p,y])=>p===x&&Math.abs(y-clockRail(x).y-10)<=1));
 posts.length=0;
 drawMomentumWorld(ctx,createState(2,'cycle'),camera,view);
 for(const x of [600,800,1040,1300,1550,1780])
  assert.ok(posts.some(([p,y])=>p===x&&Math.abs(y-railPoint(x,'upper').y-4)<=1));
 assert.equal(rails.length,2);
 for(const rail of rails){
  const branch=rail[0][0]*2===480?'upper':'lower';
  for(const [x,y] of rail){
   const surface=y*2-6;
   assert.ok(Math.abs(surface+2-railPoint(2*x,branch).y)<=1);
  }
 }
});
