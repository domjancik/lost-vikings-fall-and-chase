import {recoverPlane} from './scene/recover-plane.mjs';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
const read=id=>PNG.sync.read(fs.readFileSync('assets/concepts/chair/'+id+'.png'));
function save(id,p){
 if(id!=='dawn'&&id!=='crew')for(let i=0,d=p.data;i<d.length;i+=4){
  const excess=Math.min(d[i],d[i+2])-d[i+1];
  if(excess>100||excess>22&&d[i+1]<10)d.fill(0,i,i+4);
  else if(excess>22){d[i]-=excess;d[i+2]-=excess}
 }
 for(let i=3;i<p.data.length;i+=4)p.data[i]=p.data[i]<130?0:255;
 fs.writeFileSync('assets/chair/'+id+'.png',PNG.sync.write(p));
}
const resize=(p,width,height)=>({width,height,data:Buffer.from(prepareScenePixels(p.data,p.width,p.height,width,height,{preserveAlpha:true}))});
function key(p){
 const d=p.data;
 for(let i=0;i<d.length;i+=4)if(d[i]>120&&d[i+2]>120&&d[i+1]<Math.min(d[i],d[i+2])*.52)d.fill(0,i,i+4);
 return p;
}

save('dawn',recoverPlane(read('dawn'),960,640));
for(const [name,size] of [['machine',128],['crew',32],['orbs',48]]){
 const p=resize(key(read(name==='orbs'?'maker':name)),4*size,(name==='crew'?4:3)*size);
 save(name,p);
 const rects=[];
 for(let j=0;j<(name==='crew'?16:12);j++){
  let l=size,r=0,t=size,b=0;
  const x=j%4*size,y=Math.floor(j/4)*size;
  for(let u=0;u<size;u++)for(let v=0;v<size;v++){
   if(p.data[((v+y)*p.width+u+x)*4+3]){
    l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
   }
  }
  rects.push([x+l,y+t,r-l+1,b-t+1]);
 }
 console.log(name,JSON.stringify(rects));
}
