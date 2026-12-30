import test from 'node:test';
import assert from 'node:assert/strict';
import {materials} from '../../tools/art/hybrid-palette.mjs';
import {readFileSync} from 'node:fs';
import {drawContactShadow,paletteGlow,shadeCastoffs} from '../../src/render/palette-light.js';

test('contact shadows move in whole texels and thin out with height',()=>{
 function sample(x,radius,opacity){
  const dots=[];
  drawContactShadow({fillRect(u,v,w,h){
   assert.equal(this.fillStyle,'#07080f');
   assert.deepEqual([u%2,v%2,w,h],[0,0,2,2]);
   assert.ok(Math.abs(v-100)<=2);
   dots.push([u-x,v]);
  }},{x,y:100,radius,opacity});
  return dots;
 }
 const planted=sample(60,17,.34),high=sample(60,7,.12);
 assert.deepEqual(planted,sample(62,17,.34));
 assert.ok(high.length>0&&high.length<planted.length);
});

test('shipped renderers reserve radial gradients for glass, visibility masks and the clipped gate interior',()=>{
 const {modules}=JSON.parse(readFileSync('config/release-manifest.json'));
 const allowed=new Set(['src/levels/chair/glass.js','src/levels/nursery/glass.js',
  'src/levels/pub/render.js','src/levels/sewer/render.js','src/campaigns/machines/cycle-gate.js']);
 for(const {source} of modules){
  const code=readFileSync(source,'utf8');
  assert.doesNotMatch(code,/\.shadowBlur\s*=|\.filter\s*=\s*['"]blur\(/,source);
  assert.ok((code.match(/\.createRadialGradient\s*\(/g)?.length??0)<=Number(allowed.has(source)),source);
 }
});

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
