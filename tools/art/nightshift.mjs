import {recoverPlane} from './scene/recover-plane.mjs';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
const read=id=>PNG.sync.read(fs.readFileSync('assets/concepts/nightshift/'+id+'.png'));
function save(id,p){
 if(id==='hardware')for(let i=0,d=p.data;i<d.length;i+=4){
  const excess=Math.min(d[i],d[i+2])-d[i+1];
  if(excess>100||excess>22&&d[i+1]<10)d.fill(0,i,i+4);
  else if(excess>22){d[i]-=excess;d[i+2]-=excess}
 }
 for(let i=3;i<p.data.length;i+=4)p.data[i]=p.data[i]<130?0:255;
 fs.writeFileSync('assets/nightshift/'+id+'.png',PNG.sync.write(p));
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

const sky=recoverPlane(read('horizon'),960,640);
save('sky',sky);
const village=read('village');
// Key and despill before sampling. Low-value purple edge pixels include
// the dark metal tips of the steeples, not just the bright matte.
const roofs=crop(village,0,0,1536,432);
for(let i=0,d=roofs.data;i<d.length;i+=4){
 const spill=Math.min(d[i],d[i+2])-d[i+1];
 if(spill>90)d.fill(0,i,i+4);
 else if(spill>8){d[i]-=spill;d[i+2]-=spill;}
}
save('middle',recoverPlane(roofs,960,270));
save('workshop',resize(key(crop(village,0,512,1536,512)),512,171));
for(let i=0,d=sky.data;i<d.length;i+=4){
 const light=(d[i]+d[i+1])/510;
 d[i]=d[i]*light*.46;d[i+1]=d[i+1]*light*.78;d[i+2]=Math.min(255,d[i+2]*.79+30);
}
save('twilight',sky);
const hardware=resize(key(read('hardware')),512,384);
save('hardware',hardware);
function report(hardware,size){
for(let j=0;j<12;j++){
 let a=size,b=size,c=0,d=0;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(hardware.data[((y+size*(j>>2))*hardware.width+x+size*(j%4))*4+3]){
  a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);
 }
 console.log([a+size*(j%4),b+size*(j>>2),c-a+1,d-b+1]);
}

}
report(hardware,128);
const fittings=resize(key(read('fittings')),192,144);
save('fittings',fittings);
report(fittings,48);
