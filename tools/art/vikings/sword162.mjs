import fs from 'node:fs';
import {PNG} from 'pngjs';
const atlas=PNG.sync.read(fs.readFileSync('assets/vikings161/baleog-native.png'));
const dir='assets/vikings162/';
fs.mkdirSync(dir,{recursive:true});
// Original forward-hand pivots and authored direction vectors, cells 26–31.
const grips=[[47,50,4,-12],[48,43,-2,-13],[51,45,9,-10],[54,50,13,1],[52,54,10,9],[48,53,8,-10]];
const angles=grips.map(([,,u,v])=>Math.atan2(v,u));
const steel=[0x101523ff,0x425267ff,0x859faeff,0xd4ecf2ff];
const brass=[0x281921ff,0x85502cff,0xe8a94cff,0xffdf89ff];
for(const [i,[x,y,dx,dy]]of grips.entries()){
 const addr=(u,v)=>((240+v)*atlas.width+(2+i)*80+u)*4;
 const put=(u,v,c)=>atlas.data.writeUInt32BE(c,addr(u,v));
 const read=(u,v)=>atlas.data.readUInt32BE(addr(u,v));
 const a=angles[i],co=Math.cos(a),si=Math.sin(a);
 const point=(r,t=0)=>[Math.round(x+co*r-si*t),Math.round(y+si*r+co*t)];
 const at=(r,t,c)=>put(...point(r,t),c);
 // Retire the narrow blade and tang without disturbing the supporting arm.
 const du=Math.round(dx/6),dv=Math.round(dy/6);
 for(let v=26;v<69;v++)for(let u=42;u<73;u++){
  const ax=u-x-du,ay=v-y-dv,bx=dx-du,by=dy-dv;
  const k=Math.max(0,Math.min(1,(ax*bx+ay*by)/(bx*bx+by*by)));
  if(Math.max(Math.abs(u-x),Math.abs(v-y))<=2)continue;
  if(Math.hypot(ax-bx*k,ay-by*k)<=1.25)put(u,v,0);
 }
 // A swept band in shoulder space. Tip positions include the wrist travel.
 // The wake narrows with age and lingers only as broken flecks on recovery.
 if(i>=2){
  const theta=[],radius=[];
  for(let j=1;j<=4;j++){
   const X=grips[j][0]+14*Math.cos(angles[j])-44,Y=grips[j][1]+14*Math.sin(angles[j])-46;
   theta[j]=Math.atan2(Y,X);radius[j]=Math.hypot(X,Y);
  }
  const end=Math.min(i,4),start=Math.max(1,end-2);
  for(let v=20;v<71;v++)for(let u=44;u<76;u++){
   if(read(u,v))continue;
   const t=Math.atan2(v-46,u-44);
   if(t<theta[start]||t>theta[end])continue;
   const j=t<theta[end-1]?end-1:end;
   const f=(t-theta[j-1])/(theta[j]-theta[j-1]);
   // Continuous tangents avoid a corner where consecutive arcs join.
   const span=theta[j]-theta[j-1];
   const slope=k=>k===1?9:k===4?-10:(radius[k+1]-radius[k-1])/(theta[k+1]-theta[k-1]);
   const blend=f*f*(3-2*f);
   const r=radius[j-1]*(1-blend)+radius[j]*blend+
    span*f*(1-f)*((1-f)*slope(j-1)-f*slope(j));
   const age=(theta[end]-t)/[0,0,1,1.64,1.78,1.18][i];
   if(age>1)continue;
   const d=r-Math.hypot(u-44,v-46);
   const width=[0,0,3,6,5,2][i]*(1-age);
   if(d<0||d>width)continue;
   const fade=i===5?.26:i===4?.76:1;
   const alpha=Math.round(fade*(1-age*age)*(d<1?231:d<2?154:88)*(1-.6*d/width));
   if(alpha>16)put(u,v,((d<1?0xfff3c4:d<2?0xc8eaff:0x73b6dc)*256+alpha));
  }
 }
 // Wide steel, dark outline, shadow bevel and continuous cutting edge.
 for(let v=24;v<71;v++)for(let u=41;u<74;u++){
  const r=(u-x)*co+(v-y)*si,t=(v-y)*co-(u-x)*si;
  if(r<2||r>15.4)continue;
  const width=Math.min(2.12,(15.9-r)*.67);
  if(Math.abs(t)>width)continue;
  put(u,v,steel[Math.abs(t)>width-.82?0:t<-.45?1:t<.35?2:3]);
 }
 for(let r=3;r<=14;r++)at(r,.4,steel[3]);
 for(let r=5;r<=11;r++)at(r,-.65,steel[2]);
 for(let t=-3;t<=3;t++)at(2,t,brass[0]);
 for(let t=-3;t<=3;t++)at(3,t,brass[Math.abs(t)===3?1:t<0?3:2]);
}
fs.writeFileSync(dir+'baleog-native.png',PNG.sync.write(atlas));
