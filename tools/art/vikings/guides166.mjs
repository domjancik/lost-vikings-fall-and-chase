import fs from 'node:fs';
import {read,write,plans} from './poses165.mjs';
import {PNG} from 'pngjs';
// Guides only. 3× nearest neighbour. Root (40,48), boots through row 69.
const amber=[0x341518ff,0x702017ff,0xae3216ff,0xe8541bff,0xff932fff];
const clear=process.argv[2]==='clear';
const knot=clear||process.argv[2]==='knot';
for(const hero of knot?['erik']:['erik','baleog']){
 const [cols,w,h,keys]=plans[hero],guide=new PNG({width:w*cols*3,height:h*cols*3});
 const raw=read('assets/vikings165/'+hero+'4-raw.png');
 const records=JSON.parse(fs.readFileSync('assets/vikings165/registration.json'))[hero+'4'];
 const old=read('assets/vikings165/'+hero+'-native.png');
 const swim=read('assets/vikings165/erik-swim-native.png'),bow=knot?null:read('output/bow166.png');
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
  if(knot&&n<8){
   for(let y=58;y<=70;y++)for(let x=23;x<57;x++)stamp(x,y,0x36b2aaff);
   const stride=[[47,60,48,70],[45,60,44,70],[42,61,39,70],[39,60,34,70],[36,60,31,68],[38,59,30,64],[45,58,36,63],[48,58,45,65]];
   for(const near of [false,true]){
    const [k,y,b,sole]=stride[(n+(near?0:4))%8];
    const colors=near?[0x151015ff,0x263849ff,0x42607bff,0x628899ff,0x653019ff,0xb26b2aff,0xffbb56ff]:[0x120e15ff,0x111a27ff,0x232f40ff,0x35465aff,0x321817ff,0x53291bff,0x83452bff];
    for(const [x0,y0,x1,y1] of [[40,55,k,y],[k,y,b,sole-4]]){
     for(let pass=0;pass<2;pass++)for(let j=0;j<=16;j++)for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
      if(dx*dx+dy*dy>(pass?7:11))continue;
      stamp(Math.round(x0+(x1-x0)*j/16)+dx,Math.round(y0+(y1-y0)*j/16)+dy,colors[dx*dx+dy*dy>7?0:dx<0?3:dx===0?2:1]);
     }
    }
    ['0556550',' 04440',' 056540','04566550','044555440','000000000'].forEach((r,j)=>[...r].forEach((c,i)=>{if(c!==' ')stamp(b+i-3,sole-6+j,colors[c]);}));
   }
  }
  // A moving tip lags behind the chin and flares out beyond the boots.
  const moving=n<8||n>=18&&n<=21||n>=26;
  const angle=clear&&n<8?[1.19,1.24,1.26,1.25,1.19,1.16,1.15,1.17][n]:knot&&n<8?[.99,1,1.04,1.08,1.1,1.08,1.04,1][n]:n<8?[.74,.87,.97,1.06,1.12,1.03,.9,.78][n]:n>=64?1.46:n>=26?1.25:n===12?.57:n===13?.07:moving?.94:.13+.06*(n%4);
  const cx=knot&&n<8?44:n>=64?44:n<8?46:44,cy=n>=64?56:48;
  for(let t=0;t<1;t+=.018){
   const d=t*(knot&&n<8?21:n>=64?20:17);
   const x=cx-d*Math.sin(angle)+(knot?1.25:2.3)*Math.sin(4.6*t+.6*n)*t;
   const y=cy+d*Math.cos(angle)+1.6*Math.sin(5*t+.8*n)*t;
   const size=knot?(t<.67?4.6-4*t:t<.81?2:t<.94?2.35:1.2):(1-t)*4.5+1;
   for(let k=-size;k<=size;k+=.35){
    const u=Math.round(x+Math.cos(angle)*k),v=Math.round(y+Math.sin(angle)*k);
    const p=at(u,v);
    if(!(knot&&n<8)&&v>50&&src.data[p]>190&&src.data[p+1]>105&&src.data[p+2]>57)continue;
    stamp(u,v,knot&&t>=.67&&t<.81?(Math.abs(k)>1.6?0x421d12ff:k<0?0xffe895ff:0xc38a31ff):amber[Math.abs(k)>size-.7?0:k>size*.55?1:k<-.55*size?2:Math.abs(k+1)<.8?4:3]);
   }
  }
  if(knot&&n<8){
   // Arc of the near hand above the trailing beard. Guide only.
   const [fx,fy]=clear?[[30,57],[33,58],[38,58],[44,56],[47,54],[45,55],[39,57],[33,58]][n]:[[30,54],[33,56],[38,56],[44,54],[47,51],[45,52],[39,55],[33,55]][n];
   const ex=[30,31,32,35,37,36,33,31][n],ey=fy-1;
   const shade=[0x220f12ff,0x62291aff,0xc76531ff,0xffbb70ff,0xffdea1ff];
   for(let i=0;i<=16;i++){
    const x=Math.round(ex+(fx-ex)*i/16),y=Math.round(ey+(fy-ey)*i/16);
    for(let j=-2;j<=2;j++)stamp(x,y+j,clear?[0x231317ff,0xa64c28ff,0x74311aff,0x45211aff,0x201117ff][j+2]:shade[[0,3,2,1,0][j+2]]);
   }
   [' 0000 ','012330','023440','023330','012210',' 0000 '].forEach((row,j)=>[...row].forEach((k,i)=>{if(k!==' ')stamp(fx+i-3,fy+j-3,shade[k]);}));
  }
 });
 write((clear?'assets/vikings168/':knot?'assets/vikings167/':'assets/vikings166/')+hero+'-guide.png',guide);
}
