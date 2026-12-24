import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createState,step} from '../../src/core/engine.js';
import {createSoundEvents} from '../../src/audio/audio-events.js';
import {clips,fallCues,createFallFoley} from '../../src/audio/fall-sfx.js';
import {createWardenSounds} from '../../src/levels/warden/audio.js';

test('every bank cut has audio, separation and a playback mapping',()=>{
 const wave=readFileSync(new URL('../../assets/audio/fall-sfx/foley.wav',import.meta.url));
 const rate=wave.readUInt32LE(24),pcm=new Int16Array(wave.buffer,wave.byteOffset+44,(wave.length-44)/2);
 assert.equal(rate,24000);
 assert.equal(wave.readUInt16LE(22),1);
 let end=0;
 const used=new Set(['bootR']);
 for(const [key,gain,speed=1] of Object.values(fallCues)){
  assert.ok(clips[key]&&gain>0&&gain<=1&&speed>0,key);
  used.add(key);
 }
 for(const [key,[start,length]] of Object.entries(clips)){
  const offset=Math.round(start*rate);
  assert.ok(used.has(key)&&offset>=end,key);
  end=offset+Math.round(length*rate);
  assert.ok(end<=pcm.length&&pcm.subarray(offset,end).some(v=>Math.abs(v)>2000),key);
  assert.ok(pcm.subarray(end,end+480).every(v=>v===0),key);
 }
});

test('decoded sample playback preserves spatial attenuation, rate and distinct footsteps',async t=>{
 let requests=0;
 t.mock.method(globalThis,'fetch',async()=>{requests++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};});
 const node=()=>({connect(){},disconnect(){},start(...args){this.args=args;},pan:{},gain:{},playbackRate:{}});
 const ctx={currentTime:2,decodeAudioData:async()=>({}),createBufferSource:node,createGain:node,createStereoPanner:node};
 const bank=createFallFoley();
 bank.prepare();bank.prepare(ctx);bank.prepare(ctx);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(requests,1);
 assert.equal(bank.diagnostics.state,'ready');
 const [src,gain,pan]=bank.play(ctx,{},'sewerClaw',{pan:-2,volume:.15,pitch:.64}).nodes;
 assert.equal(gain.gain.value,fallCues.sewerClaw[1]*.15);
 assert.equal(pan.pan.value,-1);
 assert.equal(src.playbackRate.value,fallCues.sewerClaw[2]*.64);
 assert.deepEqual(src.args,[2,...clips.clang]);
 for(const key of ['bootL','bootR'])assert.deepEqual(bank.play(ctx,{},'step').nodes[0].args,[2,...clips[key]]);
});

function room(id){
 const s=createState(id,'cycle'),observe=createSoundEvents();
 observe(s);
 return {s,g:s.machine,names:()=>observe(s).map(e=>e.name)};
}
test('idle Echo rooms stay silent and Cathedral sounds only on heating and gate arrival',()=>{
 for(const id of [14,15,16]){
  const {s,g,names}=room(id);
  for(let i=0;i<150;i++){step(s,{},1/120);assert.deepEqual(names(),[]);}
  if(id!==16)continue;
  g.heat=.001;g.cut=1;
  const cues=[];
  for(let i=0;i<150;i++){step(s,{},1/120);cues.push(...names());}
  assert.equal(cues.filter(n=>n==='forge').length,1);
  assert.equal(cues.filter(n=>n==='gateStop').length,1);
  assert.ok(!cues.includes('explosion'));
 }
});
test('Orchard angle never triggers lever and a form crossing sounds once',()=>{
 const {s,g,names}=room(13);
 g.angle-=.01;s.heroes[0].form=0;
 assert.deepEqual(names(),['form']);
 g.angle-=.01;
 assert.deepEqual(names(),[]);
});
test('active steam and laser warnings precede discharge and an aborted Warden warning stops',()=>{
 const steam=room(3),laser=room(2);
 steam.g.wheel.mode='docked';steam.g.steamClock=3.3;
 assert.ok(steam.names().includes('steamCharge'));assert.deepEqual(steam.names(),[]);
 steam.g.steamClock=4.1;assert.deepEqual(steam.names(),['steamJet']);
 laser.g.highReached=true;laser.g.clock=2.7;
 assert.ok(laser.names().includes('laserCharge'));assert.deepEqual(laser.names(),[]);
 laser.g.clock=3.3;assert.deepEqual(laser.names(),['wardenLaser']);
 const {s,g}=room(5),watch=createWardenSounds();
 watch(s);g.laser.phase='track';g.laserWarnAt=1;watch(s);
 g.laser.phase='cooldown';
 assert.deepEqual(watch(s).map(e=>e.name),['wardenCancel']);
 assert.deepEqual(watch(s),[]);
});
test('rungs require movement and low air sounds once per threshold crossing',()=>{
 const {s,names}=room(4),h=s.heroes[0];
 h.climbing=true;h.climbMoving=true;s.time=.3;
 assert.deepEqual(names(),[]);
 h.y-=1;assert.deepEqual(names(),['ladder']);
 h.underwater=true;h.air=4;assert.deepEqual(names(),['sewerSplash']);
 h.air=3;assert.deepEqual(names(),['lowAir']);
 h.air=2;assert.deepEqual(names(),[]);
 h.underwater=false;assert.deepEqual(names(),['airPocket']);
});
