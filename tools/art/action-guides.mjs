// Original skeletons and native silhouettes. No input images.
import {PNG} from 'pngjs';
import fs from 'node:fs';
const out=new PNG({width:240,height:132});
const ink='211433',gold='ffc451',skin='ffb470',cream='fff1cd',red='ed4038',blue='2044ce',ice='40cfff';
for(let j=0;j<3;j++)for(let i=0;i<6;i++){
 const color=['239353',cream,blue,blue][j],shadow=['134536','ba889c','102e7e','182072'][j];
 const lean=[2,0,3,-1,-3,0][i],Y=40-[0,0,0,0,0,0][i],X=i*40+19;
 const stamp=(x,y,r,h,c)=>{
  for(let a=-r;a<=r;a++)for(let b=-h;b<=h;b++)if((a/r)**2+(b/h)**2<=1.1){
   const n=4*((j*44+Y+y+b)*240+X+x+a);
   out.data.writeUInt32BE(parseInt(c+'ff',16),n);
  }
 };
 function oval(x,y,r,h,c){stamp(x,y,r+1,h+1,ink);stamp(x,y,r,h,c)}
 function limb(x,y,u,v,r,c){
  for(const b of [1,0])for(let k=0;k<=20;k++)
   stamp(Math.round(x+(u-x)*k/20),Math.round(y+(v-y)*k/20),r+b,r+b,b?ink:c);
 }
 if(j===3&&i===5){oval(0,-11,11,11,blue);oval(2,-12,7,6,shadow);limb(-5,-6,3,-4,2,red);continue}
 for(const side of [-1,1]){
  const d=side*(j===1?[3,7,9,5,7,4]:[4,5,7,7,6,5])[i],lift=j===1&&i>0&&i<5?(i===3?7:side===1?4:1):0;
  const pants=j===1?cream:j===2?ice:j===3?blue:'b96d38';
  limb(side*2,-13,d/2+3|0,-7-lift,2,pants);
  limb(d/2+3|0,-7-lift,d,-3-lift,2,pants);
  oval(d+1,-2-lift,j>1?4:3,2,j===3?red:j===2?blue:'703035');
 }
 const a=[6,9,14,12,8,5][i];
 limb(lean,-20,-a,-14,2,j===2?ice:skin);
 oval(lean,-17,5,7,color);
 if(j<2)limb(-4,-13,5,-13,1,j?red:'814023');
 const u=lean+1;
 if(j===3)for(let l=0;l<3;l++)limb(u-3,-29+4*l,u-12,-31+6*l,2,blue);
 if(!j)limb(u-1,-30,u-12,-24,3,color);
 oval(u,-27,7,7,j===1?'bc4c20':color);
 oval(u+2,-25,5,4,j===2?cream:skin);
 if(j===0)limb(u-5,-28,u+3,-30,2,gold);
 if(j===2)oval(u-5,-27,2,3,ice);
 stamp(u+4,-26,1,2,ink);
 const y=[[-14,-21,-28,-26,-23,-16],[-12,-22,-32,-29,-20,-12],[-14,-18,-20,-20,-19,-15]][j][i];
 limb(lean-2,-19,a,y,2,j===2?ice:skin);
 oval(a,y,j===2?4:2,j===2?4:2,j===3?cream:j===2?blue:'ae572a');
}
fs.writeFileSync('assets/concepts/echo/action-guide.png',PNG.sync.write(out));
