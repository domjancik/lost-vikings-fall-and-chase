import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PNG} from 'pngjs';
function atlas(name){
 const a=PNG.sync.read(fs.readFileSync('assets/vikings'+(name==='baleog-native'?162:name==='baleog-climb'?161:159)+'/'+name+'.png'));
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
test('only the forward hand holds steel throughout the walk, from rig to registered pixels',()=>{
 const p=atlas('baleog-native');
 const guide=JSON.parse(fs.readFileSync('assets/vikings160/baleog-guide.json'));
 for(const [n,[x,y]]of [[33,56],[34,55],[35,53],[37,53],[39,54],[38,54],[35,54],[33,54]].entries()){
  const f=guide.frames[n];
  assert.equal(f.equipment.length,1);
  assert.deepEqual(f.equipment[0].grip,f.limbs.farArm.end);
  assert.equal(f.equipment[0].type,'sword');
  for(let j=y-3;j<=y+1;j++)assert.ok(p(n,x,j));
  assert.equal(p(n,x,y),0xf3b675ff);
  // Reject a second silver edge of any shade across the free hand or chest.
  const shine=v=>(v>>>8&255)>112&&(v>>>16&255)+8>=(v>>>24);
  for(let j=47;j<=55;j++)for(let i=23;i<=41;i++)assert.ok(!shine(p(n,i,j)),[n,i,j].join(','));
  for(let j=40;j<=48;j++)assert.ok(Array.from({length:14},(_,i)=>p(n,i+47,j)).some(shine));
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
test('Baleog color pass preserves every silhouette and contact',()=>{
 for(const [kind,version] of [['native',160],['climb',159]]){
  const load=v=>PNG.sync.read(fs.readFileSync('assets/vikings'+v+'/baleog-'+kind+'.png'));
  const a=load(version),b=load(161);
  assert.deepEqual([a.width,a.height],[b.width,b.height]);
  for(let i=3;i<a.data.length;i+=4)assert.equal(a.data[i],b.data[i]);
 }
});
test('Baleog trousers retain the same blue steel hue across actions',()=>{
 const p=atlas('baleog-native');
 for(let n=0;n<38;n++){
  const hues=[];
  for(let y=57;y<=64;y++)for(let x=30;x<50;x++){
   const c=p(n,x,y),r=c>>>24,g=c>>>16&255,b=c>>>8&255;
   if(b>r+10&&b>45)hues.push((g-r)/(b-r));
  }
  assert.ok(hues.length>3,'missing trousers in '+n);
  const mid=hues.sort((a,b)=>a-b)[Math.floor(hues.length/2)];
  assert.ok(mid>.26&&mid<.85,'trouser hue drift in '+n+' at '+mid);
 }
});
test('Baleog blade stays broad and opaque while only the wake dissipates',()=>{
 const p=atlas('baleog-native'),wake=[];
 const previous=PNG.sync.read(fs.readFileSync('assets/vikings161/baleog-native.png'));
 for(let n=0;n<38;n++){
  let mass=0,light=0;
  for(let y=0;y<80;y++)for(let x=0;x<80;x++){
   const c=p(n,x,y);
   if(n<26||n>31){
    assert.equal(c,previous.data.readUInt32BE(((Math.floor(n/8)*80+y)*640+n%8*80+x)*4));
    continue;
   }
   if([0x425267ff,0x859faeff,0xd4ecf2ff].includes(c))mass++;
   const alpha=c&255;
   if(alpha&&alpha<255){assert.ok(x>=44&&x<76&&y>=20&&y<71);light+=alpha;}
  }
  if(n>=26&&n<=31){
   assert.ok(mass>=24&&mass<=32,'lost blade volume in cell '+n);
   wake.push(light);
  }
 }
 assert.deepEqual(wake.slice(0,2),[0,0]);
 assert.ok(wake[2]>0&&wake[2]<wake[3]&&wake[3]>wake[4]&&wake[4]>wake[5]*4);
});
