import fs from 'node:fs';
import {PNG} from 'pngjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
const read=id=>PNG.sync.read(fs.readFileSync('assets/concepts/echo/'+id+'.png'));
function save(id,p){
 for(let i=3;i<p.data.length;i+=4)p.data[i]=p.data[i]<120?0:255;
 fs.writeFileSync('assets/echo/'+id+'.png',PNG.sync.write(p));
}
const resize=(p,width,height)=>({width,height,data:Buffer.from(prepareScenePixels(p.data,p.width,p.height,width,height,{preserveAlpha:true}))});
function crop(p,x,y,width,height){
 const b=new PNG({width,height});PNG.bitblt(p,b,x,y,width,height,0,0);return b;
}
// Sample each panorama separately, keeping aspect and discarding only side bleed.
const far=read('distance'),sky=new PNG({width:836,height:1410});
for(let i=0;i<3;i++)PNG.bitblt(resize(crop(far,102,[2,492,983][i],864,486),836,470),sky,0,0,836,470,0,i*470);
save('distance',sky);
save('arcades',resize(read('arcades'),836,470));
const kit=read('kit'),props=new PNG({width:192,height:258});
const cuts=[0,318,636,952,1269],lines=[0,316,636,938,1240];
for(let i=0;i<16;i++){
 const a=i%4,b=i>>2;
 const p=crop(kit,cuts[a],lines[b],cuts[a+1]-cuts[a],lines[b+1]-lines[b]);
 const k=48/Math.max(p.width,p.height);
 const r=resize(p,Math.round(p.width*k),Math.round(p.height*k));
 if(b===3)for(const [size,y] of [[12,192],[14,204],[40,218]]){
  PNG.bitblt(resize(p,size,size),props,0,0,size,size,a*size,y);
 }
 PNG.bitblt(r,props,0,0,r.width,r.height,a*48,b*48+48-r.height);
}
save('kit',props);
// The input is the generated full-pose reel, never the reference sheets.
save('travel',resize(read('travel'),264,176));
const actions=read('actions'),jump=read('leap'),keys=new PNG({width:264,height:132});
for(let row=0;row<3;row++)for(let i=0;i<6;i++){
 const aerial=row===1,raw=aerial?jump:actions;
 const x=aerial?512*(i%3):Math.round(i*raw.width/6);
 const y=aerial?512*Math.floor(i/3):row*295;
 const cell=crop(raw,x,y,aerial?512:295,aerial?512:295);
 const w=aerial?54:38,frame=resize(cell,w,w);
 let bottom=0;
 for(let n=3;n<frame.data.length;n+=4)if(frame.data[n]>127)bottom=Math.floor(n/4/w);
 const sx=aerial?5:0,sy=Math.max(0,bottom-41);
 PNG.bitblt(frame,keys,sx,sy,aerial?44:38,bottom+1-sy,44*i+(aerial?0:3),44*row+42-bottom+sy);
}
save('actions',keys);
const original=read('keepsakes'),pieces=new PNG({width:224,height:160});
const edges=[0,345,637,957,1246];
const sizes=[16,38,26,14,32,32,32,16,54,20,56,36,24,32,20,24];
for(let n=0;n<16;n++){
 const row=n>>2,col=n%4,cols=row===2?[0,335,600,966,1263]:[0,322,625,946,1263];
 let l=1263,r=0,t=1246,b=0;
 for(let y=edges[row];y<edges[row+1];y++)for(let x=cols[col];x<cols[col+1];x++)if(original.data[(y*1263+x)*4+3]>160){
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 const k=Math.min(sizes[n]/Math.max(r-l+1,b-t+1),39/(b-t+1));
 const w=Math.round(k*(r-l+1)),h=Math.round(k*(b-t+1));
 const p=resize(crop(original,l,t,r-l+1,b-t+1),w,h);
 PNG.bitblt(p,pieces,0,0,w,h,col*56+Math.floor((56-w)/2),row*40+40-h);
}
// Copper die and enamel waterline need sub-cell registration at native size.
const dot=(x,y,color)=>pieces.data.writeUInt32BE(color*256+255,(y*pieces.width+x)*4);
for(let i=0;i<7;i++){
 dot(193+i,32,0x73dae5);
 dot(192+i,72+i,0xffd38d);dot(198-i,72+i,0xffd38d);
}
for(let y=30;y<=33;y++)for(const x of [192,200])dot(x,y,0xcd8750);
save('keepsakes',pieces);
