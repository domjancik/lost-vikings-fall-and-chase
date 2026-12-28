import test from 'node:test';
import assert from 'node:assert/strict';
import {dialogueLayout} from '../../src/render/dialogue-panel.js';
test("Astrid's handoff leaves the shield clear in landscape",()=>{
 const label={t:'ASTRID: Steady now. Three cups for the usual table.',prefix:8,keepRightClear:true};
 const panel=dialogueLayout(label,{x:387,y:157},{width:717,height:390},.75);
 assert.ok(panel.x+panel.w<=425);
 assert.ok(panel.tail.x>360&&panel.tail.x<399);
});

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

test('panels move in full world cells across zoom and fractional density changes',()=>{
 for(const [width,height] of [[430,780],[844,390],[1280,720],[2080,720]]){
  for(const zoom of [1,1.5,2])for(const dpr of [1,1.25,1.5,2,3]){
   const scale=height/Math.round(790/zoom),view={width,height};
   for(const x of [1,width/2,width-1]){
    const p=dialogueLayout({t:'There you are. I got the fire right.',insetTop:84},{x,y:height*.4},view,scale,dpr);
    for(const extent of [p.x,p.y,p.w,p.h]){
     const cells=extent/(2*scale);
     assert.ok(Math.abs(cells-Math.round(cells))<1e-6);
    }
    assert.ok(p.x+p.w<=width&&p.y+p.h<=height);
    assert.ok(Number.isInteger(p.cells.step));
   }
  }
 }
});
