import test from 'node:test';
import assert from 'node:assert/strict';
import {checkDraw,checkReceipt,checkArt} from '../../tools/release/art-check.mjs';
import {repositoryRoot} from '../../tools/build/manifest.mjs';
import {readFile} from 'node:fs/promises';
import path from 'node:path';

const file={source:'assets/demo/hero.png',sourceSha256:'a'.repeat(64)};
const draw={asset:file.source,crop:[32,0,32,32],dest:[32,32],smoothing:false};
const accepted={verdict:'accepted'};
const receipt=()=>({
 reviewVersion:3,publicationAllowed:true,captureSkin:'imagegen90',kind:'animation',
 sha256:file.sourceSha256,sourceGate:accepted,runtimeGate:accepted,aestheticGate:accepted,
 artReviewer:'iris',motionReviewer:'leo',motionGate:{...accepted,evidence:{}},
 comparison:'Armour, shoulders and soles retained through stride.',
 views:[1,2,1.5].map(zoom=>({mobile:zoom===1.5,capture:{sha256:String(zoom)},camera:{width:960,height:526,zoom},draws:[draw]}))
});
test('reject Nursery press, cart, large gear, deck joint and direct atlas resize',()=>{
 for(const [w,h,dw,dh] of [[48,48,51,63],[48,48,57,34],[48,48,102,102],[48,48,20,20],[760,504,420,278]]){
  assert.throws(()=>checkDraw({...draw,crop:[0,0,w,h],dest:[dw,dh]}),/mismatch/);
 }
 assert.doesNotThrow(()=>checkDraw(draw));
 assert.throws(()=>checkDraw({...draw,smoothing:true}));
});
test('review cannot transfer to new bytes, another asset or a missing view',()=>{
 assert.doesNotThrow(()=>checkReceipt(receipt(),file));
 for(const mutate of [
  g=>g.views[1].capture=g.views[0].capture,g=>g.sha256='old',g=>g.views.pop(),g=>g.views[1].camera.zoom=1,
  g=>g.views[1].draws=[{...draw,asset:'another.png'}],
  g=>g.artReviewer=g.motionReviewer,g=>delete g.motionGate,g=>delete g.comparison,
  g=>g.aestheticGate={verdict:'pending'},g=>{g.kind='scenery';g.preparation='stretch';}
 ]){
  const g=receipt();mutate(g);assert.throws(()=>checkReceipt(g,file));
 }
});
test('replacing an existing atlas or adding a new one requires a receipt',async()=>{
 const legacy=JSON.parse(await readFile(path.join(repositoryRoot,'config/legacy-art-9a40dd0.json')));
 const source='assets/nursery/kit.png';
 await checkArt(repositoryRoot,[{source,sourceSha256:legacy[source]}]);
 for(const f of [file,{...file,source}])await assert.rejects(checkArt(repositoryRoot,[f]),/requires config\/art-reviews/);
});
