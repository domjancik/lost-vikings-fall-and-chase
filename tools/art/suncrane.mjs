import {recoverPlane} from './scene/recover-plane.mjs';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
const read=id=>PNG.sync.read(fs.readFileSync('assets/concepts/suncrane/'+id+'.png'));
function save(id,p){
 if(id==='hardware'||id==='middle')for(let i=0,d=p.data;i<d.length;i+=4){
  const excess=Math.min(d[i],d[i+2])-d[i+1];
  if(excess>100||excess>22&&d[i+1]<10)d.fill(0,i,i+4);
  else if(excess>22){d[i]-=excess;d[i+2]-=excess}
 }
 for(let i=3;i<p.data.length;i+=4)p.data[i]=p.data[i]<130?0:255;
 fs.writeFileSync('assets/suncrane/'+id+'.png',PNG.sync.write(p));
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

const bg=read('sky');
// Retain both crowns that project into the upper panel.
const middle=crop(bg,0,544,1536,480);
for(let y=0;y<104;y++)for(let x=0;x<1536;x++){
 const i=(y*1536+x)*4;
 const tower=(y>=8&&Math.abs(x-43)<=(y<28?2:y<48?4:y<60?7:10))||
  (y>=4&&Math.abs(x-129)<=(y<36?3:y<50?6:y<82?9:11))||
  (y>=72&&x>=32&&x<137)||(y>=56&&x>=47&&x<=120&&middle.data[i]<154)||
  (y>=69&&Math.abs(x-1462)<=(y<92?2:5))||(y>=92&&Math.abs(x-1417)<3);
 if(!tower)middle.data.fill(0,i,i+4);
}
const sky=recoverPlane(read('horizon'),960,640);
save('sky',sky);
// A cable can be thinner than half an output texel. Recover the dark
// strands from the magenta plate before the general matte removes them.
const skyline=recoverPlane(key({width:middle.width,height:middle.height,data:Buffer.from(middle.data)}),960,300);
for(const [l,t,r,b] of [[209,109,364,231],[1223,163,1373,286]]){
 for(let y=t;y<b;y++)for(let x=l;x<r;x++){
  const i=(y*1536+x)*4,d=middle.data;
  const sling=(x>=344&&x<=362&&y>=194&&y<210)||(x>=1226&&x<=1244&&y>=248&&y<264);
  if(sling?d[i+1]<50:Math.max(d[i],d[i+2])>225||d[i+1]<16)continue;
  const k=(Math.floor((y+.5)/1.6)*960+Math.floor((x+.5)/1.6))*4;
  if(skyline.data[k+3])continue;
  const spill=Math.max(0,Math.min(d[i],d[i+2])-d[i+1]-14);
  skyline.data.set([d[i]-spill,d[i+1],d[i+2]-spill,255],k);
 }
}
save('middle',skyline);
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
const stone=resize(key(read('stone')),384,288);
save('stone',stone);
report(stone,96);
