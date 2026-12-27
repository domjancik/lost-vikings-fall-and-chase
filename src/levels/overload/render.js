import {divider,pitWall,jets} from './foundry.js';
import {drawItemSprite} from '../../render/inventory-render.js';
import {deck,rim,trajectory,floors,fields,fieldAt} from './campaign.js';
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
 box(-400,-900,5900,4000,'#14212b');
 box(1296,0,3804,500,'#162f42');
 box(1940,1100,1850,800,'#2d2028');
 box(3016,690,704,1010,'#231f2a');
 box(3720,580,1380,1320,'#101a21');
 for(let x=0;x<5100;x+=100)box(x,0,2,1900,'#1e303d');
 for(let y=200;y<1900;y+=100)box(0,y,5100,2,'#1e303d');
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
 line(580,310,580,112,steel);line(580,112,960,112,steel);
 line(960,112,960,184,m.upper.latch?green:steel,6);
 box(926,180,68,8,m.upper.latch?green:gold);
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
 // Four linked elevations. The rails over the pit are visible on both trips.
 for(const wall of [divider(m),pitWall]){
  box(wall.x,wall.top,wall.w,wall.bottom-wall.top,'#465667');
  for(let y=wall.top;y<wall.bottom-19;y+=32)box(wall.x,y,wall.w,6,steel);
 }
 const heat='#ef7e4e';
 for(const [x,y] of [[2200,1058],[2450,978],[2670,898],[2860,818],[4060,328]]){
  line(x,y,x,x>3900?580:1390,'#425461',16);
 }
 // Rejected rounds enter this rail beneath the original tread.
 line(1860,1146,1870,1146,steel);line(1870,1146,1870,1500,steel,8);
 line(1870,1500,3620,1500,steel,8);
 for(let i=0;i<14;i++)disc(3580-i*44-(m.cleared?s.time*140%44:0),1484,11,gold);
 box(3590,1490,60,36,steel);
 line(3620,1526,3620,1592,steel,7);
 if(!m.cleared){
  line(3620,1592,3620,1668,red,9);
  box(3578,1666,84,34,gold);
  const lift=m.cut?Math.min(1,(s.time-m.cutAt)*1.4):0;
  box(3560,1518-182*lift,116,182,steel);
 }else box(3578,1666+140*m.chain,84,34,gold);
 line(3120,920,3120,1700-600*m.chain,steel,6);
 line(3120,920,3620,920,steel,6);line(3620,920,3620,1490,steel,6);
 for(const x of [3120,3620])disc(x,920,16,gold);
 if(m.cut&&!m.cleared){
  label('RETURN JAM  →',3420,1564,red);
  label('RETURN  →',1984,844,gold);
  label('↓  FEED LINE',2932,700,gold);
  for(let x=1990;x<2800;x+=230){
   line(x,689,x+20,700,gold);line(x,711,x+20,700,gold);
  }
 }
 for(const item of s.items)drawItemSprite(c,4,item.x,item.y+44,36,36);
 for(const j of jets(s)){
  const base=j.x===3340?1700:j.x<3000?1390:580;
  if(j.y<base)line(j.x,j.y+24,j.x,base,steel,12);
  box(j.x-26,j.y,52,26,steel);
  for(let i=-1;i<=1;i++){
   const x=j.x+i*15;
   box(x-6,j.y,12,8,j.warning||j.h?gold:'#1a242d');
   if(j.warning)line(x,j.y-14,x,j.y-44-(s.time*90)%36,heat,4);
   if(j.h)box(x-7,j.y-j.h,14,j.h,i===0?'#fff1a2':heat);
  }
 }
 // Suspension, driven truck and the exposed crossing.
 line(1296,154,3500,154,steel,10);
 for(const x of [1296,3500]){line(x,154,x,374,steel,8);disc(x,154,17,gold)}
 for(const x of [m.car+22,m.car+298]){line(x,154,x,374,steel,5);disc(x,154,14,gold)}
 box(3350,315,70,28,red);line(3410,315,3410,154,steel,8);
 for(const p of m.bolts){box(p.x,p.y-5,32,10,heat);disc(p.x,p.y,7,'#fff8bf')}
 if(s.time-m.flash<.15)disc(s.heroes[2].x+32,332,16,gold);
 if(m.cleared&&!m.chain)label('↑ RIDE',3120,1580,gold);
 if(m.wind===390){
  for(const x of [1248,3550,m.car+160]){box(x-10,328,20,46,steel);disc(x,328,10,gold)}
  if(m.car===m.to)label('USE  '+(m.car===1296?'→':'←'),m.car+160,250,gold);
  label('CALL',m.car===1296?3550:1248,286,blue);
  if(m.car===1296)label('←  BOLTS',1710,326,red);
 }
 line(4300,360,4300,222+38*Math.cos(m.crank),steel,14);
 disc(4300,360,52,steel);disc(4300+38*Math.sin(m.crank),360+38*Math.cos(m.crank),12,gold);
 line(4300,412,4300,580,steel,14);
 if(!m.landed)label('DROP',4550,104,gold);
 for(const p of floors(s)){
  box(p.x,p.y,p.w,38,'#344b59');box(p.x,p.y,p.w,5,'#93acb1');
 }
 box(4466,150+8*m.hatch,168,10,m.landed?green:gold);
 box(m.car,374,320,8,gold);
 for(const x of [580,880,1566,1644])line(x,310,x,x<1000?y:b,'#758795');
 line(580,310,1644,310,'#758795');
 for(const x of [580,880,1566,1644])disc(x,310,15,'#91a1a3');
 box(602,344,38,32,gold);line(620,376,620,y,'#a67a42');
 box(664,y-9+m.spring*36,132,10,gold);
 if(m.cut&&m.demo<1)disc(730,y-212+190*m.demo**2,12,gold);
 const path=m.locked||!m.cleared?[]:trajectory(m);
 for(const [i,[x,py]] of path.entries()){
  const inField=fieldAt(m,x,py)==='space';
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
 box(4865,54,110,104,s.power?'#497b65':'#25313d');
 if(m.rope<1){
  disc(534,800,18,gold);
  line(534,800,578,800,steel,7);
 }
 line(m.lens,860+150*m.rope,m.lens,1010,steel,8);
 box(m.lens-150,856+150*m.rope,300,8,blue);
 box(4715,154,190,6,s.power?green:steel);label('EXIT',4810,78);label('BRAKE',156,858,gold);
 label('HOIST',890,143,gold);
 if(!m.cut)label('FEED',594,865,red);
 if(m.tie)label('STOP',212,536,red);
 if(!m.release)label('LOCK',552,736,gold);
 if(!m.locked&&m.cleared)label('TUMBLE',740,550,gold);label(m.locked?'LAUNCH':'SLIDE LENS',1390,1190,blue);
 if(m.rope===1&&m.wind<390){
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
 if(!m.locked&&m.cleared)label(m.latch?'SEALED':'HANG',1740,832,green);
 label(m.locked?'DOCKED':m.cleared?m.count+' / 2':'JAM  →',1605,754,gold);
 for(let i=1;i<=2;i++){
  const yy=1100-i*150;
  box(880,yy,24,10,m.travel>=i?green:'#6a8393');
 }
 if(m.locked)box(590,y,36,12,green);
 // The guide line reaches the actual rim. Leave the previous miss as a tick.
 if(m.lastMiss&&!m.locked)box(m.lastMiss.x-5,m.lastMiss.y-4,10,8,'#d57652');
 return {ready:true,mechanic:'overload',count:m.count,lens:m.lens};
}
