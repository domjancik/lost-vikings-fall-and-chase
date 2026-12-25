import {recoverPlane} from './scene/recover-plane.mjs';
import {PNG} from 'pngjs';
import fs from 'node:fs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
import {pitches} from '../../src/levels/nursery/pitches.js';
const load=name=>PNG.sync.read(fs.readFileSync('assets/nursery/'+name+'.png'));
function put(dst,img,x,y,w,h,u,v,a,b){
 const region=new PNG({width:w,height:h});
 PNG.bitblt(img,region,x,y,w,h,0,0);
 // Preserve the softer hall behind the gold drive gears. Only the four
 // field landscapes in the middle rows need edge recovery.
 const bytes=v>=550&&v<1106?recoverPlane(region,a,b,{rounded:true}).data:prepareScenePixels(region.data,w,h,a,b,{preserveAlpha:true});
 for(let i=3;i<bytes.length;i+=4)bytes[i]=bytes[i]<125?0:255;
 PNG.bitblt({width:a,height:b,data:Buffer.from(bytes)},dst,0,0,a,b,u,v);
}
const hall=load('source/hall'),world=load('source/world'),kit=load('source/kit');
const atlas=new PNG({width:1100,height:1730});
put(atlas,hall,0,0,hall.width,hall.height,0,0,1100,550);
for(let i=0;i<4;i++)put(atlas,world,(i>>1)*768+4,i%2*512+4,760,504,(i>>1)*420,550+i%2*278,420,278);
for(let i=0;i<kit.data.length;i+=4){
 const [r,g,b]=kit.data.subarray(i,i+3);
 if(r>95&&b>95&&g<Math.min(r,b)*.56&&r>b*.65)kit.data.fill(0,i,i+4);
}
for(const {id,x,y,width,height} of pitches){
 const a=id%4,b=id>>2,edge=n=>Math.round(n*kit.width/4);
 let l=kit.width,t=kit.height,r=0,d=0;
 for(let j=edge(b);j<edge(b+1);j++)for(let i=edge(a);i<edge(a+1);i++){
  if(!kit.data[(j*kit.width+i)*4+3])continue;
  l=Math.min(l,i);t=Math.min(t,j);r=Math.max(r,i);d=Math.max(d,j);
 }
 const w=r-l+1,h=d-t+1,k=Math.min(width/w,height/h);
 const dw=Math.round(w*k),dh=Math.round(h*k);
 put(atlas,kit,l,t,w,h,x+Math.floor((width-dw)/2),y+1106+height-dh,dw,dh);
}
fs.writeFileSync('assets/nursery/grid.png',PNG.sync.write(atlas));
