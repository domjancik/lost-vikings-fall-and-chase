import fs from 'node:fs';
import {read,write} from './poses165.mjs';
import {PNG} from 'pngjs';
import {isBacking} from './key166.mjs';
const dir='assets/vikings169/',a=read(dir+'raw.png'),guide=read(dir+'guide.png');
const out=new PNG({width:640,height:480}),proof=new PNG({width:416,height:288}),records=[];
for(let n=0;n<48;n++){
 const row=Math.floor(n/8),col=n%8;
 const at=(x,y)=>4*((row*80+y)*640+col*80+x);
 const pixel=(x,y)=>out.data.readUInt32BE(at(x,y));
 let best;
 for(let ax=0;ax<8;ax++)for(let ay=0;ay<8;ay++){
  const pts=[];
  for(let y=0;y<48;y++)for(let x=0;x<52;x++){
   const u=Math.floor((col*52+x+(ax+.5)/8)*a.width/416),v=Math.floor((row*48+y+(ay+.5)/8)*a.height/288);
   if(!isBacking(a,u,v))pts.push([x,y,a.data.readUInt32BE((v*a.width+u)*4)]);
  }
  const dy=69-pts.at(-1)[1];
  for(let dx=12;dx<=16;dx++){
   let score=0;
   for(const [i,j,c] of pts){
    const x=i+dx,y=j+dy,k=4*(((row*48+y-26)*3+1)*guide.width+(col*52+x-14)*3+1);
    const ref=guide.data.readUInt32BE(k);
    if(ref===0x36b2aaff)score-=2;
    else score+=1-(Math.abs((c>>>24)-(ref>>>24))+Math.abs((c>>16&255)-(ref>>16&255))+Math.abs((c>>8&255)-(ref>>8&255)))/480;
    if(y>=41&&y<=43&&x>=38&&x<=46&&(c>>>24)>200&&(c>>16&255)>185&&(c>>8&255)>150)score+=6;
   }
   if(!best||best.score<score)best={score,ax,ay,dx,dy,pts};
  }
 }
 const {pts,score,...record}=best,fixes=[];
 for(const [i,j,c] of pts)out.data.writeUInt32BE(c,at(i+best.dx,j+best.dy));
 // Match the stationary bow gaze, keeping the one-pixel head turn in recovery.
 const eye=row<4?38:39;
 for(const y of [42,43])for(const d of [0,1,2,5,6]){
  const x=eye+d,c=pixel(x,y),dark=d===2||d===6;
  if(dark?(c>>>24)<42:(c>>>24)>228&&(c>>16&255)>206&&(c>>8&255)>181)continue;
  const ink=dark?0x1b1118ff:0xffefdbff;
  out.data.writeUInt32BE(ink,at(x,y));fixes.push([x,y,'gaze',ink]);
 }
 // Reinstate the fine bowstring lost in the negative space at native size.
 const [tx,ty,nx,ny,bx,by]=[
  [51,39,34,47,51,59],[52,39,46,47,52,60],[52,39,53,48,52,60],
  [52,39,51,48,52,60],[52,39,52,48,52,60],[51,41,51,50,51,60]
 ][row];
 for(const [ex,ey] of [[tx,ty],[bx,by]]){
  const steps=Math.max(Math.abs(ex-nx),Math.abs(ey-ny));
  for(let i=0;i<=steps;i++){
   const x=Math.round(nx+(ex-nx)*i/steps),y=Math.round(ny+(ey-ny)*i/steps);
   if(!pixel(x,y)){out.data.writeUInt32BE(0xd4b685ff,at(x,y));fixes.push([x,y,'string',0xd4b685ff]);}
  }
 }
 records.push({n,...record,fixes});
 PNG.bitblt(out,proof,col*80+14,row*80+26,52,48,col*52,row*48);
}
write(dir+'bow-walk.png',out);
write(dir+'poses.png',proof);
fs.writeFileSync(dir+'registration.json',JSON.stringify(records,null,2)+'\n');
