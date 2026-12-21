import {read,write} from './poses165.mjs';
import {PNG} from 'pngjs';
const b=new PNG({width:48*7,height:56*4});
for(const [j,h] of ['erik','baleog','olaf','raised'].entries()){
 const name=j===3?'olaf':h;
 const idle=read('assets/vikings168/'+name+'-native.png'),old=read('assets/vikings'+(j<2?168:170)+'/'+name+'-climb.png'),a=read('assets/vikings172/'+h+'-climb.png');
 for(let i=0;i<7;i++){
  const n=i===0?j===3?34:8:i===1?j===3?32:0:i-2;
  PNG.bitblt(!i?idle:i===1?old:a,b,n%8*80+16,Math.floor(n/8)*80+18,48,56,i*48,j*56);
 }
}
write('assets/vikings172/comparison.png',b);
