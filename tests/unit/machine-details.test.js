import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {machineDetails} from '../../src/audio/machine-details.js';
import {fallCues} from '../../src/audio/fall-sfx.js';

function observe(id){
 const s=createState(id,'cycle'),old={};
 function read(ticks=0,input={}){
  const events=[];
  const add=(name,x,volume,pitch=1)=>{
   assert.ok(fallCues[name]&&Number.isFinite(x)&&volume>0&&volume<1&&pitch>0);
   events.push({name,x,volume,pitch});
  };
  if(!ticks)machineDetails(s,old,add);
  for(let i=0;i<ticks;i++){
   step(s,input,1/120);
   machineDetails(s,old,add);
  }
  return events;
 }
 assert.deepEqual(read(),[]);
 return {s,g:s.machine,read};
}

test('machine details stay quiet through initial idle and restart',()=>{
 for(const id of [2,3,7,5,8,9,0])assert.deepEqual(observe(id).read(150),[]);
});

test('rolling pitch tracks speed and expires in the catch',()=>{
 const {g,read}=observe(2);
 Object.assign(g.ball,{mode:'rolling',v:45});
 const slow=read(1)[0];
 g.ball.v=160;
 const fast=read(24)[0];
 assert.equal(slow.name,'cart');
 assert.ok(fast.pitch>slow.pitch);
 g.ball.mode='caught';
 assert.deepEqual(read(90),[]);
});

test('clock spring strains once, flight goes quiet and the counter travels in both directions',()=>{
 const {g,read}=observe(3);
 Object.assign(g.wheel,{mode:'loading',load:0,x:1640,y:840,launchSpeed:500});
 assert.deepEqual(read(120).map(e=>e.name),['shutterOpen']);
 g.wheel.mode='docked';
 g.drive=.4;
 const down=read(120,{right:true}).filter(e=>e.name==='chain');
 read(150); // Let the brake take up the remaining inertia.
 const up=read(120,{left:true}).filter(e=>e.name==='chain');
 assert.equal(down.length,1);
 assert.equal(up.length,1);
 assert.ok(up[0].pitch>down[0].pitch);
});

test('trolley joints follow axle crossings and cinders follow the last burner',()=>{
 const {g,read}=observe(7);
 g.cart.x=991;
 assert.deepEqual(read().map(e=>e.x).sort(),[1020,1190]);
 assert.deepEqual(read(),[]);
 g.cart.x=989;
 assert.deepEqual(read().map(e=>e.x),[1020]);
 g.cellInstalled=true;
 assert.deepEqual(read(150).map(e=>e.name),['embers']);
 g.exhaustOpen=true;
 assert.deepEqual(read(720),[]);
});

test('cooling metal ticks taper off after shutdown',()=>{
 const {g,read}=observe(5);
 g.disabled=true;
 g.disabledAt=0;
 const ticks=read(720);
 assert.equal(ticks.length,3);
 assert.ok(ticks[0].volume>ticks[1].volume&&ticks[1].volume>ticks[2].volume);
 assert.deepEqual(read(240),[]);
});

test('crane strain, runner scrape and rail rumble require travel under load',()=>{
 const orbit=observe(8),k=orbit.g.hook;
 k.y-=10;
 assert.deepEqual(orbit.read(),[]);
 k.plateId=1;
 assert.deepEqual(orbit.read(),[]);
 k.y-=10;
 assert.equal(orbit.read()[0].name,'hallCreak');
 assert.deepEqual(orbit.read(),[]);
 const lode=observe(9);
 lode.g.pushContact=true;
 assert.deepEqual(lode.read(),[]);
 lode.g.ballastTravel=24;
 assert.equal(lode.read()[0].x,2884);
 const depth=observe(0),c=depth.g.carrier;
 c.v=100;
 c.y-=1;
 assert.deepEqual(depth.read(),[]);
 Object.assign(depth.s.heroes[0],{ground:true,support:c.support});
 assert.deepEqual(depth.read(),[]);
 c.y-=1;
 assert.equal(depth.read()[0].name,'floatMove');
});
