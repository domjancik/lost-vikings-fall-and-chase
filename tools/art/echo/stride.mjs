import fs from 'node:fs';
import {PNG} from 'pngjs';

// Full ImageGen key poses. Only register, remove the key and select
// a representative source texel. No relighting or limb synthesis.
const raw=PNG.sync.read(fs.readFileSync('assets/echo/source/stride-volume.png'));
const sheet=new PNG({width:176,height:176});
const anchors=[157,472,785,1099,157,472,785,1099,156,470,783,1097,156,467,782,1096];
const floor=[299,299,299,302,612,612,611,614,893,894,894,893,1212,1207,1209,1207];
for(let key=0;key<16;key++){
 const pitch=7.45;
 for(let v=0;v<44;v++)for(let u=0;u<44;u++){
  const samples=[];
  for(const dx of [.25,.5,.75])for(const dy of [.25,.5,.75]){
   const x=Math.floor(anchors[key]+(u+dx-22)*pitch);
   const y=Math.floor(floor[key]+(v+dy-44)*pitch);
   if(x<0||x>=raw.width||y<(key>>2)*313)continue;
   const at=4*(y*raw.width+x);
   const [r,g,b]=raw.data.subarray(at,at+3);
   if(r>90&&b>90&&g<.42*Math.min(r,b)||b>g+44&&r>g+75&&b>r*.65)continue;
   samples.push([r,g,b,255]);
  }
  if(samples.length<5)continue;
  samples.sort((a,b)=>a[0]+2*a[1]+a[2]-b[0]-2*b[1]-b[2]);
  sheet.data.set(samples[samples.length>>1],4*(((key>>2)*44+v)*176+key%4*44+u));
 }
}
// Register the tiny eye against the bridge of the nose. At this
// pitch the dark pupil and bright temple otherwise alias together.
function pixel(key,x,y,color){
 sheet.data.set([color>>16,color>>8&255,color&255,255],4*(((key>>2)*44+y)*176+key%4*44+x));
}
for(let i=0;i<8;i++){
 const y=13;
 pixel(i,27,y,0xf9aa57);
 pixel(i,28,y,0x250d17);
 pixel(i,29,y,0xffda95);
 pixel(i,28,y+1,0xffbe71);
}
fs.writeFileSync('assets/echo/stride.png',PNG.sync.write(sheet));