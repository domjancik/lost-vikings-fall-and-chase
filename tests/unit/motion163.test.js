import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {REVIEW_SHEETS} from '../browser/review-skin.mjs';
function sprite(path){
 const a=PNG.sync.read(fs.readFileSync(path));
 assert.equal(a.width,640);
 return (n,x,y)=>a.data.readUInt32BE(((Math.floor(n/8)*80+y)*640+n%8*80+x)*4);
}
// Historical checks require 163's exact pasted colours. See motion165 for generated poses.
const [erik,baleog,olaf]=REVIEW_SHEETS.map(path=>sprite(path.replace(/vikings(168|173)/,'vikings163')));
function rigid(p,poses,x0,y0,x1,y1){
 for(const [n,dx,dy] of poses)
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)
   assert.equal(p(n,x+dx,y+dy),p(8,x,y),'head drift '+[n,x,y]);
}
const slash=[[-2,1],[-3,1],[1,1],[6,3],[6,4],[2,2]];
test('Baleog visor, nose, eyes and beard move as one through idle, gait and slash',()=>{
 rigid(baleog,[
  ...[0,-1,-1,0].map((dy,i)=>[8+i,0,dy]),
  ...[1,1,0,0,1,1,0,0].map((dy,i)=>[i,1,dy]),
  ...slash.map(([x,y],i)=>[26+i,x,y])
 ],37,37,45,46);
});
test('Erik visor and eyes stay registered to his cheeks through walk and idle',()=>{
 rigid(erik,[[9,0,0],[10,0,-1],[11,0,0],...[2,2,3,3,3,3,2,2].map((x,i)=>[i,x,i%4<2?1:0])],38,37,46,46);
});
test('Olaf keeps his face under a fixed deck with both arms reaching it',()=>{
 for(const base of [0,26]){
  rigid(olaf,[0,1,1,0,0,-1,-1,0].map((x,i)=>[base+i,x,[0,1,0,-1][i%4]]),40,37,45,46);
 }
 for(const n of [26,27,28,29,30,31,32,33,34,35,36,37,44,56,57,58,59,60,61,62,63]){
  for(let x=28;x<53;x++)for(let y=26;y<=31;y++)assert.equal(olaf(n,x,y),olaf(26,x,y));
  for(let y=32;y<=43;y++)for(const start of [28,45])
   assert.ok(Array.from({length:8},(_,i)=>olaf(n,start+i,y)).filter(Boolean).length>=2,'arm gap '+[n,y,start]);
 }
});
test('grounded gait and attack soles stay at the game contact row',()=>{
 for(const p of [erik,baleog,olaf])for(const n of [...Array(12).keys(),...(p===erik?[]:[26,27,28,29,30,31])]){
  let base=0;
  for(let y=0;y<80;y++)for(let x=0;x<80;x++)if((p(n,x,y)&255)===255)base=y+1;
  assert.equal(base,70,'ground contact '+[n]);
 }
});
test('slash shifts hips, extends stance and returns, independent of weapon and trail',()=>{
 const stance=[],legs=new Set(),hips=[];
 for(let n=26;n<=31;n++){
  const foot=[],belt=[],lower=[];let blade=0;
  for(let y=24;y<70;y++)for(let x=15;x<80;x++){
   const c=baleog(n,x,y);
   if((c&255)!==255)continue;
   if(y===69)foot.push(x);
   if(y>=61&&x<=55)lower.push(x+80*y);
   if(y===54+slash[n-26][1]&&x>=34&&x<=45&&c===0xffca69ff)belt.push(x);
   if(c===0xd4ecf2ff)blade++;
  }
  assert.ok(blade>=8,'lost sword edge '+n);
  stance.push(Math.max(...foot)-Math.min(...foot));
  legs.add(lower.join(','));
  hips.push(belt[0]);
 }
 assert.ok(legs.size>=5);
 assert.ok(stance[3]>stance[0]+3&&stance[4]>stance[5]);
 assert.ok(hips[1]<hips[0]&&hips[3]>=hips[1]+5&&hips[5]<hips[4],JSON.stringify(hips));
});
test('the new attack keeps one opaque blade and fading edge separate from the body',()=>{
 const wake=[];
 for(let n=26;n<32;n++){
  let area=0,alpha=0;
  for(let y=0;y<80;y++)for(let x=0;x<80;x++){
   const c=baleog(n,x,y);
   if([0x425267ff,0x859faeff,0xd4ecf2ff].includes(c)){
    area++;
    assert.ok(x>=45&&x<=77);
   }
   if(c%256&&c%256<255)alpha+=c%256;
  }
  assert.ok(area>=23&&area<=35,'attack steel '+n+' '+area);
  wake.push(alpha);
 }
 assert.deepEqual(wake.slice(0,2),[0,0]);
 assert.ok(wake[2]>0&&wake[2]<wake[3]&&wake[3]>wake[4]&&wake[4]>wake[5]*4);
});
test('shield lowering retraces the complete raised body in reverse',()=>{
 for(let i=0;i<7;i++)for(let y=0;y<80;y++)for(let x=0;x<80;x++)
  assert.equal(olaf(38+i,x,y),olaf(45+i,x,y));
});
