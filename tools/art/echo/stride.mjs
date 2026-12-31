import fs from 'node:fs';
import {PNG} from 'pngjs';

// Full ImageGen key poses. Only register, remove the key and select
// a representative source texel. No relighting or limb synthesis.
const raw=PNG.sync.read(fs.readFileSync('assets/echo/source/stride-volume.png'));
const guest=PNG.sync.read(fs.readFileSync('assets/echo/source/continuity.png'));
const parkour=PNG.sync.read(fs.readFileSync('assets/echo/source/parkour.png'));
const sheet=new PNG({width:176,height:528});
const anchors=[157,472,785,1099,157,472,785,1099,156,470,783,1097,156,467,782,1096];
const floor=[299,299,299,302,612,612,611,614,893,894,894,893,1212,1207,1209,1207];
anchors.push(155,469,783,1097,155,469,783,1097,155,465,776,1071,157,471,784,1098);
floor.push(300,304,305,305,615,614,614,615,929,929,929,929,1219,1219,1218,1219);
// Register hanging poses by their palms, not the bottom of the feet.
anchors.push(157,470,784,1097,151,477,786,1097,145,460,766,1069,164,502,778,1103);
floor.push(313,313,313,313,627,627,627,627,940,940,940,940,1266,1256,1253,1257);
for(let key=0;key<48;key++){
 const pitch=key<16?7.45:key<24||key===30?6.65:7.25;
 const source=key<16?raw:key<32?guest:parkour;
 for(let v=0;v<44;v++)for(let u=0;u<44;u++){
  const samples=[];
  for(const dx of [.25,.5,.75])for(const dy of [.25,.5,.75]){
   const x=Math.floor(anchors[key]+(u+dx-22)*pitch);
   const y=Math.floor(floor[key]+(v+dy-44)*pitch);
   if(x<0||x>=source.width||y>=source.height||y<((key%16)>>2)*313)continue;
   const at=4*(y*source.width+x);
   const [r,g,b]=source.data.subarray(at,at+3);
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
// Retain the same eye against the temple through the landing sequence.
for(const [i,x,y] of [[24,25,11],[25,26,12],[26,28,14],[27,33,22]]){
 pixel(i,x,y,0x250d17);
 pixel(i,x-1,y,0xf9aa57);
 pixel(i,x+1,y,0xffda95);
}
for(const [i,x,y] of [[36,26,12],[40,28,15],[41,28,17],[42,28,17],[43,30,17]]){
 pixel(i,x,y,0x250d17);
 pixel(i,x-1,y,0xf9aa57);
}
// The painter lit both boots during the exchange. Preserve the glint
// on the near boot only, sampling the shadow reds of the opposite key.
for(const [i,left,top] of [[19,24,34],[20,23,35],[21,23,38]]){
 for(let y=top;y<44;y++)for(let x=left;x<40;x++){
  const k=4*(((i>>2)*44+y)*176+(i%4)*44+x);
  const [r,g,b,a]=sheet.data.subarray(k,k+4);
  if(a&&r>135&&b<125&&r>g*1.2)pixel(i,x,y,g>85?0xc73c17:r>202?0xa01418:0x6a0719);
 }
}
// Recover the single ink contour lost when an edge falls between samples.
// Never paint over modeled interiors or extend the soles below their cell.
const interior=Buffer.from(sheet.data);
for(let key=0;key<48;key++){
 const index=(x,y)=>4*(((key>>2)*44+y)*sheet.width+key%4*44+x);
 for(let y=0;y<44;y++)for(let x=0;x<44;x++){
  if(interior[index(x,y)+3])continue;
  for(const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
   if(u<0||u>=44||v<0||v>=44)continue;
   const n=index(u,v);
   if(interior[n+3]&&interior[n]+2*interior[n+1]+interior[n+2]>235){
    pixel(key,x,y,0x190e20);
    break;
   }
  }
 }
}
const strides=new PNG({width:176,height:352}),runner=new PNG({width:176,height:220});
PNG.bitblt(sheet,strides,0,0,176,352,0,0);
PNG.bitblt(sheet,runner,0,264,176,44,0,0);
PNG.bitblt(sheet,runner,0,0,176,44,0,44);
PNG.bitblt(sheet,runner,0,396,176,132,0,88);
fs.writeFileSync('assets/echo/stride.png',PNG.sync.write(strides));
fs.writeFileSync('assets/echo/prince.png',PNG.sync.write(runner));
