import {PNG} from 'pngjs';
import {paletteC} from './fall-palette.mjs';
import fs from 'node:fs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
const read=name=>PNG.sync.read(fs.readFileSync('assets/overload/'+name+'.png'));
const sky=read('sky'),sheet=read('hardware');
const distance=PNG.sync.write({width:768,height:512,data:Buffer.from(prepareScenePixels(sky.data,sky.width,sky.height,768,512))});
fs.mkdirSync('assets/palette-source/overload',{recursive:true});
fs.writeFileSync('assets/palette-source/overload/distance.png',distance);
const plane=PNG.sync.read(distance);
plane.data=paletteC(plane.data,768,512);
fs.writeFileSync('assets/overload/distance.png',PNG.sync.write(plane,{deflateLevel:9}));
const kit=new PNG({width:192,height:192});
for(let y=0;y<192;y++)for(let x=0;x<192;x++){
 const k=4*(Math.floor((y+.5)*sheet.height/192)*sheet.width+Math.floor((x+.5)*sheet.width/192));
 const [r,g,b]=sheet.data.subarray(k,k+3);
 if(r>90&&b>80&&g<Math.min(r,b)*.58)continue;
 kit.data.set([r,g,b,255],4*(192*y+x));
}
fs.writeFileSync('assets/overload/kit.png',PNG.sync.write(kit));
