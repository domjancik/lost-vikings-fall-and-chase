import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {plans,read,dir as previous} from '../../tools/art/vikings/poses165.mjs';
import {REVIEW_SHEETS} from '../browser/review-skin.mjs';
import {animationFor} from '../../src/heroes/sprite-render.js';
import {isBacking} from '../../tools/art/vikings/key166.mjs';
const dir='assets/vikings168';
const log=JSON.parse(fs.readFileSync(dir+'/registration.json'));
const pixel=(a,n,x,y)=>a.data.readUInt32BE(4*((Math.floor(n/(a.width/80))*80+y)*a.width+n%(a.width/80)*80+x));
const [erik,baleog,olaf]=REVIEW_SHEETS.map(p=>read(p.replace('vikings173','vikings168')));

test('every distinct pose comes directly from its full ImageGen cell plus logged pixel repairs',()=>{
 const sources={};
 for(const [key,records] of Object.entries(log)){
  const climb=key.endsWith('-ladder'),raised=key==='raised-ladder';
  const hero=raised?'olaf':key.split('-')[0].replace('4','');
  const source=climb?(hero==='olaf'?'shield':'armor'):key;
  const sourceSheet=sources[source]??=read((climb||hero==='olaf'?previous+'/'+source:'assets/vikings167/'+hero)+'-raw.png');
  const [cols,w,h]=climb?[8,44,52]:plans[hero];
  const sheet=read(dir+'/'+hero+(climb?'-climb':'-native')+'.png');
  const swim=hero==='erik'?read(dir+'/erik-swim-native.png'):null;
  assert.equal(records.length,climb?31:{erik:36,baleog:34,olaf:49}[hero]);
  for(const {i,n,dx,dy,ax,ay,phases,fixes} of records){
   const raw=key==='erik4'&&n<8?(sources.walk??=read(dir+'/erik-raw.png')):n>=64?(sources.pool??=read('assets/vikings167/swim-raw.png')):key==='baleog4'&&n>=8?(sources.retained??=read('assets/vikings166/baleog-raw.png')):sourceSheet;
   const cell=i+(climb&&(hero==='baleog'||raised)?32:0);
   const patches=new Map(fixes.map(([x,y,why,c])=>[x+80*y,c??0]));
   const strings=fixes.filter(f=>f[2]==='bowstring');
   assert.ok(strings.length===0||key==='baleog4'&&n>=32&&strings.length<=22);
   assert.ok(fixes.filter(f=>f[2]!=='bowstring'&&f[2]!=='pinhole').length<=12,key+' '+n);
   assert.ok(fixes.filter(f=>f[2]==='pinhole').length<=3);
   let opaque=0;
   for(let y=0;y<80;y++)for(let x=0;x<80;x++){
    let c=0;
    if(x>=dx&&x<dx+w&&y>=dy&&y<dy+h){
     const u=Math.floor((cell%cols+(x-dx+(ax+.5)/phases)/w)*raw.width/cols);
     const v=Math.floor((Math.floor(cell/cols)+(y-dy+(ay+.5)/phases)/h)*raw.height/cols);
     const offset=4*(u+v*raw.width),r=raw.data[offset],g=raw.data[offset+1],b=raw.data[offset+2];
     if(!(hero!=='olaf'?isBacking(raw,u,v):(g-r>30&&b-r>27&&Math.abs(g-b)<17)||(g-r>60&&b-r>60&&g>100)))c=raw.data.readUInt32BE(offset);
    }
    const expected=patches.get(x+80*y)??c;
    const actual=pixel(n>=64?swim:sheet,n%64+(raised?32:0),x,y);
    if(actual!==expected)assert.fail('unlogged edit '+[key,n,x,y]);
    if(actual)opaque++;
   }
   assert.ok(opaque>250,key+' '+n);
  }
 }
});
test('ground, shield rim and carrier plane stay fixed through the gait',()=>{
 for(const a of [erik,baleog,olaf])for(let n=0;n<12;n++){
  let base=0;
  for(let y=0;y<80;y++)for(let x=0;x<80;x++)if(pixel(a,n,x,y))base=y+1;
  assert.equal(base,70);
 }
 for(let n=0;n<12;n++){
  const ys=[],xs=[],deck=[];
  for(let y=0;y<80;y++)for(let x=0;x<80;x++){
   if(x>=54&&pixel(olaf,n,x,y)){ys.push(y);xs.push(x);}
   if(y<=30&&pixel(olaf,n+26,x,y)){assert.ok(y>=26);deck.push(x);}
  }
  assert.deepEqual([Math.min(...ys),Math.max(...ys),Math.max(...xs)],[41,63,62]);
  assert.deepEqual([Math.min(...deck),Math.max(...deck)],[28,52]);
  for(let x=32;x<=48;x++)assert.ok(pixel(olaf,n+26,x,30));
 }
 for(let n=38;n<=44;n++)for(let y=0;y<80;y++)for(let x=0;x<80;x++)assert.equal(pixel(olaf,n,x,y),pixel(olaf,n+7,x,y));
});
test('six 40 ms keys transfer the weight, extend the blade and recover',()=>{
 const width=[],hip=[],blade=[];
 for(let i=0;i<6;i++){
  const pose=animationFor({id:1,swing:.24-(i+.5)*.04});
  assert.equal(pose.pose,'sword');assert.equal(pose.frame,i);
  const feet=[],gold=[],steel=[];
  for(let y=20;y<73;y++)for(let x=5;x<80;x++){
   const c=pixel(baleog,26+i,x,y);if(!c)continue;
   const r=c>>>24,b=c>>8&255;
   if(y>=68)feet.push(x);
   if(x>32&&x<49&&y>=53&&y<=59&&r>215&&b<150)gold.push(x);
   if(x>=50&&b>=r&&b>=135)steel.push(x);
  }
  width.push(Math.max(...feet)-Math.min(...feet));
  hip.push(gold.reduce((s,x)=>s+x,0)/gold.length);
  blade.push(Math.max(...steel));
 }
 assert.ok(width[3]>width[0]+3&&width[4]>width[5]);
 assert.ok(hip[3]>hip[0]+5&&hip[5]<hip[4]);
 assert.ok(blade[3]>=72&&blade[4]>=72&&blade[5]<blade[4]);
});

