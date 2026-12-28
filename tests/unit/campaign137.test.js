import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignOrder,campaignNext,campaignPrevious,campaignPosition} from '../../src/campaigns/machines/cycle-order.js';
import {campaignFamily,campaignRoundKey,resumeRound} from '../../src/app/campaign-progress.js';
import {campaignChoices} from '../../src/app/campaign-picker.js';
import {createState} from '../../src/core/engine.js';
const fall=[11,10,4,2,3,7,5,8,9];
test('The Fall & The Chase has the requested order and leaves only the other machine rooms',()=>{
 assert.deepEqual(campaignOrder('fall',12),fall);
 assert.deepEqual(campaignOrder('cycle',12),[1,6]);
 assert.deepEqual([...fall,...campaignOrder('cycle',12),...campaignOrder('deleted',12)].sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i));
 assert.equal(campaignChoices.find(c=>c.id==='fall').name,'The Fall & The Chase');
});
test('every campaign chapter dispatches its original simulation and advances in order',()=>{
 const mechanics=['alehall','sewer','water','momentum','clockwork','freight','warden','orbit','lode'];
 fall.forEach((id,i)=>{
  assert.equal(createState(id,campaignFamily('fall')).level.mechanic,mechanics[i]);
  assert.equal(campaignPosition('fall',id,12),i);
  assert.equal(campaignNext('fall',id,12),fall[(i+1)%fall.length]);
  assert.equal(campaignPrevious('fall',id,12),fall[i-1]??null);
 });
 assert.equal(campaignNext('fall',9,12,false),null);
 assert.equal(campaignNext('cycle',6,12,false),null);
 assert.equal(campaignNext('cycle',6,12),1);
});
test('resume preserves stable IDs, migrates moved saves and rejects out-of-campaign or corrupt saves',()=>{
 const storage=values=>({getItem:key=>values[key]??null});
 assert.equal(resumeRound(storage({}),'fall',12),11);
 assert.equal(resumeRound(storage({'last-call-cycle52-round':'8'}),'fall',12),8);
 assert.equal(resumeRound(storage({'last-call-cycle52-round':'8'}),'cycle',12),1);
 assert.equal(resumeRound(storage({'last-call-cycle52-round':'6'}),'cycle',12),6);
 assert.equal(resumeRound(storage({[campaignRoundKey('fall')]:'0'}),'fall',21),13);
 for(const invalid of ['1','12','NaN','','1.5','-1'])assert.equal(resumeRound(storage({[campaignRoundKey('fall')]:invalid}),'fall',12),11);
 assert.notEqual(campaignRoundKey('fall'),campaignRoundKey('cycle'));
 assert.equal(resumeRound({getItem(){throw Error('blocked');}},'fall',12),11);
});

test('All 22 machine rooms have a single home and each cut save resumes on its successor',()=>{
 const main=[...fall,13,15,17,21,18,19,20],removed=[0,12,14,16];
 assert.deepEqual(campaignOrder('fall',22),main);
 assert.deepEqual(campaignOrder('deleted',22),removed);
 assert.deepEqual(campaignOrder('cycle',22),[1,6]);
 assert.equal(new Set(campaignChoices.map(c=>campaignRoundKey(c.id))).size,5);
 for(const [index,id] of removed.entries()){
  const storage={getItem:key=>key===campaignRoundKey('cycle')?null:String(id)};
  assert.equal(resumeRound(storage,'fall',22),[13,21,15,17][index]);
  assert.equal(resumeRound(storage,'deleted',22),id);
  assert.equal(campaignNext('deleted',id,22),removed[(index+1)%4]);
  assert.equal(campaignFamily('deleted'),'cycle');
 }
 for(const [index,id] of main.entries())assert.equal(campaignNext('fall',id,22,false),main[index+1]??null);
});
