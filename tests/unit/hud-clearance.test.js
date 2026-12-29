import test from 'node:test';
import assert from 'node:assert/strict';
import {hudAreas,hudOverlap,createHudClearance} from '../../src/app/hud-clearance.js';
import {cameraTarget} from '../../src/render/view-camera.js';

test('framing keeps linked endpoints in view without restricting manual look',()=>{
 const actor={x:2240,y:330},view={width:768,height:395};
 const level={worldWidth:4900,worldBottom:1800,frameY:[54,448]};
 for(const y of [330,252,198,330]){
  const top=cameraTarget({...actor,y},view,level).y;
  assert.ok(top<=54&&top+view.height>=448);
 }
 assert.ok(cameraTarget(actor,view,level,1).y>68);
 assert.ok(cameraTarget(actor,{...view,height:300},level).y>68);
});

test('shared actor clearance covers the raised umbrella, items and doorway',()=>{
 const h={x:500,y:280,float:true,form:2},s={items:[{x:220,y:300}],level:{exit:{x:960,y:360}}};
 const areas=hudAreas(s,[h],{});
 for(const x of [500,220,960])assert.ok(hudOverlap({x,y:x===500?164:300,w:16,h:12},areas));
 assert.ok(!hudOverlap({x:700,y:120,w:90,h:80},areas));
});

test('HUD projection uses both axes, invalidates on resize, and releases with hysteresis',t=>{
 let left=100,readCount=0,resize;
 const active=new Set();
 const node={getBoundingClientRect(){readCount++;return {left,top:100,width:50,height:20}},
  classList:{contains:k=>active.has(k),toggle:(k,on)=>on?active.add(k):active.delete(k)}};
 for(const [k,v] of Object.entries({
  ResizeObserver:class{constructor(fn){resize=fn}observe(){}},
  window:{addEventListener(){}},document:{querySelectorAll:()=>[node],body:{classList:{contains:()=>false}}}
 })){
  const previous=globalThis[k];globalThis[k]=v;
  t.after(()=>{if(previous===undefined)delete globalThis[k];else globalThis[k]=previous});
 }
 const update=createHudClearance({getBoundingClientRect:()=>({left:50,top:50,width:800,height:400})});
 for(const zoom of [1,1.5,2]){
  const view={width:1600/zoom,height:800/zoom};
  const sample=dx=>update(view,420,80,[{x:420+200/zoom+dx,y:80+110/zoom,w:20,h:10}]);
  sample(-5);assert.ok(active.size);
  sample(8);assert.ok(active.size);
  sample(13);assert.equal(active.size,0);
 }
 assert.equal(readCount,1);
 left=700;resize();update({width:800,height:400},0,0,[{x:660,y:60,w:10,h:10}]);
 assert.equal(readCount,2);assert.ok(active.size);
});

test('portrait firing frame contains the archer and the target, wide views stay centered',()=>{
 const actor={x:2242,y:330},level={worldWidth:4700,worldBottom:1900,frameX:[2114,2270]};
 const phone=cameraTarget(actor,{width:183,height:395},level);
 assert.ok(phone.x<=2114&&phone.x+183>=2270);
 assert.equal(cameraTarget(actor,{width:768,height:395},level).x,1858);
});
