import fs from 'node:fs';
import {PNG} from 'pngjs';

// Whole poses only. References: gait-guide.png, prince.png, orchard/native-poses.png.
const path='assets/echo/';
const raw=PNG.sync.read(fs.readFileSync(path+'source/gait.png'));
const dest=new PNG({width:176,height:176});
const pitch=7.35;
const hips=[157.5,471,784.5,1098,156,469.5,783,1096];
const floor=[285,293,293,291,597,605,607,608,889,889,889,889,1199,1205,1206,1199];
for(let row=0;row<4;row++)for(let col=0;col<4;col++){
 for(let j=0;j<44;j++)for(let i=0;i<44;i++){
  const samples=[];
  for(const a of [.32,.5,.68])for(const b of [.32,.5,.68]){
   const x=Math.floor(hips[(row>>1)*4+col]+(i+a-22)*pitch);
   const y=Math.floor(floor[row*4+col]+(j+b-44)*pitch);
   if(x<0||x>=raw.width||y<row*313)continue;
   const n=(y*raw.width+x)*4;
   const [r,g,blue]=raw.data.subarray(n,n+3);
   if(r>115&&blue>115&&g<.42*Math.min(r,blue))continue;
   samples.push([r,g,blue,255]);
  }
  if(samples.length<5)continue;
  samples.sort((a,b)=>a[0]+a[1]*2+a[2]-b[0]-b[1]*2-b[2]);
  dest.data.set(samples[samples.length>>1],4*((row*44+j)*176+col*44+i));
 }
}
// Native corrections in cell coordinates. At the tiny runner face the
// sampled eye highlight replaces the pupil. Restore one dark texel beside
// it and keep a texel of cheek between the pupil and the ear.
function correct(frame,x,y,rgb){
 dest.data.set([rgb>>16,rgb>>8&255,rgb&255,255],
  4*((44*(frame>>2)+y)*dest.width+44*(frame%4)+x));
}
for(const [frame,y] of [14,13,13,13,14,13,13,13].entries()){
 correct(frame,27,y,0xf7aa64);
 correct(frame,28,y,0x31072c);
 correct(frame,28,y+1,0xfdc581);
}
// Separate curled fingers from the wrist on both horizontal passes.
for(const [frame,y,light,mid,shade] of [
 [3,23,0xffdf9f,0xffbd79,0xbe6654],
 [7,22,0xffbf76,0xef854b,0x963741]
]){
 const ink=0x350537;
 for(const x of [31,32,33])correct(frame,x,y-2,ink);
 for(const x of [31,32,33])correct(frame,x,y-1,x===33?ink:light);
 correct(frame,30,y+1,shade);
 correct(frame,30,y+2,ink);
 correct(frame,32,y,mid);
 correct(frame,32,y+1,shade);
 correct(frame,33,y+1,ink);
}
// The worker's eye glint and brow merge into a cross on passing frames.
// Keep the vertical pupil distinct from the horizontal nose outline.
for(let frame=8;frame<16;frame++){
 const y=frame===13||frame===14?21:22;
 correct(frame,28,y,0xffce8e);
 correct(frame,27,y+1,0x300731);
}
fs.writeFileSync(path+'stride.png',PNG.sync.write(dest));
