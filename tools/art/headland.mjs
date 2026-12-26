import fs from 'node:fs';
import {PNG} from 'pngjs';
const raw=PNG.sync.read(fs.readFileSync('assets/concepts/headland/raw.png'));
const out=new PNG({width:320,height:320});
const scale=raw.width/320;
for(let i=0;i<16;i++){
 const left=i%4*80,top=(i>>2)*80;
 let bottom=-1;
 for(let y=0;y<80;y++)for(let x=0;x<80;x++){
  const samples=[];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){
   const u=Math.floor((left+x+(a+.5)/4)*scale),v=Math.floor((top+y+(b+.5)/4)*scale);
   const k=(v*raw.width+u)*4;
   if(raw.data[k+3]>170)samples.push([...raw.data.subarray(k,k+3)]);
  }
  if(y===0||samples.length<9)continue;
  const color=samples.sort((a,b)=>a[0]+2*a[1]+a[2]-b[0]-2*b[1]-b[2])[samples.length>>1];
  // The lamp gantry stands outside. Remove the enclosed sky matte only.
  if(i===2&&x>=19&&x<61&&y>=35&&y<69&&Math.max(...color)<15)continue;
  out.data.set([...color,255],4*((top+y)*320+left+x));bottom=y;
 }
 console.log(i,bottom);
}
fs.writeFileSync('assets/headland/works.png',PNG.sync.write(out));
