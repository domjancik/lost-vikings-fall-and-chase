import {PNG} from 'pngjs';
import {read,write} from './poses165.mjs';
// Guide only. Runtime cells are 80 square, origin 40,48, standing height
// 36 native pixels = 72 world. Rung spacing 13. Keys retain the loaded sole.
const out=new PNG({width:6*48*5,height:4*56*5});
out.data.fill(Buffer.from([0,204,192,255]));
for(const [j,name] of ['erik','baleog','olaf','olaf'].entries()){
 const climb=read('assets/vikings'+(j<2?168:170)+'/'+name+'-climb.png'),idle=read('assets/vikings168/'+name+'-native.png');
 for(const [i,n] of [8,0,6,13,19,26].entries()){
  const a=i?climb:idle,k=i?n+(j===3?32:0):j===3?34:8;
  for(let y=18;y<74;y++)for(let x=16;x<64;x++){
   const wide=j===0?1.12:j===1?1.22:1.29;
   const factor=!i?1:y<33?1:y<43?1.08:y<59?wide:1.14;
   const sx=i&&j===2&&Math.hypot(x-40,y-52)<11?x:Math.round(40+(x-40)/factor);
   const p=4*((Math.floor(k/8)*80+y)*640+k%8*80+sx);
   let c=a.data.readUInt32BE(p);
   if(i&&j===2&&y>=44&&y<=59&&Math.abs(x-40)<=14-Math.floor(Math.abs(y-51)/4)&&!(c&255))c=0x58641dff;
   if(!(c&255)||i&&j===3&&x>51&&y>52&&y<57)continue;
   if(i&&j===1&&y>=42){
    const r=c>>>24,b=(c>>>8)&255,g=(c>>>16)&255;
    if(b>=r&&b>37)c=[0x09121fff,0x142845ff,0x244468ff,0x376c91ff,0x6eaac9ff,0xace3efff,0xe8ffffff][Math.min(6,Math.floor(b/(y>55?56:39)))];
    if(y>59&&r>b&&g>25)c=r>139?0xf4ad43ff:0x934012ff;
   }
   if(i&&j!==2&&y>=(j===3?53:54)&&y<=56&&Math.abs(x-40)<(j===3?11:7))c=[0x2a1412ff,0x954826ff,0x662815ff,0x281410ff][y-53];
   for(let v=0;v<5;v++)for(let u=0;u<5;u++)out.data.writeUInt32BE(c,4*(((j*56+y-18)*5+v)*out.width+(i*48+x-16)*5+u));
  }
 }
}
write('assets/vikings172/guide.png',out);
