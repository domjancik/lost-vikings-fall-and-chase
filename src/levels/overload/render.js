import {deck,rim,trajectory,floors} from './campaign.js';
import {variant} from '../echo/render.js';
import {vector} from '../observatory/render.js';

export function overloadActor(c,s,h){
 if(h.form===2)vector(c,h,h.x,h.y+22);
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
 box(564,560,366,540,'#41332f');box(1480,580,450,520,'#213832');
 box(m.lens-150,400,300,660,'#020610');
 for(let i=1;i<58;i++)box(m.lens-145+(i*i*21)%286,405+(i*71)%644,3,3,'white');
 for(const x of [m.lens-150,m.lens+150])for(let j=400;j<1050;j+=12)box(x+Math.round(3*Math.sin(j+s.time*7)),j,2,10,blue);
 for(const p of floors(s)){
  box(p.x,p.y,p.w,38,'#344b59');box(p.x,p.y,p.w,5,'#93acb1');
 }
 for(const x of [580,880,1566,1644])line(x,310,x,x<1000?y:b,'#758795');
 line(580,310,1644,310,'#758795');
 for(const x of [580,880,1566,1644])disc(x,310,15,'#91a1a3');
 box(602,344,38,32,gold);line(620,376,620,y,'#a67a42');
 box(664,y-9+m.spring*36,132,10,gold);
 if(m.demo<1)disc(730,y-176+154*m.demo**2,12,gold);
 const path=trajectory(m);
 for(const [i,[x,py]] of path.entries()){
  const inField=Math.abs(x-m.lens)<150&&py>=400;
  const color=inField?blue:gold;
  if(i&&inField)line(...path[i-1],x,py,color,3);
  box(x-3,py-3,6,6,color);
  if(i&&Math.abs(x-m.lens-150)<15||Math.abs(x-m.lens+150)<15)disc(x,py,7,blue);
 }
 if(m.shot)disc(m.shot.x,m.shot.y,11,gold);
 box(1566,b,6,60,green);box(1638,b,6,60,green);
 line(1644,b+60,1710,b,green);box(1680,b-4,60,8,gold);
 line(1566,b+60,m.latch?1644:1576,b+(m.latch?60:110),m.latch?green:'#db7252',7);
 for(let i=0;i<m.count;i++)disc(1591+28*i,b+45,11,gold);
 for(const p of m.returning)disc(p.x,p.y,10,gold);
 line(640,1146,1860,1146,'#688392');line(640,1146,640,360,'#688392');
 box(1000,1010,440,90,'#070e19');box(m.lens-150,1010,300,8,blue);
 for(const l of s.level.ladders){
  for(const x of [l.x-22,l.x+22])line(x,l.top,x,l.bottom,gold);
  for(let r=l.top;r<l.bottom;r+=22)box(l.x-22,r,44,4,gold);
 }
 box(320,696,110,104,s.power?'#497b65':'#25313d');
 label('DOCK',375,678);label(m.release?'LADDER':m.locked?'USE':'LOCK',610,756,gold);
 label('TUMBLE',730,550,gold);label('SLIDE LENS',1220,1190,blue);
 label(m.latch?'SEALED':'HANG',1740,790,green);
 label(m.locked?'DOCKED':m.count+' / 2',1605,754,gold);
 for(let i=1;i<=2;i++){
  const yy=1100-i*150;
  box(880,yy,24,10,m.travel>=i?green:'#6a8393');
 }
 if(m.locked)box(590,800,36,12,green);
 // The guide line reaches the actual rim. Leave the previous miss as a tick.
 if(m.lastMiss&&!m.locked)box(m.lastMiss.x-5,m.lastMiss.y-4,10,8,'#d57652');
 return {ready:true,mechanic:'overload',count:m.count,lens:m.lens};
}
