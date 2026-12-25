import test from 'node:test';
import assert from 'node:assert/strict';
import {drawHeat,heatGeometry} from '../../src/render/heat.js';
import {drawProjectile} from '../../src/render/environment-animation.js';

test('plumes stay on native rows, pin the wick and keep their phase when cropped',()=>{
 const bounds={x:70,y:60,w:18,h:44},view={x:0,y:0,width:200,height:200};
 for(let frame=0;frame<120;frame++){
  const time=frame/12;
  const full=heatGeometry(bounds,view,time,2);
  assert.deepEqual(full,heatGeometry(bounds,view,time+.04,2));
  const crop=heatGeometry(bounds,{...view,x:73,y:71},time,2);
  const at=(region,y)=>region.strips.find(s=>s.y<=y&&s.y+s.h>y)?.offset??0;
  for(const s of full.strips){
   assert.equal(Math.abs(s.offset),2);
   assert.equal(s.h%2,0);
   assert.ok(s.y>=60&&s.y+s.h<=102);
  }
  for(let y=72;y<104;y+=2)assert.equal(at(full,y),at(crop,y));
 }
});

test('a moving fireball and its reflection refract, ordinary shots never do',t=>{
 const copies=[],rects=[];
 const old=globalThis.document;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
 globalThis.document={createElement:()=>({getContext:()=>({clearRect(){},drawImage(...a){copies.push(a)}})})};
 const c={canvas:{width:300,height:200},getTransform:()=>({a:.5,d:.5,e:-50,f:-25}),
  drawImage(){},save(){},restore(){},translate(){},rotate(){},fillRect(...a){rects.push(a)}};
 for(const kind of ['spark','bolt','ghost'])drawProjectile(c,{kind,x:140,y:120,v:200},1,1);
 assert.equal(copies.length,0);
 rects.length=0;
 for(const [kind,v] of [['fire',-200],['forge-fire',200]]){
  drawProjectile(c,{kind,prevX:140,x:200,y:120,v},.5,1);
  assert.equal(copies.at(-1)[1],(170-Math.sign(v)*6-14)/2-50);
 }
 assert.equal(copies.length,2);
 for(const rect of rects)for(const v of rect)assert.equal(Math.abs(v%2),0);
 assert.equal(drawHeat(c,1,1000,100,14,42),null);
 assert.equal(drawHeat(c,1,140,120,14,42,1,0),null);
 assert.equal(copies.length,2);
});
