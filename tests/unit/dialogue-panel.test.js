import test from 'node:test';
import assert from 'node:assert/strict';
import {dialogueLayout} from '../../src/render/dialogue-panel.js';

test('split dialogue wraps the body alone and stays clear of the picker',()=>{
 const body='Select Olaf’s portrait, press ACTION to raise his shield. Select Erik, jump with ACTION onto it, then to the loft. USE takes the key.';
 for(const [width,height] of [[260,568],[440,320],[710,390],[1280,720]]){
  for(const x of [1,width/2,width+70])for(const y of [16,height/2,height-3]){
   const p=dialogueLayout({prefix:9,t:'HALLDOR: '+body},{x,y},{width,height},1);
   assert.equal(p.lines.map(l=>l.text).join(' '),body);
   assert.ok(p.x>=0&&p.x+p.w<=width&&p.y>=0&&p.y+p.h<=height);
   for(const line of p.lines){
    assert.equal(line.x,p.x+62*p.k);
    assert.ok(line.x+line.width<=p.x+p.w-p.padding);
    assert.ok(line.y+p.fontSize<=p.y+p.h);
   }
  }
 }
});
