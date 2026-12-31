import {test} from 'node:test';
import assert from 'node:assert/strict';
import {frameBudget} from '../../src/render/frame-budget.js';

test('degrade only on sustained slow play and recover one step at a time',()=>{
 const sample=frameBudget();
 let time=0,last;
 sample(time);
 function play(n,ms){
  for(let i=0;i<n;i++)last=sample(time+=ms)??last;
  return last.tier;
 }
 assert.equal(play(120,1000/30),0);
 assert.equal(play(20,50),0);
 sample(time+=30000,false);
 assert.equal(play(20,50),0);
 assert.equal(play(20,50),1);
 assert.equal(play(40,50),2);
 assert.equal(play(510,30),2);
 assert.equal(play(450,20),1);
 assert.equal(play(450,20),0);
});
