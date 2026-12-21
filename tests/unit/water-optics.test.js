import test from 'node:test';
import assert from 'node:assert/strict';
import {waterRefractionBands,waterFlowPhase} from '../../src/levels/water/optics.js';

test('stream highlights travel down rather than up', () => {
  assert.equal(waterFlowPhase(600,0),waterFlowPhase(604,1/24));
  assert.notEqual(waterFlowPhase(600,0),waterFlowPhase(596,1/24));
});
test('refraction samples only submerged scene pixels, excluding air pockets', () => {
  const pocket={x:900,y:800,w:80,h:60};
  const bands=waterRefractionBands(540,[pocket],1,{x:800,y:760,width:400,height:180});
  assert.ok(bands.some(b=>b.x!==b.sourceX));
  for(const b of bands){
    for(const x of [b.x,b.sourceX]) {
      assert.ok(x>=800 && x+b.w<=1200);
      assert.ok(!(b.y<pocket.y+pocket.h&&b.y+b.h>pocket.y&&x<pocket.x+pocket.w&&x+b.w>pocket.x));
    }
    assert.ok(b.y>=760&&b.y+b.h<=940);
    for(const v of [b.x,b.sourceX,b.y,b.w,b.h])assert.equal(v%2,0);
  }
  assert.deepEqual(waterRefractionBands(950,[],1,{x:0,y:0,width:400,height:500}),[]);
});

import {lockBasin,ferryDeck,low,mid,high} from '../../src/levels/echo/kingdom.js';

test('Kingdom • refraction tracks the lock, preserving both banks and the passenger deck',()=>{
 const view={x:600,y:0,width:1200,height:1500};
 for(const surface of [low,mid,high,614.7])for(const x of [760,1071.3,1650,1900]){
  const deck=ferryDeck({machine:{surface,landed:x===1900},heroes:[{}, {x}]});
  const bands=waterRefractionBands(deck.y,[deck],1,view,lockBasin);
  assert.ok(bands.some(b=>b.x!==b.sourceX&&b.y>=deck.y+deck.h));
  for(const b of bands){
   assert.ok(b.y>=deck.y&&b.y+b.h<=lockBasin.bottom);
   for(const a of [b.x,b.sourceX]){
    assert.ok(a>=lockBasin.left&&a+b.w<=lockBasin.right);
    assert.ok(b.y>=deck.y+deck.h||a+b.w<=deck.x||a>=deck.x+deck.w);
   }
  }
 }
});
