import {recoverPlane} from './scene/recover-plane.mjs';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
const read=id=>PNG.sync.read(fs.readFileSync('assets/concepts/observatory/'+id+'.png'));
function save(id,p){
 if(id!=='sky')for(let i=0,d=p.data;i<d.length;i+=4){
  const excess=Math.min(d[i],d[i+2])-d[i+1];
  if(excess>100||excess>22&&d[i+1]<10)d.fill(0,i,i+4);
  else if(excess>22){d[i]-=excess;d[i+2]-=excess}
 }
 for(let i=3;i<p.data.length;i+=4)p.data[i]=p.data[i]<130?0:255;
 fs.writeFileSync('assets/observatory/'+id+'.png',PNG.sync.write(p));
}
const resize=(p,width,height)=>({width,height,data:Buffer.from(prepareScenePixels(p.data,p.width,p.height,width,height,{preserveAlpha:true}))});
function crop(p,x,y,width,height){
 const b=new PNG({width,height});PNG.bitblt(p,b,x,y,width,height,0,0);return b;
}
function key(p){
 const d=p.data;
 for(let i=0;i<d.length;i+=4)if(d[i]>120&&d[i+2]>120&&d[i+1]<Math.min(d[i],d[i+2])*.52)d.fill(0,i,i+4);
 return p;
}
const bg=read('back');
save('sky',recoverPlane(crop(bg,0,20,1360,764),836,470,{rounded:true}));
const mid=new PNG({width:836,height:240});
PNG.bitblt(recoverPlane(key(crop(bg,0,798,1360,359)),836,221,{rounded:true}),mid,0,0,836,221,0,19);
save('arcade',mid);
save('hardware',resize(key(read('kit')),300,201));
save('station',resize(key(read('station')),340,220));
