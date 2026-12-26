import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {PNG} from 'pngjs';
import {rooms,roomColors,materials} from '../../tools/art/hybrid-palette.mjs';
import {applyColors} from '../../tools/art/fall-palette.mjs';
import {unpack,sources,withLights,trial} from '../../src/levels/nightshift/relief.js';

test('night relief is opt-in and arc endpoints follow flight',()=>{
 assert.equal(trial,false);
 assert.equal(withLights(null,{},()=>42),42);
 const spark={x:1440,y:300,flight:1,arc:{left:1390,right:1550,y:330}};
 const game={machine:{spark,feed:0},time:0,items:[]};
 const active=sources(game);
 assert.ok(active.some(([x,y,,,t])=>x===1440&&y===300&&t===0));
 assert.equal(active.filter(l=>l[4]===2).length,2);
 spark.flight=0;
 assert.ok(!sources(game).some(l=>l[4]===2));
});

test('all baked SpriteFusion ramps use G, brighten only opaque texels and match sheet bounds',()=>{
 const {palette,sheets}=unpack(gunzipSync(readFileSync('assets/nightshift/relief.bin')));
 const [,sky]=rooms.find(([id])=>id===19);
 const originals=new Map(sky.map(name=>[name,PNG.sync.read(readFileSync('assets/palette-source/'+name+'.png'))]));
 assert.deepEqual(palette,roomColors(19,originals));
 const lum=(r,g,b)=>.26*r+.61*g+.13*b;
 for(const [file,{width,height,data}] of Object.entries(sheets)){
  const raw=PNG.sync.read(readFileSync('assets/'+file));
  assert.deepEqual([width,height],[raw.width,raw.height]);
  const rgb=file.startsWith('vikings')?raw.data:applyColors(raw.data,width,height,file.startsWith('platform')?materials:palette);
  let total=0;
  for(let i=0,j=0;i<data.length;i+=6,j+=4){
   if(!data[i]&&!data[i+1])continue;
   if(rgb[j+3]!==255)assert.fail('paint outside solid area '+file);
   const base=lum(rgb[j],rgb[j+1],rgb[j+2]);
   for(let k=2;k<6;k++){
    const index=data[i+k];if(index===255)continue;
    if(!palette[index]||lum(...palette[index])<=base)assert.fail('invalid highlight '+file);
    total++;
   }
  }
  assert.ok(total>0,file);
 }
});
