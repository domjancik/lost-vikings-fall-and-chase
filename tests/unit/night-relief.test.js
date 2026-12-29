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
  'momentum/render.js':['scene','scenery()'],
  'warden/cart-art.js':['image','image'],
  'warden/combat-refraction.js':['b','c.canvas'],
  'warden/render.js':['entry.image','grade(scene)','image','raw'],
  'chair/cup.js':['crew','g.canvas','image','style.silver?pewter(crew):crew'],
  'chair/dawn.js':['cup','sky','sky','sky','sky','sky','sky','sky','sky'],
  'chair/glass.js':['c.canvas','fog.canvas','rim.canvas','scene.canvas'],
  'chair/home.js':['c.canvas','cup','pane','props.image','props.image','sky','wood.image'],
  'chair/render.js':['firePalette(index)','firePalette(index)','heap','image','kit'],
  'pub/render.js':['coast','darkness','roomShadeMask()'],
  'pub/scenery.js':['image','image','skyCanvas'],
  'orbit/field-optics.js':['buffer','c.canvas'],
  'orbit/raster.js':['image','image'],
  'orbit/render.js':['arm','b','b','b','b','closed','far','frame','frame','jaw','middle','open','open','open','open','open','open','rope','rope','shutters','shutters','shutters','shutters','source','source','source','source','strike'],
  'lode/render.js':['far','kit','middle','plate'],
  'observatory/render.js':['buffer','c.canvas'],
  'observatory/scenery.js':['brass','fixed()','image','masonry'],
  'clockwork/render.js':['scene','inset'],
  'freight/hardware-render.js':['rotor','mouth'],
  'freight/render.js':['cart','far','middle'],
  'freight/wind-refraction.js':['ctx.canvas','buffer'],
  'nightshift/render.js':['c.canvas','g.canvas','image','image','cool'],
  'sewer/fog.js':['image'],
  'sewer/lurker-art.js':['walkingCanvas','turnCanvas','walkingCanvas'],
  'sewer/render.js':['mask']
 };
 for(const name of Object.keys(lightRooms)){
  const room=name==='alehall'?'pub':name;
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

test('the return well retracts its feed and current together after printing',()=>{
 const machine={feed:1,live:true,lift:0,turn:1,kick:0,build:.64};
 const end=()=>790+circuitPaths(machine).lines.find(([x,y])=>x===2780&&y===790)[2];
 assert.equal(end(),1210);
 machine.build=.82;
 assert.equal(end(),1154);
 machine.build=1;
 assert.equal(end(),1098);
 for(let i=0;i<60;i++){
  const pulses=sources({machine,time:i/60,items:[]}).filter(([x,,r])=>x===2780&&r===110);
  assert.ok(pulses.length&&pulses.every(([,y])=>y<=end()));
 }
 Object.assign(machine,{delivered:true,resetLift:.5});
 assert.equal(end(),1154);
 machine.resetLift=1;
 assert.equal(end(),1210);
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
  // Shared art retains the material colors of its originating level.
  const owner=rooms.find(([,,files])=>files.includes(name));
  const colors=common.includes(name)?materials:art.includes(name)?palette:owner?
   roomColors(owner[0],new Map(owner[1].map(n=>[n,PNG.sync.read(readFileSync('assets/palette-source/'+n+'.png'))]))):null;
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

import {createState} from '../../src/core/engine.js';
import {wardenGeometry} from '../../src/levels/warden/campaign.js';
import {laserTrace,WARDEN_WAVE_LIFETIME} from '../../src/levels/warden/combat.js';

test('lighting trial follows physical sources and excludes Drowned Regulator',()=>{
 assert.equal(roomLights(createState(4,'cycle'),1),null);
 assert.ok(!Object.values(lightRooms).includes(4));
 for(const [name,id] of Object.entries(lightRooms)){
  const s=createState(id,'cycle');
  assert.equal(s.level.mechanic,name);
  for(const l of roomLights(s,1))assert.ok(l.slice(0,5).every(Number.isFinite),name);
 }
 const m=createState(2,'cycle');
 m.machine.safety=true;
 m.shots.push({kind:'fire',x:2116,y:454});
 assert.ok(roomLights(m,1).some(([x])=>x===2116));
 m.shots[0].dead=true;
 assert.ok(!roomLights(m,1).some(([x])=>x===2116));
});

test('vector shots light only their material phase, including repeated crossings',()=>{
 const s=createState(17,'cycle'),g=s.machine,shot={x:g.lens,y:1268};
 const before=roomLights(s,1);
 g.shots.push(shot);
 assert.deepEqual(roomLights(s,1),before);
 shot.y=1280;
 assert.equal(roomLights(s,1).length,before.length+1);
 shot.y=1400;
 assert.deepEqual(roomLights(s,1),before);
});

test('Warden light ends at the same laser hit and fades with the wave',()=>{
 const s=createState(5,'cycle'),m=s.machine;
 const target={x:1490,y:940};
 m.laser={phase:'fire',target};
 m.waves=[];
 const hit=laserTrace(s,wardenGeometry(s).emitter,target);
 const last=roomLights(s,1).at(-1);
 assert.ok(Math.hypot(last[0]-hit.x,last[1]-hit.y)<.001);
 m.laser.phase='cooldown';
 m.waves=[{x:1210,age:.2}];
 const peak=roomLights(s,1)[0][3];
 m.waves[0].age=WARDEN_WAVE_LIFETIME-.1;
 assert.ok(roomLights(s,1)[0][3]<peak*.1);
 m.disabled=true;
 assert.equal(roomLights(s,1).length,1);
});

test('magnetic lights rotate about the actual rail pivot and follow attached boots',()=>{
 for(const id of [8,9]){
  const s=createState(id,'cycle'),p=s.machine.plates[id===8?0:1];
  Object.assign(p,{phase:'moving',angle:Math.PI/2});
  const at=(x,y)=>roomLights(s,1).some(l=>Math.hypot(l[0]-x,l[1]-y)<.01);
  assert.ok(at(p.x,p.y+p.w/2-24));
  p.angle=0;
  assert.ok(at(p.x+p.w/2-24,p.y));
  Object.assign(s.heroes[0],{boots:true,magnetSole:{x:980,y:670},rotation:1});
  assert.ok(at(980,670));
  s.heroes[0].boots=false;
  assert.ok(!at(980,670));
 }
});

test('hearth, globe and sentries follow the story beats',()=>{
 const pub=createState(11,'cycle');
 const y=roomLights(pub,1).at(-1)[1];
 Object.assign(pub.machine,{phase:'fall',fallTime:.5});
 assert.ok(roomLights(pub,1).at(-1)[1]>y);
 const s=createState(20,'cycle');
 s.time=7;
 assert.equal(roomLights(s,1)[0][4],2);
 s.machine.releaseTime=7;
 assert.equal(roomLights(s,1).length,1);
 s.machine.phase='dawn';
 assert.deepEqual(roomLights(s,1),[]);
});

test('Both regulars sheets respond to Viking lighting controls, props remain scenery',()=>{
 for(const room of ['chair','alehall']){
  const {sheets}=unpack(gunzipSync(readFileSync('assets/'+room+'/relief.bin')));
  assert.equal(sheets['regulars/patrons.png'].hero,true);
  assert.equal(sheets['alehall135/props-native.png'].hero,false);
 }
});
test('The unlit regulars retain teal cloth without a cyan studio rim',()=>{
 const {data,width}=PNG.sync.read(readFileSync('assets/regulars/patrons.png'));
 let teal=0;
 for(let j=0;j<data.length;j+=4){
  const [r,g,b,a]=data.subarray(j,j+4);
  if(!a)continue;
  assert.ok(!(b>155&&b>r+60&&b>g+10),'baked cyan light at pixel '+j/4);
  if(Math.floor(j/4/width/56)===2&&g>r+35&&b>r+30)teal++;
 }
 assert.ok(teal>200);
});