import {createHash} from 'node:crypto';
test('loaded atlases match both independent reviews and contain no residual teal key',()=>{
 const gates=JSON.parse(fs.readFileSync(dir+'/visual-gates.json'));
 assert.equal(gates.artReview,'accepted');
 assert.equal(gates.motionReview,'accepted');
 assert.equal(Object.keys(gates.hashes).length,7);
 for(const [file,hash] of Object.entries(gates.hashes)){
  const path=dir+'/'+file;
  assert.equal(createHash('sha256').update(fs.readFileSync(path)).digest('hex'),hash);
  const {data}=read(path);
  for(let i=0;i<data.length;i+=4)if(data[i+3]&&data[i+1]-data[i]>83&&data[i+2]-data[i]>77&&data[i+1]>139&&data[i+2]-data[i+1]<14)assert.fail('background speck in '+file);
 }
});

test('both pupils face forward on every run and idle key',()=>{
 for(const [a,anchors,gap] of [
  [erik,[4344,4444,4543,4443,4444,4544,4443,4343,4243,4243,4242,4243],4],
  [baleog,[4042,4042,4041,4041,4042,4042,4041,4041,3941,3941,3941,3941],5]
 ])for(const [n,anchor] of anchors.entries()){
  const x=Math.floor(anchor/100);
  for(const y of [anchor%100,anchor%100+1]){
   for(const dx of [0,1,gap])assert.ok((pixel(a,n,x+dx,y)>>>24)>228);
   for(const dx of [2,gap+1])assert.ok((pixel(a,n,x+dx,y)>>>24)<42);
  }
 }
});
test('no isolated transparent pixel in the two re-keyed heroes',()=>{
 for(const name of ['erik-native','baleog-native','erik-climb','baleog-climb','erik-swim-native']){
  const a=read(dir+'/'+name+'.png');
  for(let n=0;n<a.width*a.height/6400;n++)for(let y=1;y<79;y++)for(let x=1;x<79;x++){
   if(!pixel(a,n,x,y)&&pixel(a,n,x-1,y)&&pixel(a,n,x+1,y)&&pixel(a,n,x,y-1)&&pixel(a,n,x,y+1))assert.fail([name,n,x,y].join(' '));
  }
 }
});
test('near boot sweeps back on the ground then comes forward above the far boot',()=>{
 const track=[];
 for(let n=0;n<8;n++){
  let sx=0,sy=0,count=0;
  for(let y=60;y<70;y++)for(let x=20;x<60;x++){
   const c=pixel(baleog,n,x,y);
   if((c>>>24)>170&&(c>>16&255)>96&&(c>>8&255)<115){sx+=x;sy+=y;count++;}
  }
  assert.ok(count>=4,'near cuff lost at key '+n);
  track.push([sx/count,sy/count]);
 }
 for(let n=1;n<=5;n++)assert.ok(track[n][0]<track[n-1][0]);
 assert.ok(track[5][0]<track[6][0]&&track[6][0]<track[7][0]);
 assert.ok(track[0][0]-track[4][0]>10);
 assert.ok(track[2][1]-track[6][1]>2);
 assert.ok(Math.abs(track[0][0]-track[7][0])<3);
});
test('Baleog keeps all previously approved non-walking keys',()=>{
 const old=read('assets/vikings166/baleog-native.png');
 assert.deepEqual(baleog.data.subarray(80*640*4),old.data.subarray(80*640*4));
});
test('Erik keeps a visible fist through his run and a low gold tie at rest',()=>{
 for(let n=0;n<12;n++){
  const running=n<8,center=running?[30,32,37,43,46,45,38,32][n]:42;
  let pixels=0;
  for(let y=running?49:60;y<(running?59:67);y++)for(let x=center-5;x<=center+5;x++){
   const c=pixel(erik,n,x,y),r=c>>>24,g=c>>16&255,b=c>>8&255;
   if(running?r>185&&g>105&&b>68:r>190&&g>145&&b<120)pixels++;
  }
  assert.ok(pixels>=4,'missing hand or knot on key '+n);
 }
});

