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
   // The worker's shaded hair is green too. Only key the high-chroma
   // screen green, never the forest green behind the ear.
   if(g>r*1.32&&g>blue*1.65)continue;
   samples.push([r,g,blue,255]);
  }
  if(samples.length<5){
   // Only recover enclosed hair. The magenta-black ink around it
   // separates it from green spill on the outside of the silhouette.
   if(row<2)continue;
   const dark=(x,y)=>{
    const k=4*(y*src.width+x);
    return src.data[k]<105&&src.data[k+1]<65&&src.data[k+2]<110;
   };
   const x=Math.floor(cx+(i-21.5)*pitch),y=Math.floor(cy+(j-21.5)*pitch);
   if(![[1,0],[-1,0],[0,1],[0,-1]].every(([dx,dy])=>{
    for(let t=1;t<112;t++)if(dark(x+dx*t,y+dy*t))return true;
    return false;
   }))continue;
   const k=4*(y*src.width+x);
   if(src.data[k+1]-src.data[k]>155)continue;
   samples.push([...src.data.subarray(k,k+3),255]);
  }
  samples.sort((a,b)=>a[0]+2*a[1]+a[2]-b[0]-2*b[1]-b[2]);
  const pixel=samples[samples.length>>1];
  const [r,g,b]=pixel;
  if(row===0&&b>145&&b>r&&g>90){
   // Use the neutral grey linen shadow of the standing and airborne poses.
   pixel[0]=Math.min(255,r+12);
   pixel[1]=Math.min(255,g+11);
   pixel[2]=Math.min(b,g+34);
  }
  if(row>=2&&g>r*.9&&g>b*1.45&&g>50){
   const color=g<95?0x20440c:g<145?0x365906:g<195?0x53880a:r>194?0xffed51:r>176?0xc4e707:r>145?0x9bc108:0x86b306;
   pixel.splice(0,3,color>>16,color>>8&255,color&255);
  }
  dest.data.set(pixel,4*((row*44+j)*176+col*44+i));
 }
}
fs.writeFileSync(root+'motion.png',PNG.sync.write(dest));
