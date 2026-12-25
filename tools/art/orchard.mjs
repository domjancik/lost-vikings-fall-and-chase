import {recoverPlane} from './scene/recover-plane.mjs';
// One scale per source. All crops and pivots are on the destination grid.
import {orchardRows} from '../../src/levels/orchard/campaign.js';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
fs.mkdirSync('assets/orchard',{recursive:true});
for(const [id,w,h] of [['climb',176,88],['valley',836,470],['aqueduct',836,470],['masonry',836,470],['native-wheel',512,512],['native-poses',324,243],['native-parts',320,213]]){
 const raw=PNG.sync.read(fs.readFileSync('assets/concepts/orchard/'+id+'.png'));
 const data=['valley','aqueduct'].includes(id)?recoverPlane(raw,w,h,{rounded:true}).data:
  Buffer.from(prepareScenePixels(raw.data,raw.width,raw.height,w,h,{preserveAlpha:id!=='valley'}));
 // Register the egg separately. Its shell spans fewer source blocks
 // than the swordsman's silhouette on the same sheet.
 if(id==='climb'){
  const eggs=prepareScenePixels(raw.data,raw.width,raw.height/2,208,52,{preserveAlpha:true});
  for(let i=0;i<4;i++)for(let y=0;y<44;y++){
   const from=((y+4)*208+i*52+4)*4;
   data.set(eggs.subarray(from,from+176),(y*w+i*44)*4);
  }
 }
 // The climb row was drawn on a coarser pitch than the machinery.
 // Keep its eight cells together on the same ~30-pixel body grid as the walk.
 if(id==='native-parts'){
  const grip=prepareScenePixels(raw.data,raw.width,256,248,41,{preserveAlpha:true});
  data.fill(0,0,w*54*4);
  for(let y=0;y<41;y++)data.set(grip.subarray(y*992,y*992+992),y*w*4);
 }
 for(let i=3;i<data.length;i+=4)data[i]=data[i]<125?0:255;
 fs.writeFileSync('assets/orchard/'+id+'.png',PNG.sync.write({width:w,height:h,data}));
}

// Isolate the hanging garden below the walkable lip. No sky or stage
// architecture from the composition study is part of this foreground crop.
const study=PNG.sync.read(fs.readFileSync('assets/concepts/orchard/stage.png'));
const garden=prepareScenePixels(study.data,study.width,study.height,836,470).subarray(399*836*4);
fs.writeFileSync('assets/orchard/garden.png',PNG.sync.write({width:836,height:71,data:Buffer.from(garden)}));

// Pack only the two visible vault margins. Each row follows the gameplay
// contour exactly. Sample the whole plate before cropping to avoid edge bleed.
const vault=PNG.sync.read(fs.readFileSync('assets/concepts/orchard/vault.png'));
const plate=Buffer.from(prepareScenePixels(vault.data,vault.width,vault.height,836,470));
const strip=112,edges=Buffer.alloc(2*strip*470*4);
for(const [y,left,right] of orchardRows){
 if(y>=940)break;
 const a=left/2,b=(1672-right)/2;
 if(Math.max(a,b)>strip)throw Error('Orchard contour exceeds vault margins');
 const line=y/2*836;
 plate.copy(edges,4*y*strip,4*line,4*(line+a));
 plate.copy(edges,4*((y+2)*strip-b),4*(line+836-b),4*(line+836));
}
fs.writeFileSync('assets/orchard/vault.png',PNG.sync.write({width:2*strip,height:470,data:edges}));
