import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {lateDetails} from '../../src/audio/late-details.js';
import {fallCues} from '../../src/audio/fall-sfx.js';
import {toastAt,servedAt,setDownAt,cupImpact} from '../../src/levels/chair/campaign.js';

function listen(id){
 const s=createState(id,'cycle'),old={},events=[];
 function read(){
  lateDetails(s,old,(name,x,volume,pitch)=>{
   assert.ok(fallCues[name]&&Number.isFinite(x)&&volume<1&&pitch>0);
   events.push({name,x,pitch});
  });
 }
 function advance(ticks){
  for(let i=0;i<ticks;i++){step(s,{},1/120);read();}
 }
 read();
 assert.deepEqual(events,[]);
 return {s,m:s.machine,events,read,advance};
}

test('late details leave idle rooms and Nightshift’s existing current bed alone',()=>{
 for(const id of [13,12,15,16,17,18,19,20]){
  const {advance,events}=listen(id);
  advance(150);
  assert.deepEqual(events,[],String(id));
 }
});

test('orchard buckets sound on filling and emptying despite in-place mutation',()=>{
 const {m,advance,events}=listen(13);
 m.water=.01;
 advance(720);
 assert.ok(events.some(e=>e.name==='sewerSplash'));
 assert.ok(events.some(e=>e.name==='wetL'));
 assert.ok(events.length<14);
});

test('nursery feeder accents just the two ends of the stack',()=>{
 const {m,advance,events}=listen(12);
 m.bricks=10;m.unloadAt=0;
 advance(29);
 assert.equal(events.length,0);
 advance(100);
 assert.deepEqual(events.map(e=>e.x),[296,322]);
 assert.notEqual(events[0].pitch,events[1].pitch);
});

test('umbrella gust and steering jet only play on entering the motion',()=>{
 const garden=listen(15),ship=listen(17);
 Object.assign(garden.s.heroes[2],{x:1420,y:500,float:true});
 Object.assign(ship.s.heroes[0],{form:0,steering:true,angle:.1});
 for(let i=0;i<30;i++){
  garden.s.heroes[2].x++;
  ship.s.heroes[0].angle+=.02;
  garden.read();ship.read();
 }
 assert.deepEqual(garden.events.map(e=>e.name),['jump']);
 assert.deepEqual(ship.events.map(e=>e.name),['pump']);
});

test('hot stone settles after the break and the eagle beats twice on its rise',()=>{
 const rock=listen(16),bird=listen(18);
 Object.assign(rock.m,{heat:1,cut:1});
 rock.advance(35);
 assert.equal(rock.events.length,0);
 rock.advance(120);
 assert.deepEqual(rock.events.map(e=>e.name),['dirtR']);
 Object.assign(bird.m,{spirit:'docking',transfer:1});
 bird.advance(240);
 assert.deepEqual(bird.events.map(e=>e.name),['cupThrow','cupThrow']);
});

test('the broken cup lands once, on impact',()=>{
 const {m,events,read}=listen(20);
 m.phase='free';m.age=0;read();
 m.age=cupImpact;read();read();
 assert.deepEqual(events.map(e=>e.name),['cupLand']);
});
test('the cup taps the table only after the silent sip',()=>{
 const {m,events,read}=listen(20);
 m.phase='dawn';m.age=servedAt;read();
 assert.deepEqual(events,[]);
 m.age=toastAt;read();
 assert.deepEqual(events,[]);
 m.age=setDownAt;read();read();
 assert.deepEqual(events.map(e=>e.name),['cupLand']);
});
