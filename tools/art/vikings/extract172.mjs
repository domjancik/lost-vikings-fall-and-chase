import fs from 'node:fs';
import {PNG} from 'pngjs';
import {read,write} from './poses165.mjs';
const dir='assets/vikings172/',records=[];
function source(file){
const a=read(dir+file);
// Only outside teal belongs to the matte. Keep enclosed cloth highlights.
// A near-exact match also keys small air gaps between equipment and arms.
const mask=new Uint8Array(a.width*a.height);
const stack=[];
for(let i=0;i<mask.length;i++){
 const r=a.data[i*4],g=a.data[i*4+1],b=a.data[i*4+2];
 if(r<14&&g>201&&b>194&&Math.abs(g-b)<14){mask[i]=1;stack.push(i);}
}
while(stack.length){
 const i=stack.pop();
 for(const p of [i-1,i+1,i-a.width,i+a.width]){
  if(p<0||p>=mask.length||mask[p])continue;
  const r=a.data[p*4],g=a.data[p*4+1],b=a.data[p*4+2];
  if(r<46&&g-r>50&&Math.abs(g-b)<26){mask[p]=1;stack.push(p);}
 }
}
return {a,mask};
}
const base=source('raw.png'),armor=process.argv.includes('--base')?null:source('armor-raw.png');
for(const [row,name] of ['erik','baleog','olaf','raised'].entries()){
 const out=new PNG({width:400,height:80});
 for(let n=0;n<5;n++){
  const revised=!!armor&&(row===1||row===2)&&n<4;
  const {a,mask}=revised?armor:base;
  const bx=n===2||n===3?35:44,sole=[70,64,70,64,70][n];
  let best;
  for(let ax=0;ax<10;ax++)for(let ay=0;ay<10;ay++){
   const pts=[],low=[];
   for(let y=0;y<56;y++)for(let x=0;x<48;x++){
    const u=Math.floor(((n+1)*48+x+(ax+.5)/10)*a.width/(revised?240:288)),v=Math.floor(((revised?row-1:row)*56+y+(ay+.5)/10)*a.height/(revised?112:224));
    if(!mask[u+v*a.width]){
     const color=a.data.readUInt32BE(4*(v*a.width+u));
     pts.push([x,y,color]);low[x]=y;
    }
   }
   for(let dx=14;dx<=18;dx++){
    const dy=(sole-1-low[bx-dx]);
    if(!Number.isFinite(dy)||n===4&&pts.at(-1)[1]+dy>69)continue;
    const chest=row===1?pts.filter(([x,y])=>y+dy>=42&&y+dy<=58).length:0;
    const score=(row===1&&chest<350?12:0)+Math.abs(dx-16)*9+Math.abs(dy-(n===4?23:18))*36+Math.abs(ax-5)+Math.abs(ay-5)+Math.abs(pts[0][1]+dy-(row===3?(n===4?30:25):[31,34,31,34,39][n]))*8;
    if(!best||score<best.score)best={score,dx,dy,pts,ax,ay};
   }
  }
  const {dx,dy,pts,...meta}=best;
  for(const [x,y,c] of pts)out.data.writeUInt32BE(c,4*((y+dy)*400+80*n+x+dx));
  // At the outside of Erik’s bent knee a dark teal trouser pixel is
  // connected to the key at source scale but surrounded at native scale.
  // Restore the exact registered source sample, without repainting it.
  if(row===0&&(n===1||n===4)){
   const [x,y]=n===1?[33,56]:[32,60],u=Math.floor(((n+1)*48+x-dx+(meta.ax+.5)/10)*a.width/288);
   const v=Math.floor((y-dy+(meta.ay+.5)/10)*a.height/224);
   const color=a.data.readUInt32BE(4*(v*a.width+u));
   out.data.writeUInt32BE(color,4*(y*400+80*n+x));
   meta.kept=[[x,y,'teal trouser edge',color]];
  }
  records.push({row,n,revised,dx,dy,...meta});
  console.log(name,n,dx,dy,pts[0][1]+dy,pts.at(-1)[1]+dy,pts.length);
 }
 write(dir+name+'-climb.png',out);
}
const combined=new PNG({width:400,height:160});
for(const [i,h] of ['olaf','raised'].entries())PNG.bitblt(read(dir+h+'-climb.png'),combined,0,0,400,80,0,i*80);
write(dir+'olaf-climb.png',combined);
fs.writeFileSync(dir+'registration.json',JSON.stringify(records,null,2));
