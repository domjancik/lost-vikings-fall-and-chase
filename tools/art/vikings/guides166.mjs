import fs from 'node:fs';
import {read,write,plans} from './poses165.mjs';
import {PNG} from 'pngjs';
// Guides only. 3× nearest neighbour. Root (40,48), boots through row 69.
const amber=[0x341518ff,0x702017ff,0xae3216ff,0xe8541bff,0xff932fff];
for(const hero of ['erik','baleog']){
 const [cols,w,h,keys]=plans[hero],guide=new PNG({width:w*cols*3,height:h*cols*3});
 const raw=read('assets/vikings165/'+hero+'4-raw.png');
 const records=JSON.parse(fs.readFileSync('assets/vikings165/registration.json'))[hero+'4'];
 const old=read('assets/vikings165/'+hero+'-native.png');
 const swim=read('assets/vikings165/erik-swim-native.png'),bow=read('output/bow166.png');
 keys.forEach((n,i)=>{
  const src=n>=64?swim:hero==='baleog'&&n>=32?bow:old;
  const at=(x,y)=>((Math.floor(n%64/(src.width/80))*80+y)*src.width+80*(n%(src.width/80))+x)*4;
  function restore(x,y){
   const r=records.find(r=>r.n===n);
   if(src===bow||!r)return 0;
   const u=Math.floor((r.i%6+(x-r.dx+(r.ax+.5)/r.phases)/w)*raw.width/6);
   const v=Math.floor((Math.floor(r.i/6)+(y-r.dy+(r.ay+.5)/r.phases)/h)*raw.height/6);
   const c=raw.data.readUInt32BE(4*(u+v*raw.width)),g=c>>16&255;
   return g<135?c:0;
  }
  function stamp(x,y,c){
   const u=x-8+i%cols*w,v=y-48+h/2+Math.floor(i/cols)*h;
   for(let a=0;a<3;a++)for(let b=0;b<3;b++)guide.data.writeUInt32BE(c,4*((v*3+b)*guide.width+3*u+a));
  }
  for(let y=48-h/2;y<48+h/2;y++)for(let x=8;x<w+8;x++)stamp(x,y,src.data.readUInt32BE(at(x,y))||restore(x,y)||0x36b2aaff);
  if(hero!=='erik')return;
  // A moving tip lags behind the chin and flares out beyond the boots.
  const moving=n<8||n>=18&&n<=21||n>=26;
  const angle=n<8?[.74,.87,.97,1.06,1.12,1.03,.9,.78][n]:n>=64?1.46:n>=26?1.25:n===12?.57:n===13?.07:moving?.94:.13+.06*(n%4);
  const cx=n>=64?44:n<8?46:44,cy=n>=64?56:48;
  for(let t=0;t<1;t+=.018){
   const d=t*(n>=64?20:17);
   const x=cx-d*Math.sin(angle)+2.3*Math.sin(4.6*t+.6*n)*t;
   const y=cy+d*Math.cos(angle)+1.6*Math.sin(5*t+.8*n)*t;
   const size=(1-t)*4.5+1;
   for(let k=-size;k<=size;k+=.35){
    const u=Math.round(x+Math.cos(angle)*k),v=Math.round(y+Math.sin(angle)*k);
    const p=at(u,v);
    if(v>50&&src.data[p]>190&&src.data[p+1]>105&&src.data[p+2]>57)continue;
    stamp(u,v,amber[Math.abs(k)>size-.7?0:k>size*.55?1:k<-.55*size?2:Math.abs(k+1)<.8?4:3]);
   }
  }
 });
 write('assets/vikings166/'+hero+'-guide.png',guide);
}
