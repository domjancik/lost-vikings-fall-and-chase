import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {themeFor,createFallMusic} from '../../src/audio/fall-music.js';

function fixture(){
 const requests=[],voices=[];
 const context={
  currentTime:0,state:'running',
  decodeAudioData:async()=>({duration:24}),
  createBufferSource(){
   const source={
    connect(node){this.gain=node.gain}, disconnect(){},
    start(at,offset){this.offset=offset}, stop(at){this.stopAt=at}
   };
   voices.push(source);
   return source;
  },
  createGain(){return {gain:{setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}}}
 };
 const audio={enabled:true,context};
 const score=createFallMusic(audio,(path,{signal})=>new Promise(resolve=>{
  requests.push({path,signal,complete:()=>resolve({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)})});
 }));
 const run=(round,playing=true,machine={phase:'play'})=>score.sync('fall',{round,machine},playing);
 const complete=async i=>{requests[i].complete();await new Promise(resolve=>setImmediate(resolve))};
 return {audio,score,requests,voices,run,complete};
}

test('music follows the active campaign order only',()=>{
 const order=campaignOrder('fall',22);
 assert.deepEqual(order.map(id=>themeFor('fall',id)),[
  'tumble','sluice','sluice',...Array(7).fill('ratchet'),...Array(6).fill('pursuit')
 ]);
 for(const name of ['cycle','arcade','story','deleted'])for(const id of order)assert.equal(themeFor(name,id),undefined);
});

test('a single loop continues across chapters and resumes at the right position',async()=>{
 const {audio,score,requests,voices,run,complete}=fixture();
 run(10,false);
 assert.equal(requests.length,0);
 run(10);run(10);await complete(0);run(10);
 run(10);run(4);
 assert.equal(requests.length,1);
 assert.equal(voices.length,1);
 assert.ok(voices[0].loop);
 audio.context.currentTime=27;
 run(4,false);
 assert.equal(score.playing,'');
 audio.context.currentTime=100;
 run(4);
 assert.equal(voices[1].offset,3);
 audio.enabled=false;run(4);
 assert.ok(voices[1].stopAt);
 assert.equal(score.playing,'');
});

test('late loads cannot play in the wrong chapter or over the rescue',async()=>{
 const {score,requests,voices,run,complete}=fixture();
 run(11);run(7);
 assert.ok(requests[0].signal.aborted);
 await complete(1);await complete(0);run(7);
 assert.equal(score.playing,'ratchet');
 run(20,true,{phase:'hoist'});
 run(20,true,{phase:'free'});
 assert.ok(requests[2].signal.aborted);
 await complete(4);await complete(3);await complete(2);run(20,true,{phase:'rest'});
 assert.equal(score.playing,'homecoming');
 assert.ok(voices[0].stopAt);
 score.sync('cycle',{round:1},true);
 assert.equal(score.playing,'');
});

test('only warnings duck music, and the envelope ends with the warning or room',async()=>{
 const {score,voices,complete}=fixture();
 const state={round:5,time:6,machine:{}};
 const sync=()=>score.sync('fall',state,true);
 sync();await complete(0);sync();
 const gain=voices[0].gain;
 const normal=gain.value;
 score.warn(state,'step');sync();
 assert.equal(gain.value,normal);
 score.warn(state,'wardenCharge');sync();
 assert.ok(gain.value<normal);
 state.time+=2;sync();
 assert.equal(gain.value,normal);
 score.warn(state,'wardenDrop');sync();
 assert.ok(gain.value<normal);
 score.sync('fall',{...state,time:0},true);
 assert.equal(gain.value,normal);
});

test('Pursuit gets a two-decibel lift without changing the other acts',async()=>{
 const {run,complete,voices}=fixture();
 const levels=[];
 for(const [index,id] of [11,3,19].entries()){
  run(id);await complete(index);run(id);
  levels.push(voices[index].gain.value);
 }
 assert.equal(levels[0],levels[1]);
 assert.ok(Math.abs(20*Math.log10(levels[2]/levels[1])-2)<.001);
});

test('both Resistance recordings resume in phase after pausing the fight',async()=>{
 const {run,complete,audio,voices}=fixture();
 const machine={phase:'hoist',hits:1,jack:1};
 run(20,true,machine);await complete(0);await complete(1);run(20,true,machine);
 audio.context.currentTime=26.025;run(20,false,machine);
 audio.context.currentTime=31;run(20,true,machine);
 assert.equal(voices[2].offset,voices[3].offset);
 assert.ok(Math.abs(voices[2].offset-2)<.001);
 assert.equal(voices[2].gain.value,.58);
});
test('the knock starts resistance and the two horizon waits never start the tavern early',async()=>{
 const {run,complete,audio,voices,requests,score}=fixture();
 audio.context.decodeAudioData=async()=>({duration:84});
 const phase=(phase,age=0,playing=true)=>run(20,playing,{phase,age});
 phase('welcome');await complete(0);phase('welcome');
 assert.equal(score.playing,'pursuit');
 phase('rise');await complete(1);await complete(2);phase('rise');phase('hoist');
 assert.equal(score.playing,'resistance');
 assert.equal(voices[1].gain.value,0);
 for(const [props,mix] of [[{hits:1},.32],[{jack:1},.58],[{broken:true},.8],[{cutAt:0},1]]){
  run(20,true,{phase:'hoist',...props});
  assert.equal(voices[1].gain.value,mix);
  assert.equal(voices[2].gain.value,(1-mix)*10**(-.8/20));
  assert.equal(voices.length,3);
 }
 phase('free');await complete(3);phase('free');phase('rest');phase('walk');
 assert.equal(voices[1].stopAt,voices[2].stopAt);
 assert.equal(score.playing,'homecoming');
 assert.equal(voices[3].loopEnd,36.95);
 phase('dawn');phase('dawn',18);
 assert.equal(voices[4].offset,36.95);
 assert.equal(voices[4].loopEnd,60);
 audio.context.currentTime=50;
 phase('dawn',23.96,false);phase('dawn',23.96);
 assert.ok(Math.abs(voices[5].offset-40.85)<.001);
 phase('dawn',24);
 assert.equal(voices[6].offset,60);
 assert.equal(voices[6].loop,false);
 const level=voices[6].gain.value;
 phase('dawn',41);
 assert.ok(voices[6].gain.value>0&&voices[6].gain.value<level);
 assert.equal(requests.length,4);
 assert.equal(voices.length,7);
});
