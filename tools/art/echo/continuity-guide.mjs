import fs from 'node:fs';
import {PNG} from 'pngjs';
const sheet=new PNG({width:1056,height:1056});
for(let i=0;i<sheet.data.length;i+=4)sheet.data.set([255,0,255,255],i);
const stride=PNG.sync.read(fs.readFileSync('assets/echo/source/stride-volume-guide.png'));
const native=PNG.sync.read(fs.readFileSync('assets/orchard/native-poses.png'));
const prince=PNG.sync.read(fs.readFileSync('assets/echo/source/prince-before-continuity.png'));
for(let k=0;k<16;k++){
 function dot(x,y,c){
  if(c==null)return;
  for(let j=0;j<6;j++)for(let i=0;i<6;i++)sheet.data.set([c>>16,(c>>8)&255,c&255,255],4*((264*(k>>2)+y*6+j)*1056+264*(k%4)+x*6+i));
 }
 function copy(s,x,y,w,h,l,t){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const p=((y+j)*s.width+x+i)*4;
   if(s.data[p+3])dot(l+i,t+j,s.data.readUInt32BE(p)>>>8);
  }
 }
 if(k>=8){
  if(k<12)copy(prince,(k-8)*44,0,44,44,0,0);
  else if(k===12)copy(native,0,166,40,32,3,12);
  else if(k===13)copy(native,40,166,40,32,3,12);
  else if(k===14)copy(native,0,4,40,31,0,13);
  else copy(stride,0,88,44,44,0,0);
  continue;
 }
 const ink=0x240e24;
 function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++)if(i*i*h*h+j*j*w*w<=w*w*h*h)dot(x+i,y+j,c);
 }
 const bob=[0,1,0,-1,0,1,0,-1][k];
 const feet=[[8,40],[4,40],[0,40],[-4,40],[-8,39],[-5,36],[0,35],[5,37]];
 function shoe(i,front){
  const [x,y]=feet[i];
  oval(22+x,y,5,3,ink);oval(22+x,y,4,2,front?0xfe3914:0x8b1016);
  oval(23+x,y-1,2,1,front?0xff9b26:0xcf2a19);
 }
 function glove(i,front){
  const x=22+[-10,-9,-5,1,6,4,-2,-8][i],y=30+bob+[0,1,2,1,-2,-1,1,0][i];
  oval(x,y,4,4,ink);oval(x,y,3,3,front?0xdf1016:0x941119);
 }
 glove((k+4)%8,false);shoe((k+4)%8,false);
 oval(22,27+bob,10,11,ink);oval(22,27+bob,9,10,0xfffaf0);
 oval(26,24+bob,2,4,ink);oval(30,24+bob,1,3,ink);
 for(let i=0;i<8;i++)dot(22+i,31+bob-Math.round((i-4)**2/8),ink);
 shoe(k,true);glove(k,true);
}
fs.writeFileSync('assets/echo/source/continuity-guide.png',PNG.sync.write(sheet));
