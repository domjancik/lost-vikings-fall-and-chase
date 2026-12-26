import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {PNG} from 'pngjs';
import {rooms,roomColors,materials,common} from '../../tools/art/hybrid-palette.mjs';
import {applyColors,planes} from '../../tools/art/fall-palette.mjs';
import {unpack,withLights,trial,sheetKey} from '../../src/render/sprite-light.js';
import {sources,circuitPaths} from '../../src/levels/nightshift/relief.js';

test('foreground art uses the shared world sprite path',()=>{
 // Raw copies are restricted to scenery, optics, emissive flashes,
 // source extraction and already shaded buffers.
 const copies={
  'clockwork/render.js':['scene','inset'],
  'freight/hardware-render.js':['rotor','mouth'],
  'freight/render.js':['cart','far','middle'],
  'freight/wind-refraction.js':['ctx.canvas','buffer'],
  'nightshift/render.js':['c.canvas','g.canvas','image','image','cool'],
  'sewer/fog.js':['image'],
  'sewer/lurker-art.js':['walkingCanvas','turnCanvas','walkingCanvas'],
  'sewer/render.js':['mask']
 };
 for(const room of ['clockwork','freight','nightshift','sewer']){
  for(const path of readdirSync('src/levels/'+room,{recursive:true})){
   if(!path.endsWith('.js'))continue;
   const file=room+'/'+path.replaceAll('\\','/');
   const code=readFileSync('src/levels/'+file,'utf8');
   const raw=Array.from(code.matchAll(/\.drawImage\s*\(\s*([^,]+)/g),m=>m[1].trim());
   assert.deepEqual(raw.sort(),(copies[file]||[]).sort(),file+' must use drawWorldSprite for new sprites');
  }
 }
});

test('Viking lighting ownership comes from the atlas, never the production host or query',()=>{
 const {sheets}=unpack(gunzipSync(readFileSync('assets/nightshift/relief.bin')));
 for(const host of ['https://vikings.domj.net','http://127.0.0.1:3000']){
  for(const file of Object.keys(sheets)){
   const key=sheetKey(host+'/assets/'+file+'?retry=/vikings173');
   assert.equal(key,file);
   assert.equal(sheets[key].hero,file.startsWith('vikings'),file);
  }
 }
});

test('night relief is opt-in and arc endpoints follow flight',()=>{
 assert.equal(trial,false);
 assert.equal(withLights(null,{},()=>42),42);
 const spark={x:1440,y:300,flight:1,arc:{left:1390,right:1550,y:330}};
 const game={machine:{spark,feed:0},time:0,items:[]};
 const active=sources(game);
 assert.ok(active.some(([x,y,,,t])=>x===1440&&y===300&&t===0));
 assert.equal(active.filter(l=>l[4]===2&&l[1]===330).length,2);
 spark.flight=0;
 assert.ok(!sources(game).some(l=>l[4]===2&&l[1]===330));
});

test('conduit lights travel with powered pulses and leave the arm when it disconnects',()=>{
 const machine={feed:0,live:true,lift:0,turn:1,kick:0};
 const game={machine,time:.125,items:[]};
 const pulses=()=>sources(game).filter(l=>l[2]===110);
 const near=(x,y)=>pulses().some(l=>Math.abs(l[0]-x)<.01&&Math.abs(l[1]-y)<.01);
 assert.ok(near(1190,1190));
 assert.ok(near(2240,650)&&near(2200,650));
 game.time=.25;
 assert.ok(near(1190,1172)&&!near(1190,1190));
 machine.live=false;machine.turn=.5;
 assert.ok(!near(1190,1172));
 assert.ok(circuitPaths(machine).arms.every(path=>!path[4]));
 assert.ok(!near(2258,650));
});

import {lightRooms} from '../../src/render/sprite-light.js';
for(const [room,id] of Object.entries(lightRooms))test(room+' ramps use G, brighten only opaque texels and match sheet bounds',()=>{
 const {palette,sheets,ramps}=unpack(gunzipSync(readFileSync('assets/'+room+'/relief.bin')));
 const [,sky,art]=rooms.find(([n])=>n===id);
 const originals=new Map(sky.map(name=>[name,PNG.sync.read(readFileSync('assets/palette-source/'+name+'.png'))]));
 assert.deepEqual(palette,roomColors(id,originals));
 const lum=(r,g,b)=>.26*r+.61*g+.13*b;
 for(const [file,{width,height,data}] of Object.entries(sheets)){
  const raw=PNG.sync.read(readFileSync('assets/'+file));
  assert.deepEqual([width,height],[raw.width,raw.height]);
  const name=file.slice(0,-4);
  if(sky.includes(name)){
   const source=originals.get(name);
   for(const [x,y,w,h] of planes.get(name)){
    const tile=new PNG({width:w,height:h});
    PNG.bitblt(source,tile,x,y,w,h,0,0);
    tile.data=applyColors(tile.data,w,h,palette);
    PNG.bitblt(tile,source,0,0,w,h,x,y);
   }
   raw.data=source.data;
  }
  const colors=common.includes(name)?materials:art.includes(name)?palette:null;
  const rgb=colors?applyColors(raw.data,width,height,colors):raw.data;
  let total=0,interior=0;
  for(let i=0,j=0;i<data.length;i+=6,j+=4){
   if(!data[i]&&!data[i+1])continue;
   if(rgb[j+3]!==255)assert.fail('paint outside solid area '+file);
   const base=lum(rgb[j],rgb[j+1],rgb[j+2]);
   const offset=data.readUInt16LE(i+4)*8;
   for(let k=0;k<8;k++){
    const index=ramps[offset+k];if(index===255)continue;
    if(!palette[index]||lum(...palette[index])<=base)assert.fail('invalid highlight '+file);
    if(data[i+3]===3)interior++;
    total++;
   }
  }
  assert.ok(total>0,file);
  if(file.startsWith('vikings'))assert.ok(interior>0,file);
 }
});

import {roomLights} from '../../src/render/room-lights.js';
test('painted fixtures cannot light the playfield, but live projectiles and gates can',()=>{
 const s={level:{mechanic:'freight'},machine:{inspectors:[]},shots:[]};
 assert.deepEqual(roomLights(s,1),[]);
 s.shots.push({kind:'fire',prevX:280,x:320,y:440});
 assert.deepEqual(roomLights(s,.5),[[300,440,246,1.85,0]]);
 s.shots[0].dead=true;
 assert.deepEqual(roomLights(s,1),[]);
 s.level.mechanic='clockwork';
 assert.deepEqual(roomLights(s,1),[]);
 s.machine.exitLatched=true;
 assert.deepEqual(roomLights(s,1),[[3090,476,236,1.2,2]]);
});
