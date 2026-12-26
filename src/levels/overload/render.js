import {deck,rim,trajectory,floors,fields} from './campaign.js';
import {variant} from '../echo/render.js';
import {vector} from '../observatory/render.js';

export function overloadActor(c,s,h){
 if(h.field==='space')vector(c,h,h.x,h.y+22);
 else variant(c,s,h,h.x,h.y+44);
}
export function drawOverload(c,s,text){
 const m=s.machine,y=deck(m),b=rim(m),gold='#f4c067',blue='#71e1ec',green='#abdd86';
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function line(x,y,a,b,color,w=4){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function label(t,x,y,color='#e1eff4'){text(t,x,y,color,22)}
 box(0,0,2030,1500,'#14212b');
 for(let x=0;x<2030;x+=100)box(x,0,2,1200,'#1e303d');
 for(let y=200;y<1200;y+=100)box(0,y,2030,2,'#1e303d');
 for(const [kind,x,t,w,h] of fields(m)){
  const sky=kind==='space',edge=sky?blue:green;
  box(x,t,w,h,sky?'#020610':'#203933');
  if(sky)for(let i=1;i<Math.floor(w*h/3100);i++)box(x+5+(i*i*21)%(w-10),t+5+(i*71)%(h-10),3,3,'white');
  for(const side of [x,x+w])for(let j=t;j<t+h-8;j+=12)box(side+Math.round(3*Math.sin(j+s.time*7)),j,3,8,edge);
  for(const edgeY of [t,t+h])for(let i=x;i<x+w-8;i+=12)box(i,edgeY+Math.round(3*Math.sin(i+s.time*7)),8,3,edge);
 }
 const red='#ff7560',steel='#738794';
 // The lower foot brake unwinds the service ladder.
 line(156,924,156,962,steel);line(156,962,412,962,steel);
 line(412,962,412,900,steel);line(412,900,466,900,steel);
 box(70,918+m.brake*8,184,10,m.brake===1?green:gold);
 disc(466,900,18,steel);disc(466,900,10,gold);
 line(466,900,466+12*Math.cos(m.brake*8),900+12*Math.sin(m.brake*8),'#172733');
 line(550,820,550,840,steel);line(550,820,620,820,steel);
 if(!m.cut){
  line(550,840,550,900,red,8);
  line(550,900,730,900,red,5);
  disc(730,888,12,gold);
 }
 else if(s.time-m.cutAt<.56){
  const drop=Math.min(194,625*(s.time-m.cutAt)**2);
  line(550,900+drop,730,900+drop,red,5);
 }
 // The high brake and catch act on the very same load ropes.
 line(580,310,580,112,steel);line(580,112,1100,112,steel);
 line(1100,112,1100,184,m.upper.latch?green:steel,6);
 box(1066,180,68,8,m.upper.latch?green:gold);
 disc(580,112,16,steel);
 line(210,310,580,310,steel);line(210,310,210,438,steel);
 if(m.tie){line(210,438,210,482,red,8);line(210,482,210,590,steel);
  line(210,590,606,590,steel);box(570,572,36,18,red)}
 else if(s.time-m.tieAt<.55){
  const travel=Math.min(1,(s.time-m.tieAt)*2);
  box(570-94*travel,572,36,18,red);
  line(210,482+108*travel,210,590,steel);line(210,590,575-94*travel,590,steel);
 }
 for(const p of s.shots)if(p.kind==='arrow'){
  const d=Math.sign(p.vx);line(p.x-d*32,p.y,p.x,p.y,gold);disc(p.x,p.y,5,'#fff');
 }
 for(const p of m.shots)disc(p.x,p.y,5,'white');
 for(const p of floors(s)){
  box(p.x,p.y,p.w,38,'#344b59');box(p.x,p.y,p.w,5,'#93acb1');
 }
 for(const x of [580,880,1566,1644])line(x,310,x,x<1000?y:b,'#758795');
 line(580,310,1644,310,'#758795');
 for(const x of [580,880,1566,1644])disc(x,310,15,'#91a1a3');
 box(602,344,38,32,gold);line(620,376,620,y,'#a67a42');
 box(664,y-9+m.spring*36,132,10,gold);
 if(m.cut&&m.demo<1)disc(730,y-212+190*m.demo**2,12,gold);
 const path=m.locked||!m.cut?[]:trajectory(m);
 for(const [i,[x,py]] of path.entries()){
  const inField=Math.abs(x-m.lens)<150&&py>=400;
  const color=inField?blue:gold;
  if(i&&inField)line(...path[i-1],x,py,color,3);
  box(x-3,py-3,6,6,color);
  if(Math.abs(Math.abs(x-m.lens)-150)<15)disc(x,py,7,blue);
 }
 if(m.shot)disc(m.shot.x,m.shot.y,11,gold);
 box(1566,b,6,60,green);box(1638,b,6,60,green);
 line(1644,b+60,1710,b,green);box(1680,b-4,60,8,gold);
 line(1566,b+60,m.latch?1644:1576,b+(m.latch?60:110),m.latch?green:'#db7252',7);
 for(let i=0;i<m.count;i++)disc(1591+28*i,b+45,11,gold);
 for(const p of m.returning)disc(p.x,p.y,10,gold);
 line(640,1146,1860,1146,'#688392');line(640,1146,640,360,'#688392');
 box(m.lens-150,1010,300,8,blue);
 for(const l of s.level.ladders){
  for(const x of [l.x-22,l.x+22])line(x,l.top,x,l.bottom,gold);
  for(let r=l.top;r<l.bottom;r+=22)box(l.x-22,r,44,4,gold);
 }
 box(320,306,110,104,s.power?'#497b65':'#25313d');
 if(m.rope<1){
  disc(534,800,18,gold);
  line(534,800,578,800,steel,7);
 }
 line(m.lens,860+150*m.rope,m.lens,1010,steel,8);
 box(m.lens-150,856+150*m.rope,300,8,blue);
 label('EXIT',375,288);label('BRAKE',156,770,gold);
 label('HOIST',1100,158,gold);
 if(!m.cut)label('FEED',548,790,red);
 if(m.tie)label('STOP',212,536,red);
 if(!m.release)label('LOCK',552,736,gold);
 if(!m.locked)label('TUMBLE',740,550,gold);label(m.locked?'LAUNCH':'SLIDE LENS',1390,1190,blue);
 if(m.rope===1){
  for(let i=0;i<5;i++){
   const py=994-(Math.floor(s.time*100)+110*i)%550;
   line(1026,py,1040,py-14,blue);line(1040,py-14,1054,py,blue);
  }
 }
 if(m.brake===1&&!m.cut){
  for(let i=0;i<4;i++)box(480+i*16,878,9,4,gold);
 }
 if(m.wind===210&&m.tie){
  for(let i=0;i<18;i++)box(236+i*19,464,8,4,red);
 }
 if(!m.locked)label(m.latch?'SEALED':'HANG',1740,790,green);
 label(m.locked?'DOCKED':m.count+' / 2',1605,754,gold);
 for(let i=1;i<=2;i++){
  const yy=1100-i*150;
  box(880,yy,24,10,m.travel>=i?green:'#6a8393');
 }
 if(m.locked)box(590,y,36,12,green);
 // The guide line reaches the actual rim. Leave the previous miss as a tick.
 if(m.lastMiss&&!m.locked)box(m.lastMiss.x-5,m.lastMiss.y-4,10,8,'#d57652');
 return {ready:true,mechanic:'overload',count:m.count,lens:m.lens};
}
