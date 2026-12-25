import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {waterDetails} from '../../src/audio/water-details.js';

function scenario(id,hz=120){
 const s=createState(id,'cycle'),old={},events=[];
 function add(name,x,volume,pitch,id){events.push({name,x,volume,pitch,id,time:s.time});}
 waterDetails(s,old,add);
 assert.deepEqual(events,[]);
 function run(seconds,input={}){
  for(let n=0;n<Math.round(seconds*hz);n++){
   step(s,input,1/hz);
   waterDetails(s,old,add);
  }
 }
 return {s,run,cues:name=>events.filter(e=>e.name===name)};
}

for(const hz of [60,120])test('Olaf splashes once then settles without an idle loop at '+hz+' Hz',()=>{
 const {s,run,cues}=scenario(4,hz);
 s.active=2;
 run(1.16,{right:true});run(4);
 assert.equal(s.heroes[2].support,'water');
 assert.equal(cues('sewerSplash').length,1);
 assert.equal(cues('wake').length,1);
 assert.ok(cues('wake')[0].time>cues('sewerSplash')[0].time);
});

test('raised shield changes intake flow until the inlet closes',()=>{
 const {s,run,cues}=scenario(4);
 const o=s.heroes[2];
 Object.assign(o,{x:710,y:516,ground:false,shieldUp:true});
 run(1.4);
 const flow=cues('intakeFlow');
 assert.ok(flow.length>5&&flow.at(-1).volume<flow[0].volume);
 assert.equal(cues('sewerSplash').filter(e=>e.x===710&&e.pitch>1).length,1);
 Object.assign(s.heroes[0],{x:1100,y:856,ground:true});
 run(.01,{interact:true});run(2);
 assert.equal(s.machine.valvePose,1);
 assert.equal(cues('sewerDrip').length,1);
 assert.ok(cues('intakeFlow').at(-1).time<2.45);
});

test('pontoon contact and regrip use one knock apiece with wakes while travelling',()=>{
 const {s,run,cues}=scenario(4);
 s.active=2;
 Object.assign(s.heroes[2],{x:888,y:516,ground:false,shieldUp:false});
 run(2,{right:true});run(.5);run(1,{right:true});
 assert.ok(s.machine.float.x>1220);
 assert.equal(cues('hallWood').length,2);
 assert.ok(cues('wake').length>=2);
});

test('breath detail leaves space before the low-air warning',()=>{
 const {s,run,cues}=scenario(4);
 Object.assign(s.heroes[0],{x:510,y:680,ground:false});
 run(10);
 assert.equal(cues('bubbles').length,2);
 assert.ok(cues('bubbles').at(-1).time<7.4);
});

test('sewer shield catches the spray, and suction follows the outlet entry',()=>{
 const {s,run,cues}=scenario(10);
 s.active=2;
 const o=s.heroes[2];
 Object.assign(o,{x:800,y:716,vy:0,face:1,ground:true});
 run(1.2);
 assert.equal(cues('sewerSplash').length,1);
 assert.ok(cues('sewerSplash')[0].x>o.x);
 assert.equal(cues('wake').length,1);
 o.x=2750;
 run(3,{right:true});
 assert.equal(o.sweptAway,true);
 assert.equal(cues('bubbles').length,1);
});

test('a missed ferry produces a wash when the current hands back the traveller',()=>{
 const {s,run,cues}=scenario(14);
 const h=s.heroes[0];
 Object.assign(h,{x:1100,y:1096,ground:false});
 run(.5);
 assert.equal(h.support,'current');
 assert.equal(cues('wake').length,0);
 run(3);
 assert.equal(cues('wake').length,1);
 assert.ok(Math.abs(cues('wake')[0].x-s.machine.ferry-94)<2);
});

test('an obstructed inspection shutter knocks once, then seats after clearance',()=>{
 const {s,run,cues}=scenario(10);
 s.machine.lurkers=[];
 s.machine.hatch.pose=1;
 Object.assign(s.heroes[0],{x:2040,y:716,ground:true});
 run(2);
 assert.ok(s.machine.hatch.blocked);
 assert.equal(cues('hookMiss').length,1);
 assert.equal(cues('gateStop').length,0);
 run(.6,{left:true});run(1.2);
 assert.equal(s.machine.hatch.pose,0);
 assert.equal(cues('gateStop').length,1);
});

test('braking a moving ferry creaks once while the deck stops throwing spray',()=>{
 const {s,run,cues}=scenario(14);
 s.active=1;
 Object.assign(s.heroes[1],{x:760,y:1096,ground:true,support:'ferry',form:1});
 run(.01,{down:true,sword:true});run(.15,{down:true});
 assert.equal(s.machine.engaged,true);
 assert.equal(cues('wake').length,0);
 run(1,{right:true});run(.01,{action:true});
 assert.equal(cues('hallCreak').length,1);
 const n=cues('wake').length;
 assert.ok(n>0);
 run(2);
 assert.equal(cues('wake').length,n);
});

test('the crank locks at full travel and the draining pontoon docks once',()=>{
 const {s,run,cues}=scenario(4);
 s.active=1;
 s.machine.float.x=1660;
 Object.assign(s.heroes[1],{x:1660,y:956,ground:true});
 run(.01,{sword:true});run(.01,{interact:true});
 run(11,{right:true});run(12);
 assert.equal(cues('orbitLatch').length,1);
 assert.equal(cues('unlock').length,1);
 assert.equal(cues('gateStop').length,1);
 assert.ok(cues('gateStop')[0].time>cues('unlock')[0].time);
 assert.ok(cues('sewerWater').length>2);
});
