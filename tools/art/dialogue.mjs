// Rebuild the 40px cells from the magnified pixel sheet, without blending the key into the ink.
import fs from 'node:fs';
import {PNG} from 'pngjs';
const source=PNG.sync.read(fs.readFileSync('assets/concepts/dialogue/portraits.png'));
const atlas=new PNG({width:200,height:80});
const ink=(r,g,b)=>!(r>132&&g<85&&b>124);
for(let n=0;n<10;n++){
 const col=n%5,row=Math.floor(n/5);
 const x0=Math.round(col*source.width/5),y0=Math.round(row*source.height/2);
 let left=Infinity,top=Infinity,right=0,bottom=0;
 for(let y=y0;y<Math.floor((row+1)*source.height/2);y++)
 for(let x=x0;x<Math.floor((col+1)*source.width/5);x++){
  const i=4*(y*source.width+x);
  if(!ink(...source.data.subarray(i,i+3)))continue;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 const cx=Math.round((left+right)/2),cy=Math.round((top+bottom)/2);
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
  const sx=cx+10*x-195,sy=cy+10*y-195;
  if(sx<x0||sx>=x0+397||sy<y0||sy>=y0+396)continue;
  const colors=[];
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const i=4*((sy+dy)*source.width+sx+dx);
   const rgb=source.data.subarray(i,i+3);
   if(ink(...rgb))colors.push(rgb);
  }
  if(colors.length<13)continue;
  colors.sort((a,b)=>(a[0]+2*a[1]+a[2])-(b[0]+2*b[1]+b[2]));
  atlas.data.set([...colors[colors.length>>1],255],4*((row*40+y)*200+col*40+x));
 }
}
fs.mkdirSync('assets/dialogue',{recursive:true});
fs.writeFileSync('assets/dialogue/speakers.png',PNG.sync.write(atlas));
