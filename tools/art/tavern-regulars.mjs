// Quantize enlarged ImageGen grid using one pitch per sheet. Preserve pose spacing.
import fs from 'node:fs';
import {PNG} from 'pngjs';
const dir='assets/regulars/',read=name=>PNG.sync.read(fs.readFileSync(dir+name+'.png'));
const hall=read('hall2');
const atlas=new PNG({width:224,height:560});
function row(sheet,from,to,x,y,pitch,mirror=false){
 if(Math.floor(y/(sheet.height/4))!==from)throw Error('Incorrect source row');
 for(let i=0;i<4;i++){
  // Throw row 0 column 3 dips the cup below the floor. Use the complete
  // intermediate return pose on the upswing, registered at the same soles.
  const col=to===6&&i===3?1:i;
  const left=x+col*sheet.width/4;
  for(let v=-34;v<1;v++)for(let u=-26;u<26;u++){
   const a=Math.round(left+pitch*u),b=Math.round(y+pitch*v);
   if(a<sheet.width*col/4||a>=sheet.width*(col+1)/4||b<0||b>=sheet.height)continue;
   const k=4*(b*sheet.width+a);
   const [r,g,blue]=sheet.data.subarray(k,k+3);
   // Drop the teal backing and its dark edge blend. Protect Runa's woven hood.
   if(r<30&&g>50&&blue>50&&Math.abs(blue-g)<23&&g>r+47)continue;
   const j=4*((to*56+49+v)*atlas.width+i*56+(mirror?27-u:28+u));
   atlas.data.set([r,g,blue,255],j);
  }
 }
}
[286,600,913,1228].forEach((y,i)=>row(hall,i,i,[149,146,145,143][i],y,7.84));
const yard=read('yard'),toss=read('toss');
row(yard,0,4,145,286,7.84,true);
row(yard,3,5,149,1219,7.84);
[285,599,912,1226].forEach((y,i)=>row(toss,i,i+6,144,y,7.84,true));
fs.writeFileSync(dir+'patrons.png',PNG.sync.write(atlas));
