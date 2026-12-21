import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {safeRelative} from '../build/manifest.mjs';
import {validateVisualGates} from './visual-gates.mjs';

const readJson=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const image=/\.(png|jpe?g|webp|avif|gif|svg)$/i;

export function checkDraw({crop,dest,smoothing}){
 if(!Array.isArray(crop)||crop.length!==4||!Array.isArray(dest)||dest.length!==2||
    ![...crop,...dest].every(Number.isInteger)||crop.some(n=>n<0)||dest.some(n=>n<=0)||smoothing!==false)
  throw Error('Missing or fractional native draw geometry or smoothing enabled');
 if(crop[2]!==dest[0]||crop[3]!==dest[1])
  throw Error(`Native draw mismatch: ${crop.slice(2).join('×')} → ${dest.join('×')}`);
}

export function checkReceipt(gate,file){
 const fail=reason=>{throw Error(file.source+': '+reason);};
 validateVisualGates(gate,file.source);
 if(gate.reviewVersion!==3||gate.sha256!==file.sourceSha256)fail('missing or stale v3 art receipt');
 if(!['sprite','animation','scenery','interface'].includes(gate.kind))fail('missing art kind');
 if(!gate.sourceGate?.verdict||!gate.runtimeGate?.verdict||!gate.comparison?.trim())fail('missing source, runtime or comparison evidence');
 if(gate.kind==='animation'){
  if(!gate.artReviewer||!gate.motionReviewer||gate.motionReviewer===gate.artReviewer||
     gate.motionGate?.verdict!=='accepted'||!gate.motionGate.evidence)
   fail('independent motion and art review required');
 }
 if(gate.kind==='scenery'&&!['native','prepareScenePixels'].includes(gate.preparation))
  fail('scenery needs a native plane or contrast-aware preparation');
 if(!Array.isArray(gate.views))fail('missing capture evidence');
 const captures=new Set();
 for(const [zoom,mobile] of [[1,false],[2,false],[1.5,true]]){
  const view=gate.views.find(v=>v.camera?.zoom===zoom&&v.mobile===mobile);
  if(!view?.capture||!(view.camera.width>0&&view.camera.height>0)||!view.draws?.length)
   fail('missing camera and draw evidence for '+zoom+'×');
  if(!view.capture.sha256||captures.has(view.capture.sha256))fail('missing or duplicate capture hash');
  captures.add(view.capture.sha256);
 }
 for(const view of gate.views){
  if(!view.draws?.length)fail('empty draw evidence');
  for(const draw of view.draws){
   if(draw.asset!==file.source)fail('draw evidence names another asset');
   checkDraw(draw);
  }
 }
}

// Existing bytes are grandfathered only to keep unrelated releases possible.
// A replacement at the same path needs its own evidence. Never update the snapshot.
export async function checkArt(root,files){
 const pictures=files.filter(f=>image.test(f.source));
 for(const file of files.filter(f=>f.source.endsWith('/visual-gates.json')))
  validateVisualGates(await readJson(path.join(root,file.source)),file.source);
 if(!pictures.length)return;
 const legacy=await readJson(path.join(root,'config/legacy-art-9a40dd0.json'));
 for(const file of pictures){
  if(legacy[file.source]===file.sourceSha256)continue;
  const receipt='config/art-reviews/'+file.source+'.json';
  const gate=await readJson(path.join(root,receipt)).catch(err=>{
   throw Error('New or changed art requires '+receipt+' ('+err.message+')');
  });
  checkReceipt(gate,file);
  for(const item of [gate.raw,gate.prompt,...gate.views.map(v=>v.capture),...(gate.kind==='animation'?[gate.motionGate.evidence]:[])]){
   if(!item?.path||!item.sha256)throw Error(receipt+': missing evidence path/hash');
   const bytes=await fs.readFile(path.join(root,safeRelative(item.path)));
   if(createHash('sha256').update(bytes).digest('hex')!==item.sha256)throw Error('Stale evidence: '+item.path);
  }
 }
}
