import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PNG} from 'pngjs';
function atlas(name){
 const a=PNG.sync.read(fs.readFileSync('assets/vikings158/'+name+'.png'));
 return (n,x,y)=>a.data.readUInt32BE(((Math.floor(n/8)*80+y)*a.width+n%8*80+x)*4);
}
test('Erik rigid helmet is identical relative to his brow in all eight strides',()=>{
 const p=atlas('erik-native');
 for(const [n,[x,y]] of [[41,44],[42,44],[43,42],[42,42],[42,43],[42,44],[42,42],[41,43]].entries())
  for(let j=-13;j<0;j++)for(let i=-10;i<=10;i++)assert.equal(p(n,x+i,y+j),p(0,41+i,44+j));
});
test('the slash has a single forward blade with a continuous spine',()=>{
 const p=atlas('baleog-native');
 for(let n=26;n<32;n++){
  const line=[];
  for(let y=26;y<69;y++)for(let x=17;x<73;x++)if(p(n,x,y)===0xd4ecf2ff)line.push([x,y]);
  assert.ok(line.length>=8&&line.every(([x])=>x>=46));
  for(const [x,y] of line)assert.ok(line.some(([u,v])=>Math.max(Math.abs(x-u),Math.abs(y-v))===1));
 }
});
for(const name of ['erik','baleog','olaf'])test(name+' climbing hands clear the helmet on all six exposures and in between',()=>{
 const p=atlas(name+'-climb');
 for(const base of name==='olaf'?[0,32]:[0]){
  const poses=new Set();
  for(let i=0;i<26;i++){
   const key=[0,4,9,13,17,22,26][Math.round(i*6/26)]%26;
   const left=key<13, r=key%13;
   const free=(left?49:30)+(r?(left?2:-2):0);
   poses.add(free+','+r);
   assert.equal(p(base+i,free,32+r),0xffc889ff);
   for(let y=31;y<44;y++)for(let x=33;x<=46;x++)assert.notEqual(p(base+i,x,y),0xffc889ff);
  }
  assert.equal(poses.size,6);
 }
});
