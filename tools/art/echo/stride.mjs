import fs from 'node:fs';
import {PNG} from 'pngjs';

// Whole poses only. First pass used stride-guide.png, prince.png and
// orchard/native-poses.png. The second used stride.png and the same references.
const path='assets/echo/';
const raw=PNG.sync.read(fs.readFileSync(path+'source/stride-final.png'));
const dest=new PNG({width:176,height:176});
const pitch=7.8;
const hips=[[160,475,788,1101],[160,475,788,1101],[157,472,784,1099],[157,472,784,1099]];
const floor=[[298,299,299,299],[613,613,613,613],[925,923,923,923],[1232,1232,1234,1234]];
for(let row=0;row<4;row++)for(let col=0;col<4;col++){
 for(let j=0;j<44;j++)for(let i=0;i<44;i++){
  const samples=[];
  for(const a of [.21,.5,.79])for(const b of [.21,.5,.79]){
   const x=Math.floor(hips[row][col]+(i+a-22)*pitch);
   const y=Math.floor(floor[row][col]+(j+b-44)*pitch);
   if(x<0||x>=raw.width||y<Math.max(0,floor[row][col]-pitch*(row<2?37:32)))continue;
   const n=(y*raw.width+x)*4;
   const [r,g,blue]=raw.data.subarray(n,n+3);
   if(r>145&&blue>145&&g<.46*Math.min(r,blue))continue;
   samples.push([r,g,blue,255]);
  }
  if(samples.length<5)continue;
  samples.sort((a,b)=>a[0]+a[1]*2+a[2]-b[0]-b[1]*2-b[2]);
  dest.data.set(samples[samples.length>>1],4*((row*44+j)*176+col*44+i));
 }
}
fs.writeFileSync(path+'stride.png',PNG.sync.write(dest));
