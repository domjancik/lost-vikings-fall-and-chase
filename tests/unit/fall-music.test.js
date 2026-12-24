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
 const order=campaignOrder('fall',21);
 assert.deepEqual(order.map(id=>themeFor('fall',id)),[
  ...Array(4).fill('tumble'),...Array(8).fill('ratchet'),...Array(7).fill('pursuit')
 ]);
 for(const name of ['cycle','arcade','story'])for(const id of order)assert.equal(themeFor(name,id),undefined);
});

test('a single loop continues across chapters and resumes at the right position',async()=>{
 const {audio,score,requests,voices,run,complete}=fixture();
 run(11,false);
 assert.equal(requests.length,0);
 run(11);run(11);await complete(0);run(11);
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

test('late loads cannot play in the wrong chapter or over the closing toast',async()=>{
 const {score,requests,voices,run,complete}=fixture();
 run(11);run(7);
 assert.ok(requests[0].signal.aborted);
 await complete(1);await complete(0);run(7);
 assert.equal(score.playing,'ratchet');
 run(20);await complete(2);run(20,true,{phase:'hoist'});
 assert.equal(score.playing,'pursuit');
 assert.ok(voices[0].stopAt);
 run(20,true,{phase:'dawn',age:31});
 assert.equal(voices[1].gain.value,0);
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
