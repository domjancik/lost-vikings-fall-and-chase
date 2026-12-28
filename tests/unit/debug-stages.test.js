import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {step} from '../../src/core/engine.js';
import {stages,seekStage} from '../../src/app/debug-stages.js';

for(const id of [...campaignOrder('fall',22),14,16])test('Debug exit reaches real victory for Fall room '+id,async()=>{
 const {state,preview}=await seekStage(id,'exit');
 assert.equal(state.round,id);
 assert.ok(!state.failed&&!state.won);
 assert.ok(stages[id].length>=3);
 let input;
 while((input=preview()))step(state,input,1/120);
 assert.ok(state.won&&!state.failed);
});
test('The dragon checkpoint hands over live controls before the laser',async()=>{
 const {state,preview}=await seekStage(2,34);
 assert.equal(preview,null);
 assert.ok(state.machine.highReached&&!state.machine.safety);
 assert.equal(state.active,0);
 assert.ok(state.heroes[0].x>1800);
});
