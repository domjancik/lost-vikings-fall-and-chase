// One scale per source. All crops and pivots are on the destination grid.
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
fs.mkdirSync('assets/orchard',{recursive:true});
for(const [id,w,h] of [['stage',836,470],['native-wheel',512,512],['native-poses',324,243],['native-parts',320,213]]){
 const raw=PNG.sync.read(fs.readFileSync('assets/concepts/orchard/'+id+'.png'));
 const data=Buffer.from(prepareScenePixels(raw.data,raw.width,raw.height,w,h,{preserveAlpha:id!=='stage'}));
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
