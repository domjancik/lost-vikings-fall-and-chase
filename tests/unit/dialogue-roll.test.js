import test from 'node:test';
import assert from 'node:assert/strict';
import {createDialogueRoll} from '../../src/audio/dialogue.js';
import {fallCues} from '../../src/audio/fall-sfx.js';
import {createState,step} from '../../src/core/engine.js';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {dialogueLayout} from '../../src/levels/pub/dialogue.js';

test('the opening mentions an absent friend without identifying the maker in the chapter cards',()=>{
 const s=createState(11,'cycle');
 for(let i=0;i<240;i++)step(s,{},1/120);
 const line=dialogueLayout(s,{x:s.heroes[s.active].x-160},{width:320,mobile:true});
 assert.match(line.text,/months since Knut.*drink/);
 for(const id of campaignOrder('fall',21)){
  const {name,story,subtitle,hint}=createState(id,'cycle').level;
  assert.doesNotMatch([name,story,subtitle,hint].join(' '),/Knut/i);
 }
});

test('refreshing an identical line leaves the name visible and the same beat plays only once',()=>{
 const roll=createDialogueRoll(),s={time:3},sounds=[];
 const label={speaker:'OLAF',t:'OLAF: Let me see.',prefix:6};
 const draw=()=>roll(s,{...label},name=>sounds.push(name));
 assert.equal(label.t.slice(0,draw()),'OLAF: L');
 assert.equal(draw(),7);
 assert.deepEqual(sounds,['talklowA']);
 s.time+=.2;
 assert.ok(draw()>7);
 s.time+=.32;
 assert.equal(draw(),label.t.length);
 const n=sounds.length;
 s.time+=1;
 assert.equal(draw(),label.t.length);
 assert.equal(sounds.length,n);
 assert.equal(roll(s,{t:'USE · OFFER A HAND'},assert.fail),18);
 assert.equal(draw(),7);
});

test('brief scripted lines finish before their next cue and use registered sounds',()=>{
 for(const [speaker,t,seconds] of [
  ['KNUT','Oh. That’s ice.',1.2],['KNUT','Just let me finish this one.',1.55],
  ['BALEOG','There is no seam in the glass.',1.6],['ERIK','It made another one.',1.7],
  ['ERIK','That voice… Knut?',1.25],['KNUT','One more. Then I’ll come.',1.45],
  ['ASTRID','Three, as usual?',2.3],['OLAF','Four.',2.05]
 ]){
  const roll=createDialogueRoll(),s={time:0},label={speaker,t};
  let count=0,beats=0;
  for(;s.time<seconds-.4;s.time+=1/60)count=roll(s,label,(name,pitch)=>{
   assert.ok(fallCues[name]&&pitch>0);
   beats++;
  });
  assert.equal(count,t.length,t);
  assert.ok(beats>0&&beats<t.length/2);
 }
});

test('punctuation holds the next word and missed frames never queue a burst',()=>{
 const roll=createDialogueRoll(),s={time:0},label={speaker:'KNUT',t:'No. I need that. Make another!'};
 let calls=0;
 const draw=()=>roll(s,label,()=>calls++);
 draw();s.time=.14;
 assert.equal(draw(),3);
 s.time=3;
 assert.equal(draw(),label.t.length);
 assert.equal(calls,1);
 assert.equal(roll({time:3},label,()=>calls++),1);
 assert.equal(calls,2);
});
