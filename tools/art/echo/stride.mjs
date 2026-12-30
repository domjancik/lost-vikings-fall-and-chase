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
// Resolve the generated broad midtones into the idle sheet's material
// ramps. Preserve registration and all original opaque contours.
const pixels=Buffer.from(dest.data);
for(let frame=0;frame<16;frame++){
 const worker=frame>=8;
 function read(x,y){
  const p=4*((44*(frame>>2)+y)*176+44*(frame%4)+x);
  const [r,g,b,a]=pixels.subarray(p,p+4);
  if(!a||x<0||x>=44||y<0||y>=44)return '';
  if(worker&&y<30&&g>r*.9&&g>b*1.45&&g>50)return 'hair';
  if(worker&&b>r*1.35&&b>85)return 'blue';
  if(!worker&&b>100&&b>r*.84&&g>80)return r<208?'far':'linen';
  if(r>117&&r>b*1.3&&g>65&&y>(worker?19:15))return 'skin';
  return 'ink';
 }
 for(let y=0;y<44;y++)for(let x=0;x<44;x++){
  const id=read(x,y);
  if(!id||id==='ink')continue;
  const at=4*((44*(frame>>2)+y)*176+44*(frame%4)+x);
  const [r,g]=pixels.subarray(at,at+2),b=pixels[at+2];
  const top=read(x,y-1)!==id, bottom=read(x,y+1)!==id;
  const left=read(x-1,y)!==id,right=read(x+1,y)!==id;
  let shade;
  if(id==='far')shade=bottom||right?0x716788:top||left?0xc5c4db:0xb0aec8;
  if(id==='linen')shade=bottom&&right?0xada8c3:bottom||right?0xdad8e6:left||top?0xfffafa:0xf6f5ff;
  if(id==='skin')shade=g<120?0x9c4331:g<150?0xd6703e:bottom?0xf59253:right?0xf39750:top||left?0xffe59f:0xffbd73;
  if(id==='blue')shade=b<134?0x221366:bottom||right?0x201057:top&&left?0xadbaff:top||left?0x777bf7:b>225?0x504ee3:0x3625ba;
  if(id==='hair')shade=bottom?0x20440c:g<140?0x365906:g<195?0x53880a:top&&r>180?0xffed51:left||top?0x86b306:r>193?0xc4e707:r>155?0x9bc108:0x669605;
  correct(frame,x,y,shade);
 }
}
fs.writeFileSync(path+'stride.png',PNG.sync.write(dest));
