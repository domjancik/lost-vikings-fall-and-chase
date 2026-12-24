import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {recoverPlane} from '../../tools/art/scene/recover-plane.mjs';

function stripes(line){
 const width=line.length;
 return {width,height:width,data:Buffer.from(Array(width).fill(line.flat()).flat())};
}
const gray=v=>[v,v,v,255];

test('fractional source coverage is symmetric and preserves slow ramps',()=>{
 const line=[10,20,30,40,50,60,70,80].map(gray);
 const render=stops=>[...recoverPlane(stripes(stops),5,5).data].filter((_,i)=>i<20&&i%4===0);
 const result=render(line);
 assert.deepEqual(result,render([...line].reverse()).reverse());
 assert.deepEqual(result.slice(1,4),[29,45,61]);
 const native=stripes(line);
 assert.deepEqual(recoverPlane(native,8,8),native);
 assert.throws(()=>recoverPlane(native,5,4),/uniform/);
});

test('a sharp edge keeps source colors and a keyed gap cannot stain the roof',()=>{
 const gold=[255,174,28,255],navy=[5,17,53,255],key=[255,0,255,0];
 for(const bg of [key,navy]){
  const source=stripes([bg,bg,bg,bg,gold,gold,gold,gold]);
  const {data}=recoverPlane(source,5,5);
  for(let i=0;i<data.length;i+=4){
   const color=[...data.subarray(i,i+4)];
   if(color[3])assert.ok([gold,navy].some(c=>c.every((v,j)=>v===color[j])));
  }
  assert.deepEqual([...data.subarray(16,20)],gold);
  assert.equal(data[3],bg[3]);
 }
});

test('both spires and every visible roof pixel connect to the skyline base',()=>{
 const {data,width,height}=PNG.sync.read(readFileSync('assets/nightshift/middle.png'));
 assert.deepEqual([width,height],[960,270]);
 const mask=Uint8Array.from({length:width*height},(_,i)=>data[i*4+3]);
 const stack=[];
 for(let i=mask.length-width;i<mask.length;i++)if(mask[i])stack.push(i);
 assert.ok(stack.length);
 while(stack.length){
  const i=stack.pop();
  if(!mask[i])continue;
  mask[i]=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(i%width+dx<0||i%width+dx>=width)continue;
   const j=i+dy*width+dx;
   if(mask[j])stack.push(j);
  }
 }
 assert.equal(mask.findIndex(Boolean),-1);
 assert.ok(data[4*(10*width+854)+3]&&data[4*(90*width+826)+3]);
});
