// Motion study only. Sixteen 44px cells, soles on row 40.
import {PNG} from 'pngjs';
import fs from 'node:fs';
const sheet=new PNG({width:1056,height:1056});
const legs=[[0,0,7,7,11,15],[0,1,5,7,5,15],[0,0,3,7,-1,15],[0,-1,0,7,-7,15],
 [0,0,-6,6,-12,13],[0,1,-4,7,-11,10],[0,0,2,6,-5,8],[0,-1,7,4,2,10]];
// Forearms flex forward. Trailing hand stays lower than the elbow.
const arms=[[-6,3,-9,9],[-5,4,-6,10],[-2,6,2,11],[2,6,8,6],
 [4,5,9,1],[3,6,9,4],[0,6,5,10],[-4,5,-4,11]];
const sleeves=[[-3,3,-5,6],[-2,3,-3,7],[0,4,2,7],[2,4,5,5],
 [3,3,7,2],[2,4,6,4],[0,4,3,7],[-2,4,-2,8]];
for(let i=0;i<16;i++){
 const small=i>=8,k=i%8,b=(k+4)%8,scale=small?.49:1.14,hip=40-Math.round(15*scale),bob=legs[k][1];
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
  const [x,y,u,v,t,z]=arm?[0,0,...(small?sleeves:arms)[n]]:legs[n],X=arm?(small?22:26):22,Y=arm?hip-(small?8:9)+bob:hip;
  const col=arm&&!small?(light?skin:0x995130):light?near:far;
  const s=arm?1:scale;
  const toe=X+Math.round(t*s),sole=Y+Math.round(z*s)-(arm?0:2);
  for(const outline of [1,0]){
   const r=outline+(arm?1:2),c=outline?0x301937:col;
   line(X,Y+y,X+u*s,Y+v*s,r,c);
   line(X+u*s,Y+v*s,toe,sole,r,c);
   line(toe,sole,toe+(arm?0:3),sole+(arm?0:1),outline+(small?2:1),outline?0x301937:light?skin:0x975345);
  }
 }
 limb(b,true,false);limb(b,false,false);
 const head=hip+bob-(small?15:14);
 line(22,hip+bob-1,small?23:26,head+5,3,near);
 limb(k,false,true);
 if(small){
  for(let h=0;h<12;h++)line(21-Math.floor(h*.33),hip+bob-10+h,25+Math.floor(h*.25),hip+bob-10+h,1,0x384db0);
  dot(25,head,5,skin);line(26,head+1,31,head+2,2,skin);
  for(const [x,y] of [[14,0],[15,3],[13,5],[18,5]])line(x,head+y,25,head-4,2,0x83bc18);
  dot(27,head,1,0x301937);
 }else{
  dot(28,head,3,skin);dot(31,head,1,skin);
  line(26,head-1,29,head-3,2,0xc94416);
  dot(30,head,1,0x301937);
 }
 limb(k,true,true);
}
for(let i=0;i<sheet.data.length;i+=4)if(!sheet.data[i+3])sheet.data.set([255,0,255,255],i);
fs.writeFileSync('assets/echo/source/gait-guide.png',PNG.sync.write(sheet));
