// Bake native sprite normals and legal highlight colors for the lighting trial.
import {characterLighting} from '../../src/render/sprite-light.js';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {PNG} from 'pngjs';
import {roomColors,rooms} from './hybrid-palette.mjs';

const out='output/night-relief';
fs.mkdirSync(out,{recursive:true});
const cli=process.env.SPRITE_NORMALS||'output/sprite-normals/target/release/spritefusion-sprite-normals'+(process.platform==='win32'?'.exe':'');
const read=path=>PNG.sync.read(fs.readFileSync(path+'.png'));
const shared={'platform56/ladder':null,

'vikings173/rest':'80x80','vikings173/erik-native':'80x80',
 'vikings168/baleog-native':'80x80','vikings168/olaf-native':'80x80','vikings169/bow-walk':'80x80',
 ...Object.fromEntries(['erik','baleog','olaf'].map(n=>['vikings172/'+n+'-climb','80x80']))
};
const maker={'alehall135/globe-native':'48x48','sewer136/leg-parts-native':'16x16'};
const machinery={'terrain48/terrain':'32x32','connections53/connections':'16x16','gate61/gate':null};
const hall={'alehall135/architecture-native':'64x64','alehall135/props-native':'64x64','regulars/patrons':'56x56','alehall135/globe-native':'48x48','alehall135/cup-native':null};
const passage={...machinery,'headland/works':'80x80'};
const metal={...passage,'orbit121/hardware-native':'64x64','orbit121/plate-native':null,'shoes124/rack-native':null,'shoes124/boots-native':null};
const jobs=[
 [2,'momentum',{...passage,'clockwork69/parts':'96x96','depth94/a-native':'64x64','depth94/b-native':'64x64','momentum68/tiles':'40x32','momentum68/arm':null,'momentum68/relay':'64x64','momentum68/hazards':'64x64','momentum68/furnace':'72x72','momentum68/bumper':'80x64','momentum72/ball':'64x64','refraction62/lift':null}],
 [5,'warden',{...passage,...maker,'depth94/a-native':'64x64','depth94/b-native':'64x64','warden102/parts-native':null,'warden102/broken-lens-native':null,'warden97/emitter-native':null,'warden97/plunger-native':'80x64','warden105/cart-native':null,'clockwork71/tower':'64x96'}],
 [20,'chair',{...hall,...machinery,'chair/machine':null,'chair/crew':null,'chair/orbs':'48x48','nightshift/hardware':'128x128','nightshift/fittings':'48x48','nightshift/workshop':null}],
 [11,'alehall',hall],
 [8,'orbit',{...metal,...maker,'orbit113/parts-native':'64x64','depth94/b-native':'64x64','freight109/machines-native':'64x64','freight109/cart-native':null}],
 [9,'lode',{...metal,'lode123/stator-native':null,'lode123/kit-native':'64x64'}],
 [17,'observatory',{...machinery,'observatory/hardware':null,'observatory/station':null,'depth94/b-native':'64x64','clockwork69/parts':'96x96'}],
 [19,'nightshift',{'connections53/connections':'16x16','nightshift/hardware':'128x128','nightshift/fittings':'48x48','nightshift/workshop':null}],
 [10,'sewer',{'alehall135/globe-native':'48x48','sewer136/leg-parts-native':'16x16',
  'sewer125/environment-native':'64x64','sewer125/props-native':'64x64',
  'sewer125/grounded-native':null,'sewer125/items-native':'32x32',
  'sewer141/valve-axle':null,'sewer141/winch-axle':null,'sewer141/valve-fixed':null,'sewer141/valve-rotor':null,'sewer141/winch-fixed':null,'sewer141/winch-rotor':null
 }],
 [7,'freight',{'level96/parts-native':'96x96',...passage,...maker,'freight109/machines-native':'64x64','freight109/cart-native':null,
  'freight109/inspector-native':'48x64','freight112/fan-rotor-native':null,'freight109/cell-native':null,'freight112/fan-housing-native':null,'freight112/burner-body-native':null}],
 [3,'clockwork',{'clockwork69/catch':'48x80',...passage,...maker,'clockwork69/parts':'96x96','clockwork69/machine':'96x104',
  'clockwork69/dock':'160x224','clockwork69/pin':'32x56','clockwork71/tower':'64x96',
  'refraction62/lift':null,'depth94/b-native':'64x64'}]
];
const normals=new Map();
for(const [id,room,local] of jobs){
 if(process.argv[2]&&!process.argv.slice(2).includes(room))continue;
 const [,sky]=rooms.find(([n])=>n===id);
 const palette=roomColors(id,new Map(sky.map(n=>[n,read('assets/palette-source/'+n)])));
 const sources={...local,...shared};
const luma=([r,g,b])=>.26*r+.61*g+.13*b;
const cache=new Map(),colors=[],indices=new Map();
function ramps(rgb){
 const key=rgb.join();
 if(cache.has(key))return cache.get(key);
 const result=[];
 for(const tint of [[1.55,.86,.31],[.29,1.14,1.55]]){
  let low=4;
  for(const step of [18,38,64,96]){
   let best=Infinity,index=255;
   palette.forEach((p,i)=>{
    const lift=luma(p)-luma(rgb);
    if(lift<low||lift>step+15)return;
    const err=p.reduce((a,v,k)=>a+(v-Math.min(255,rgb[k]+tint[k]*step))**2,0);
    if(err<best&&err<1500+step*24){best=err;index=i}
   });
   if(index!==255)low=luma(palette[index])-luma(rgb);
   result.push(index===255&&step>18?result.at(-1):index);
  }
 }
 const code=result.join();
 if(!indices.has(code)){
  if(colors.length>=65536)throw Error('Too many ramps');
  indices.set(code,colors.length);colors.push(result);
 }
 cache.set(key,indices.get(code));
 return indices.get(code);
}

const blobs=[],sheets={};
for(const [name,cell] of Object.entries(sources)){
 const input='assets/'+name,output=out+'/'+name.replace('/','-');
 const hero=characterLighting(name+'.png');
 if(!normals.has(name)){
 execFileSync(cli,[input+'.png','-o',output+'.png','--normal-format','directx',
  '--shape-strength','1.5','--detail-strength',hero?'1.4':'3.2','--force',...(cell?['--frame-size',cell]:[])]);
 normals.set(name,read(output));
 }
 const map=normals.get(name),{width,height,data}=read('dist/'+input);
 if(width!==map.width||height!==map.height)throw Error(name);
 const bytes=Buffer.alloc(width*height*6);
 const [cw,ch]=cell?cell.split('x').map(Number):[width,height];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x,j=i*4;
  if(data[j+3]!==map.data[j+3])throw Error('Alpha drift in '+name);
  if(data[j+3]!==255)continue;
  const nx=map.data[j],ny=map.data[j+1];
  // Classify intact opaque pixels for variable rim / bevel / fill weighting.
  let edge=false,crease=false;
  const rgb=[...data.subarray(j,j+3)],light=luma(rgb);
  for(const d of [-2,-1,1,2])for(const a of [1,width]){
   const k=(i+d*a)*4,v=a===1?x%cw:y%ch;
   if(v+d<0||v+d>=(a===1?cw:ch)||data[k+3]<180)edge=true;
   else if(Math.abs(d)===1&&light-luma(data.subarray(k,k+3))>40)crease=true;
  }
  if(light<13||light>232)continue;
  bytes.set([nx,ny,map.data[j+2],edge?1:crease?2:3],6*i);
  bytes.writeUInt16LE(ramps(rgb),6*i+4);
 }
 sheets[name+'.png']={width,height};
 blobs.push(bytes);
}
const header=Buffer.from(JSON.stringify({palette,sheets,colors})+'\n');
const binary=gzipSync(Buffer.concat([header,...blobs]),{level:9});
fs.mkdirSync('assets/'+room,{recursive:true});
fs.writeFileSync('assets/'+room+'/relief.bin',binary);
console.log(room,'SpriteFusion',blobs.length,'atlases,',binary.length,'compressed bytes');
}
