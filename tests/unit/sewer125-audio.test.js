import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {createSewerSounds,sewerAcoustics} from '../../src/levels/sewer/audio.js';
const sewer=()=>createState(10,'cycle');
test('a single warning precedes the distinct bite snap and damage',()=>{
 const s=sewer(),sound=createSewerSounds(),g=s.machine,cues=[];
 s.time=g.introTime=10;
 g.lamp.lit=false;
 for(const lamp of g.lamps)lamp.lit=false;
 Object.assign(g.hatch,{open:true,pose:1});
 Object.assign(s.heroes[0],{x:2050,y:716,ground:true});
 Object.assign(g.lurkers[0],{x:2150,y:760,dir:-1});
 sound(s);
 for(let i=0;i<120;i++){
  step(s,{},1/120);
  for(const e of sound(s))if(['sewerClaw','sewerBite'].includes(e.name))cues.push([e.name,i]);
 }
 assert.deepEqual(cues.map(c=>c[0]),['sewerClaw','sewerBite']);
 assert.ok(cues[1][1]-cues[0][1]>=82);
 assert.equal(s.heroes[0].hp,2);
});
test('scuttle follows the feet up a wall and stops when the creature is still',()=>{
 const sound=createSewerSounds(),s=sewer(),e=s.machine.lurkers[0];
 Object.assign(s.heroes[0],{x:1850,y:716});
 Object.assign(e,{x:1980,y:760,travel:0});
 const crawl=()=>sound(s).filter(c=>c.name==='sewerCrawl');
 assert.deepEqual(crawl(),[]);
 e.phase='retreat';
 const [run]=crawl();
 assert.ok(run);assert.deepEqual(crawl(),[]);
 Object.assign(e,{phase:'climb',x:2020,y:710,rotation:-Math.PI/2});
 s.time=.6;
 const [wall]=crawl();
 assert.equal(wall.x,1996);assert.equal(wall.y,710);
 assert.ok(wall.pitch>run.pitch);
 s.time=4;assert.deepEqual(crawl(),[]);
 e.y-=60;e.travel+=60;
 assert.equal(crawl().length,1);
 e.phase='cling';s.time=9;assert.deepEqual(crawl(),[]);
 e.hp=0;e.phase='retreat';assert.deepEqual(crawl(),[]);
});
test('sewer sounds initialize once, consume each mechanical event once, and stay silent in other scenes',()=>{const sound=createSewerSounds(),s=sewer();assert.ok(sound(s).some(e=>e.name==='sewerWood'));assert.deepEqual(sound(s),[]);s.heroes[0].x=1530;s.heroes[0].y=716;s.machine.events.push({name:'ignite',x:1530,id:0});s.machine.eventSerial=1;const first=sound(s);assert.equal(first.filter(e=>e.name==='sewerIgnite').length,1);assert.deepEqual(sound(s),[]);assert.deepEqual(sound(createState(4,'cycle')),[]);});
test('solid shutters muffle events from their actual spatial source',()=>{const s=sewer();s.heroes[0].x=1900;s.heroes[0].y=716;const closed=sewerAcoustics(s,2160,735);s.machine.hatch.pose=1;const open=sewerAcoustics(s,2160,735);assert.ok(closed.volume<open.volume*.6);assert.ok(closed.pitch<open.pitch);});
test('lurker cues use the creatures real position and warning edges, not omniscient repeated loops',()=>{const sound=createSewerSounds(),s=sewer();s.heroes[0].x=1900;s.heroes[0].y=716;sound(s);s.time=1;s.machine.lurkers[0].phase='warning';s.machine.lurkers[0].warning=.2;const e=sound(s).find(e=>e.name==='sewerClaw');assert.ok(e);assert.equal(e.x,s.machine.lurkers[0].x);assert.ok(e.volume>0&&e.volume<1);assert.ok(!sound(s).some(e=>e.name==='sewerClaw'));s.machine.lurkers[0].x=1980;s.time=4;s.machine.lurkers[0].phase='stalk';assert.ok(sound(s).some(e=>e.name==='sewerCrawl'&&e.x===1980));});
test('flow ambience is bounded and capture makes one heavy splash per hero',()=>{const sound=createSewerSounds(),s=sewer();s.heroes[0].x=2780;s.heroes[0].y=716;sound(s);s.machine.events.push({id:0,name:'splash',x:2780});s.machine.eventSerial=1;s.time=.1;const events=sound(s);assert.equal(events.filter(e=>e.name==='sewerSplash').length,1);assert.ok(!sound(s).length);s.time=2;assert.ok(sound(s).filter(e=>e.name==='sewerWater').length<=1);});
