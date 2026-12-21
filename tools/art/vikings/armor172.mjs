import {PNG} from 'pngjs';
import {read,write} from './poses165.mjs';
const dir='assets/vikings172/',out=new PNG({width:5*48*6,height:2*56*6});
out.data.fill(Buffer.from([0,204,192,255]));
for(const [j,name] of ['baleog','olaf'].entries()){
 const a=read(dir+name+'-climb.png'),idle=read('assets/vikings168/'+name+'-native.png');
 for(let i=0;i<5;i++){
  function put(x,y,c){
   if(!(c&255))return;
   for(let v=0;v<6;v++)for(let u=0;u<6;u++)out.data.writeUInt32BE(c,4*(((j*56+y-18)*6+v)*out.width+(i*48+x-16)*6+u));
  }
  for(let y=18;y<74;y++)for(let x=16;x<64;x++){
   let c=i?a.data.readUInt32BE(4*(y*400+(i-1)*80+x)):idle.data.readUInt32BE(4*((y+80)*640+x));
   if(!j&&i&&y>57&&(c>>>24)>90&&(c&255))c=[0x472516ff,0x7a3c18ff,0xa76332ff,0xca8b48ff][c>>>30];
   put(x,y,c);
  }
  if(i===2||i===4)for(const sign of [-1,1]){
   const hand=(sign<0?i===2:i===4)?40:43;
   for(let y=hand-3;y<=49;y++){
    const x=40+sign*(y<hand+2?10:Math.min(14,11+y-hand-2));
    const pal=y<hand+2?[0x160d12ff,0x8d391cff,0xf68436ff,0xffe698ff,0xffbf66ff,0xa34f21ff,0x160d12ff]:y<hand+5?[0x130e0bff,0x3e1d13ff,0x954a24ff,0xf2ac51ff,0x9c5627ff,0x5a2811ff,0x24120cff]:[0x190d12ff,0xaa4d22ff,0xf58539ff,0xffb565ff,0xdc722cff,0x853115ff,0x20100bff];
    pal.forEach((color,k)=>put(x+sign*(k-3),y,color));
   }
  }
 }
}
write(dir+'armor-guide.png',out);
