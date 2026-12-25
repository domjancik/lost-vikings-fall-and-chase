import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {createDetails} from '../../src/audio/details.js';
import {createSoundEvents} from '../../src/audio/audio-events.js';
import {fallCues,clips} from '../../src/audio/fall-sfx.js';

test('detail mixer follows chapter resets and emits playable samples',()=>{
 const observe=createDetails(),events=createSoundEvents();
 for(const id of campaignOrder('fall',21)){
  const s=createState(id,'cycle');
  for(let frame=0;frame<500;frame++){
   step(s,{},1/60);
   const cues=events(s);
   observe(s,cues);
   for(const e of cues.filter(c=>c.detail)){
    assert.ok(clips[fallCues[e.name]?.[0]],e.name);
    assert.ok(Number.isFinite(e.x+e.pitch+e.volume),e.name);
   }
  }
 }
});

test('passenger contact, wind, immersion and warning priority',()=>{
 const s=createState(3,'cycle'),observe=createDetails();
 const check=(...cues)=>{observe(s,cues);return cues.map(e=>e.name);};
 check();
 s.heroes[0].support=2;
 Object.assign(s.heroes[2],{shieldUp:true,ground:false,vy:100});
 assert.deepEqual(check(),['glide','hallCreak','hallWood']);
 assert.deepEqual(check(),[]);
 s.time+=.5;
 const impact={name:'impact',id:1};
 s.heroes[1].underwater=true;
 assert.deepEqual(check(impact,{name:'lowAir'}),['impact','lowAir']);
 assert.equal(impact.submerged,true);
 s.time+=.5;
 assert.deepEqual(check(),[]);
 s.time+=.6;
 assert.deepEqual(check(),['glide']);
});
