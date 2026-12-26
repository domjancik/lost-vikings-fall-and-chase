import test from 'node:test';
import assert from 'node:assert/strict';
import {materials} from '../../tools/art/hybrid-palette.mjs';
import {paletteGlow,shadeCastoffs} from '../../src/render/palette-light.js';

const colors=new Set(materials.map(rgb=>rgb.join()));
function check(data){
 let count=0;
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  assert.equal(data[i+3],255);
  assert.ok(colors.has(data.slice(i,i+3).join()));
  count++;
 }
 assert.ok(count>0);
 return count;
}
test('lamp, fire, warning and bird halos only stamp native material colors',()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData({data}){assert.ok(check(data)<data.length/8)}
 })})};
 try{
  const ctx={save(){},restore(){},globalAlpha:1,drawImage(image,x,y,w,h){
   assert.equal(this.globalCompositeOperation,'source-over');
   assert.equal(this.imageSmoothingEnabled,false);
   assert.equal(w,2*image.width);assert.equal(h,2*image.height);
   assert.ok(!(x%2||y%2));
  }};
  for(const color of ['#00eeff','#ff812074','#bb49fd75','rgba(255,47,17,0.55)'])
   paletteGlow(ctx,23.1,46.7,104,color);
 }finally{globalThis.document=previous}
});
test('ladder shading leaves gaps untouched and only darkens the recess below the landing',()=>{
 const data=new Uint8ClampedArray(64*8).fill(255);
 data[3]=0;
 shadeCastoffs({canvas:{width:64,height:2},getImageData:()=>({data}),putImageData(){}},32,1);
 assert.equal(check(data),127);
 assert.ok(data[4*96]<data[4*32]);
 assert.equal(data[4*63],data[4*127]);
});
