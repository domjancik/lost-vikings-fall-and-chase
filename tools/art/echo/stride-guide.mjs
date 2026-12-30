// Motion study only. Sixteen 44px cells, soles on row 40.
import {PNG} from 'pngjs';
import fs from 'node:fs';
const sheet=new PNG({width:1056,height:1056});
const legs=[[0,0,7,7,11,15],[0,1,5,7,5,15],[0,0,3,7,-1,15],[0,-1,0,7,-7,15],
 [0,0,-6,6,-12,13],[0,1,-4,7,-11,10],[0,0,2,6,-5,8],[0,-1,7,4,2,10]];
const arms=[[0,0,-6,4,-9,1],[0,0,-5,5,-4,9],[0,0,0,6,4,10],[0,0,3,6,8,6],
 [0,0,5,4,10,0],[0,0,4,5,6,9],[0,0,0,6,2,10],[0,0,-4,6,-3,10]];
for(let i=0;i<16;i++){
 const small=i>=8,k=i%8,b=(k+4)%8,scale=small?.62:1,hip=40-Math.round(15*scale),bob=legs[k][1];
 function dot(x,y,r,color){
  for(let v=Math.ceil(y-r);v<=y+r;v++)for(let u=Math.ceil(x-r);u<=x+r;u++){
   if((u-x)**2+(v-y)**2>r*r)continue;
   for(let a=0;a<6;a++)for(let d=0;d<6;d++){
    const n=4*((((i>>2)*44+v)*6+a)*1056+(i%4*44+u)*6+d);
    sheet.data.set([color>>16,color>>8&255,color&255,255],n);
   }
  }
 }
 function line(x,y,u,v,r,color){
  for(let j=0;j<=32;j++)dot(Math.round(x+(u-x)*j/32),Math.round(y+(v-y)*j/32),r,color);
 }
 const near=small?0x567be4:0xfffafa,far=small?0x232368:0x9281a8,skin=0xffbf75;
 function limb(n,arm,light){
  const [x,y,u,v,t,z]=(arm?arms:legs)[n],X=arm?(small?21:24):22,Y=arm?hip-(small?6:10)+bob:hip;
  const col=light?(arm&&!small?skin:near):far;
  const toe=X+Math.round(t*(arm?1:scale)),sole=Y+Math.round(z*scale)-2;
  for(const outline of [1,0]){
   const r=outline+(arm?1:2),c=outline?0x301937:col;
   line(X,Y+y,X+u*scale,Y+v*scale-1,r,c);
   line(X+u*scale,Y+v*scale-1,toe,sole,r,c);
   line(toe,sole,toe+(arm?0:3),sole+(arm?0:1),outline+1,outline?0x301937:light?skin:0x975345);
  }
 }
 limb(b,true,false);limb(b,false,false);
 const head=hip+bob-(small?13:16);
 line(22,hip+bob-1,25,head+5,small?6:4,near);
 limb(k,false,true);
 dot(26,head,small?6:4,skin);dot(29+(small?3:0),head+1,small?3:1,skin);
 dot(25,head-2,small?7:4,small?0x86bc22:0xb44823);
 dot(small?31:29,head+1,1,0x321e38);
 limb(k,true,true);
}
for(let i=0;i<sheet.data.length;i+=4)if(!sheet.data[i+3])sheet.data.set([255,0,255,255],i);
fs.writeFileSync('assets/echo/source/stride-guide.png',PNG.sync.write(sheet));
