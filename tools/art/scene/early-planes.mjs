import fs from 'node:fs';
import {PNG} from 'pngjs';
import {recoverPlane} from './recover-plane.mjs';

// Standalone panoramas predating the chapter-specific JS packers.
const plates=[
 ['water92','scene-raw-v2','scene-native',960,640],
 ['warden89','scene-raw-v1','scene-native',960,720],
 ['cycle52','source-scene','scene',1066,600]
];
const selected=process.argv[2];
if(selected&&!plates.some(([id])=>id===selected))throw Error('Unknown plate');
for(const [id,raw,name,w,h] of plates){
 if(selected&&selected!==id)continue;
 const path=file=>'assets/'+id+'/'+file+'.png';
 const source=PNG.sync.read(fs.readFileSync(path(raw)));
 const result=recoverPlane(source,w,h,{rounded:true});
 fs.writeFileSync(path(name),PNG.sync.write(result));
}
