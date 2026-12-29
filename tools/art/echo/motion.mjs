import {PNG} from 'pngjs';
import fs from 'node:fs';

// Fixed pitch per costume. Register belts on the ladder and hips in air.
// Coordinates are centers in the original sheet, never per-frame alpha fits.
const root='assets/echo/';
const src=PNG.sync.read(fs.readFileSync(root+'source/motion.png'));
const dest=new PNG({width:176,height:176});
const rows=[
 [6.8,[[175,177],[474,196],[786,181],[1090,188]]],
 [6.1,[[135,488],[447,484],[768,434],[1065,484]]],
 [5.9,[[150,752],[466,741],[770,704],[1083,754]]],
 [5.9,[[159,1053],[468,1053],[770,1065],[1076,1065]]]
];
for(const [row,[pitch,poses]] of rows.entries())for(const [col,[cx,cy]] of poses.entries()){
 for(let j=0;j<44;j++)for(let i=0;i<44;i++){
  const samples=[];
  for(const a of [.24,.5,.76])for(const b of [.24,.5,.76]){
   const x=Math.floor(cx+(i+a-22)*pitch),y=Math.floor(cy+(j+b-22)*pitch);
   if(row===1&&y<338)continue;
   const n=(y*src.width+x)*4;
   const [r,g,blue]=src.data.subarray(n,n+3);
   if(g>r*1.32&&g>blue*1.65)continue;
   samples.push([r,g,blue,255]);
  }
  if(samples.length<5)continue;
  samples.sort((a,b)=>a[0]+2*a[1]+a[2]-b[0]-2*b[1]-b[2]);
  dest.data.set(samples[samples.length>>1],4*((row*44+j)*176+col*44+i));
 }
}
fs.writeFileSync(root+'motion.png',PNG.sync.write(dest));
