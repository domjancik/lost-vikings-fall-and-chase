import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PNG} from 'pngjs';
function atlas(name){
 const a=PNG.sync.read(fs.readFileSync('assets/vikings159/'+name+'.png'));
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
test('Baleog fist retains knuckles and thumb through the entire forward swing',()=>{
 const p=atlas('baleog-native');
 for(const [n,[x,y]]of [[31,53],[32,54],[34,53],[37,52],[38,51],[36,52],[34,52],[32,53]].entries()){
  assert.equal(p(n,x,y+1),0xffc478ff);
  assert.equal(p(n,x+1,y+1),0xffe6a6ff);
  assert.equal(p(n,x+2,y+1),0xe68c50ff);
  for(let j=y-4;j<=y+2;j++)assert.ok(p(n,x,j));
 }
});
for(const name of ['erik','baleog','olaf'])test(name+' rear helmet occludes reaching hands and leg width holds through the stride',()=>{
 const p=atlas(name+'-climb');
 const raw=PNG.sync.read(fs.readFileSync('assets/vikings156/'+name+'-native.png'));
 for(const base of name==='olaf'?[0,32]:[0]){
  let covered=0;
  for(let i=0;i<26;i++){
   const key=[0,4,9,13,17,22,26][Math.round(i*6/26)]%26;
   const roll=Math.round(Math.sin((key+5)*Math.PI/13));
   const free=key<13?46:33;
   for(let y=36;y<=40;y++)for(let x=33;x<=47;x++){
    const pixel=raw.data.readUInt32BE(((80+y)*raw.width+480+x)*4);
    if(!pixel)continue;
    assert.equal(p(base+i,x+roll,y),pixel);
    if(Math.abs(x+roll-free)<=2&&Math.abs(y-33-key%13)<=2)covered++;
   }
   for(const x of [35,44]){
    const width=Array.from({length:9},(_,j)=>p(base+i,x+j-4,58)).filter(Boolean).length;
    assert.ok(width>=5,name+' '+i+' width '+width);
   }
  }
  assert.ok(covered>0);
 }
});