test('Erik keeps the near knuckles below the braid with a separate outline',()=>{
 // Native hand centres and the last row of the intervening shadow.
 const path=[[29,57,55],[33,57,55],[38,57,55],[44,56,53],
             [47,53,[51,51,50]],[46,55,52],[39,56,54],[32,57,55]];
 for(const [n,[x,y,seam]] of path.entries()){
  for(const dx of [-1,0,1]){
   const skin=pixel(erik,n,x+dx,y),edge=pixel(erik,n,x+dx,Array.isArray(seam)?seam[dx+1]:seam);
   assert.ok((skin>>>24)>180&&(skin>>16&255)>105&&(skin>>8&255)>72,'fist '+n);
   assert.ok(edge&&(edge>>>24)<180,'hand crosses beard '+n);
  }
 }
});
test('the hand correction changes only the eight Erik walk cells',()=>{
 const old=read('assets/vikings167/erik-native.png');
 assert.deepEqual(erik.data.subarray(80*640*4),old.data.subarray(80*640*4));
 for(const file of ['erik-swim-native','erik-climb','baleog-native','baleog-climb','olaf-native','olaf-climb']){
  assert.deepEqual(fs.readFileSync(dir+'/'+file+'.png'),fs.readFileSync('assets/vikings167/'+file+'.png'));
 }
});
