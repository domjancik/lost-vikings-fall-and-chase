import test from 'node:test';
import assert from 'node:assert/strict';
import {worldVisibility} from '../../src/render/world-visibility.js';

test('visibility captures the world transform once and conservatively includes native edges',()=>{
 const t={a:.5,d:.5,b:0,c:0,e:-200,f:-100};
 const ctx={canvas:{width:300,height:200},getTransform:()=>t};
 const visible=worldVisibility(ctx);
 t.e=0;
 t.f=0;
 assert.ok(visible(398,198,1,1));
 assert.ok(visible(1001,601,1,1));
 assert.ok(visible(0,0,1500,1000));
 for(const [x,y] of [[0,300],[500,0],[1002,300],[500,602]])assert.equal(visible(x,y,32,32),false);
 assert.ok(worldVisibility(ctx)(0,0,32,32));
 t.b=1;
 assert.ok(worldVisibility(ctx)(-1000,-1000,10,10));
});

test('surface reuses geometry without stale clips after a move, resize or atlas load',async()=>{
 const previous=globalThis.Image;
 let image;
 globalThis.Image=class{constructor(){image=this}addEventListener(){}};
 try{
  const {drawTerrainSurface,drawTerrain}=await import('../../src/render/terrain-render.js');
  let events=[];
  const ctx={save(){},restore(){},clip(){},beginPath(){},rect(...a){events.push(a)},fillRect(){},drawImage(_, ...a){events.push([this.globalAlpha,...a])}};
  const surface={x:30,y:60,w:320};
  const draw=(h,visible=()=>true)=>drawTerrainSurface(ctx,surface,h,5,visible);
  draw(48,()=>false);
  assert.deepEqual(events,[]);
  draw(48);
  assert.deepEqual(events,[[30,60,320,48]]);
  Object.assign(image,{naturalWidth:256,complete:true});
  for(const [x,y,w,h] of [[30,60,320,48],[30,60,320,64],[30,60,128,64],[30,48,128,64],[100,48,128,64]]){
   Object.assign(surface,{x,y,w});
   events=[];
   draw(h);
   const cached=events;
   assert.ok(cached.length>1);
   events=[];
   drawTerrain(ctx,{campaign:'story',round:5},x,y,w,h);
   assert.deepEqual(cached,events);
  }
 }finally{
  if(previous===undefined)delete globalThis.Image;
  else globalThis.Image=previous;
 }
});
