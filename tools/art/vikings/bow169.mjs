import {read,write} from './poses165.mjs';
import {PNG} from 'pngjs';
const base=read('assets/vikings168/baleog-native.png');
const guide=new PNG({width:8*52*3,height:6*48*3});
// Guide only. Keep the released grip fixed above a distance-driven stride.
for(let phase=0;phase<6;phase++)for(let step=0;step<8;step++){
 for(let y=26;y<74;y++)for(let x=14;x<66;x++){
  const p=n=>base.data.readUInt32BE(4*((Math.floor(n/8)*80+y)*base.width+n%8*80+x));
  const c=y<57||x>=51&&y<62?p(32+phase):x>51||x<28&&y<60?0:p(step);
  for(let u=0;u<3;u++)for(let v=0;v<3;v++)
   guide.data.writeUInt32BE(c||0x36b2aaff,4*((phase*144+(y-26)*3+v)*guide.width+step*156+(x-14)*3+u));
 }
}
write('assets/vikings169/guide.png',guide);
