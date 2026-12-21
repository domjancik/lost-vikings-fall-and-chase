import {read,write} from './poses165.mjs';
import {PNG} from 'pngjs';
// Cache the display transform at game resolution. Each stance uses one
// complete 168 drawing for both frames. Scale by a single native pixel with
// nearest sampling and a fixed sole. Padding locates the rounding threshold
// at the boot cuff, keeping the face and the entire shield pixel-exact.
const idle=new PNG({width:640,height:80});
for(const [row,name] of ['erik','baleog','olaf','olaf'].entries()){
 const art=read('assets/vikings168/'+name+'-native.png'),cell=row===3?34:8;
 const paddedHeight=row>=2?128:122;
 for(let lift=0;lift<=1;lift++){
  // Never move the load-bearing deck, even when it is empty.
  const rise=row===3?0:lift;
  const scale=(paddedHeight+rise)/paddedHeight;
  for(let y=0;y<80;y++){
   const sy=Math.floor((y+rise+.5)/scale);
   PNG.bitblt(art,idle,80*(cell%8),80*Math.floor(cell/8)+sy,80,1,(row*2+lift)*80,y);
  }
 }
}
write('assets/vikings170/rest.png',idle);
