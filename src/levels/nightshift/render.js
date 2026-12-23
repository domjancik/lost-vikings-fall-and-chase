import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawConnection,connectionsReady} from '../../render/connection-render.js';
import {transformed,field} from '../orchard/render.js';
import {crossContour} from '../nursery/field-optics.js';
import {rows,roof,wall,plate,pivot,well,docked,terminal,travel} from './campaign.js';

const [far,cool,mid,kit,shop]=['sky','twilight','middle','hardware','workshop'].map(n=>loadImage('assets/nightshift/'+n+'.png'));
const fittings=loadImage('assets/nightshift/fittings.png');
const sockets=[[6,6,36,37],[54,7,35,35],[102,7,35,35],[150,7,36,35],
 [5,69,38,11],[60,53,25,35],[101,60,38,24],[151,52,34,36],
 [5,109,38,21],[51,99,39,39],[110,96,20,45],[152,104,32,32]];
export function fitting(c,i,x,y){
 const [u,v,w,h]=sockets[i];
 c.drawImage(fittings,u,v,w,h,q(x-w),q(y-h),2*w,2*h);
}
const ladder=loadImage('assets/platform56/ladder.png');
const parts=[[12,2,104,123],[138,2,109,121],[280,24,80,79],[393,19,110,97],
 [12,136,104,106],[139,130,106,120],[271,137,97,96],[390,162,116,70],
 [9,258,111,120],[164,257,54,123],[292,256,55,118],[391,261,113,114]];
const furniture=[[4,27,121,31],[137,16,111,47],[261,31,115,18],[389,16,116,43],
 [4,95,119,62],[140,90,106,71],[257,96,120,57],[384,90,124,57]];
function stamp(c,i,x,y){
 const [u,v,w,h]=i<12?parts[i]:furniture[i-12];
 c.drawImage(i<12?kit:shop,u,v,w,h,q(x-w),q(y-2*h),2*w,2*h);
}
function clip(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip()}
export function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'transparent');
 c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
export function dot(c,x,y,r,color){
 c.fillStyle=color;c.fillRect(q(x-r),q(y-r),2*r,2*r);
}
function spark(c,x,y,t){
 glow(c,x,y,80,'#ff9134');
 for(let j=-15;j<=15;j++){
  const span=2*Math.round(14*Math.pow(1-Math.abs(j)/16,2));
  c.fillStyle='#70262b';c.fillRect(q(x)-span-4,q(y)+2*j,2*span+8,4);
  c.fillStyle='#ffb126';c.fillRect(q(x)-span,q(y)+2*j,span*2,2);
 }
 for(let j=0;j<24;j++){
  const a=t*6+j*2.4,r=12+10*Math.sin(j*7+t*9);
  dot(c,x+r*Math.cos(a),y+r*Math.sin(a),j%3?2:4,'#ffcb40');
 }
 dot(c,x,y,10,'#ffb01b');dot(c,x,y,7,'#fffef3');
}
export function sparkPortrait(c){c.fillStyle='#050919';c.fillRect(0,0,64,64);spark(c,32,32,0)}
export function nightHero(c,s,h,normal,chamber=well){
 const m=s.machine,x=q(h.x),y=q(h.y+44);
 if(h.id===2&&m.spark){
  const fraction=m.intake||m.build;
  if(fraction){
   const cx=m.intake?m.entryX:chamber;
   const edge=q(1300-80*fraction);
   clip(c,cx-80,edge,160,100);
   c.translate(q(cx-h.x),q(1256-h.y));normal(c);c.restore();
   glow(c,cx,edge,56,'#ffb33e');
   for(let i=-9;i<=9;i++)dot(c,cx+4*i,edge+4*Math.sin(i*4+s.time*20),2,'#fff4ac');
   const f=Math.min(1,fraction*5);
   c.save();c.globalAlpha*=Math.min(1,(1-fraction)*4);
   spark(c,q(chamber+(cx-chamber)*f),q(1204+(edge-34-1204)*f),s.time);
   c.restore();return;
  }
  for(const [i,p] of (m.spark.trail||[]).entries())dot(c,p.x,p.y,9-i,'#ffb737');
  spark(c,x,h.y+10,s.time);return;
 }
 crossContour(c,x,y-34,112,108,normal,g=>transformed(g,h,x,y),rows,'#81fffa');
}
function background(c,cam,view,s){
 const cx=cam.x+view.width/2,cy=cam.y+view.height/2;
 function plane(image,rate,y){
  const start=q(cx-960+(1660-cx)*rate);
  for(let i=Math.floor((cam.x-start)/1920);start+i*1920<cam.x+view.width;i++){
   c.save();c.translate(start+i*1920,q(y));
   if(i%2){c.translate(1920,0);c.scale(-1,1)}
   c.drawImage(image,0,0,1920,image.naturalHeight*2);c.restore();
  }
 }
 const sky=cy-602+(725-cy)*.23;
 plane(far,.17,sky);
 if(cam.x<990&&cam.y+view.height>1100){
  c.save();c.beginPath();
  for(const [v,l,r] of rows)c.rect(l,v,r-l,2);
  c.clip();plane(cool,.17,sky);c.restore();
 }
 plane(mid,.34,814+(cy-725)*.56);
 for(let i=0;i<108;i++){
  const x=(i*373+Math.sin(i*17)*240)%3320;
  const y=(i*237+s.time*324)%1260;
  c.fillStyle='#a5eeff45';c.fillRect(q(x),q(y),2,10);
 }
}
export function brick(c,x,y,w,h){
 clip(c,x,y,w,h);
 for(let j=0;j<h;j+=90)for(let i=-((j/90)%2)*72;i<w;i+=218)stamp(c,13,x+i+110,y+j+94);
 c.restore();
}
export function floor(c,x,y,w){
 clip(c,x,y,w,62);
 for(let u=x;u<x+w;u+=236)stamp(c,12,u+120,y+58);
 c.restore();
}
function column(c,x,start,end){
 clip(c,x-56,start,112,end-start+4);
 for(let v=end;v>start;v-=108)c.drawImage(kit,181,296,30,54,x-20,v-108,60,108);
 stamp(c,9,x,end+4);
 c.restore();
}
function lamp(c,x,y,t){
 drawConnection(c,[[x,0],[x,y-220]],'cable');
 drawConnection(c,[[x,y-220],[x,y-74]],'cable');fitting(c,10,x,y-44);glow(c,x,y-32,118+8*Math.sin(7*t+x),'#ff812074');
}
function stone(c,s){
 brick(c,0,1300,3320,160);floor(c,0,1300,3320);
 brick(c,0,0,322,1300);brick(c,322,0,760,808);
 for(const x of [260,1042,1324,2510,2980,3240])column(c,x,0,1300);
 for(const x of [116,348,580,812])stamp(c,19,x,844);
 for(const x of [1362,1554])column(c,x,978,1300);
 floor(c,1320,950,272);
 stamp(c,17,116,1300);stamp(c,16,298,1300);
 stamp(c,18,708,1300);
 for(const [x,y] of [[110,1040],[1502,520],[2602,470],[3204,862]])lamp(c,x,y,s.time);
 for(const l of s.level.ladders)for(let y=l.top;y<l.bottom;y+=26){
  const h=Math.min(26,l.bottom-y);c.drawImage(ladder,0,0,24,h/2,l.x-24,y,48,h);
 }
}
function workshop(c,s){
 const m=s.machine,t=s.time;
 // The miniature is reset window by window, even after the player leaves.
 stamp(c,0,704,1076);
 // The inspection lens keeps picking out a new window. As the machine
 // shuts down, leave the upstairs light burning.
 const cycle=(m.inspection??t)*1.65;
 const wx=704+q(Math.cos(cycle)*28),wy=956+q(Math.sin(cycle*2)*16);
 c.save();c.beginPath();c.arc(wx,wy,14,0,7);c.clip();
 c.drawImage(kit,12+Math.round((wx-600)/2)-6,2+Math.round((wy-830)/2)-8,14,14,wx-14,wy-14,28,28);
 c.restore();
 glow(c,wx,wy,40-22*m.feed,'#ffd16a99');
 if(m.feed<1)for(let i=0;i<6;i++){
  const f=(i/6+t*1.8)%1;
  dot(c,wx+Math.sin(i*5)*18*f,wy-32*f+15*f*f,2,'#ffefa3');
 }
 drawConnection(c,[[704,748],[704,842]],'cable');
 for(const [i,x] of [660,690,726].entries()){
  const lit=((m.inspection??t)+i*.78)%4.8;
  glow(c,x,978,22+9*Math.sin((m.inspection??t)*3+i),m.feed===1||lit<2.8?'#ff9f38':'#099bff');
  if(m.feed<1&&lit<.55)dot(c,x,974-42*lit,4,'#fff9a9');
 }
 if(m.feed){
  c.save();c.beginPath();c.arc(704,954,97,0,7);c.clip();
  c.globalAlpha=.54*m.feed;c.fillStyle='#071935';c.fillRect(600,850,208,208);
  c.restore();glow(c,726,974,25*m.feed,'#ffb435');
 }
 const stroke=m.press<.58?Math.pow(m.press/.58,3):Math.pow((1-m.press)/.42,2);
 stamp(c,2,442,1166+90*stroke);stamp(c,1,442,1300);
 if(m.press>.58&&m.press<1)glow(c,442,1250,78,'#ff9326');
 for(const i of s.items){
  glow(c,i.x,i.y+18,52,'#ff9e34');fitting(c,3,i.x,i.y-28);
 }
 if(!m.broken)stamp(c,3,wall+110,1304);
 else if(m.age<1.4){
  clip(c,500,880,1100,420);
  for(let j=0;j<35;j++){
   const t=m.age,dx=j%7-3,dy=Math.floor(j/7);
   const y=1106+dy*40-(220+190*Math.sin(j*32.3))*t+610*t*t;
   c.save();c.translate(q(wall+14+32*(j%7)+(dx*90+Math.sin(j*8.6)*127)*t),q(y+18));c.rotate(Math.round(t*(j%9-4)*24)/8);
   c.beginPath();c.moveTo(-16,-8);c.lineTo(4,-18);c.lineTo(14,-8);c.lineTo(8,18);c.lineTo(-12,14);c.closePath();c.clip();
   c.drawImage(kit,393+15*(j%7),19+19*dy,16,19,-16,-18,32,38);c.restore();
  }
  c.restore();
  if(m.age<.4)glow(c,998,1196,320*(1-m.age/.4),'#bcffff');
 }
 stamp(c,8,1192,1300);stamp(c,4,1192,1300-220*m.gate);
 if(m.broken){
  contact(c,1190,1210,m.live);
  if(!m.live)glow(c,1190,1210,68+16*Math.sin(t*6),'#ffaf48');
 }
 if(m.preview||m.fuse){
  const h=s.heroes[2];
  glow(c,h.x,1220,136,m.preview?'#ffae3488':'#ff501499');
  if(m.preview)fitting(c,3,h.x,1170);
  else glow(c,h.x,1162,58,'#ff733c');
 }
}
// Clip whole conductor segments at the terminals, preserving their native pitch.
function bus(c,x,y,length,angle,on,t){
 c.save();c.translate(x,y);c.rotate(angle);
 clip(c,0,-18,length,36);
 for(let u=0;u<length;u+=224)stamp(c,14,u+114,18);
 if(!on){c.fillStyle='#100b26b0';c.fillRect(0,-18,length,36)}
 else for(let u=t*152%62;u<length;u+=62)dot(c,u,0,4,'#fff');
 c.restore();c.restore();
}
function contact(c,x,y,on){
 fitting(c,on?2:1,x,y);
 if(on)glow(c,x,y,46,'#00cbff78');
}
function circuit(c,s){
 const m=s.machine,t=s.time,{x,y,r}=pivot;
 bus(c,754,1210,436,0,m.broken,t);
 bus(c,1190,1210,1210-roof,-Math.PI/2,m.live,t);
 bus(c,1190,roof,200,0,m.live,t);
 bus(c,1550,roof,218,0,m.live,t);
 bus(c,1768,roof,650-roof,Math.PI/2,m.live,t);
 bus(c,1768,650,196,0,m.live,t);
 bus(c,2476,650,304,0,m.turn===1||m.east,t);
 // The brass knife connects either the overhead workshop supply or the chamber.
 const routed=m.turn===1||m.east;
 bus(c,well,790,420,Math.PI/2,routed&&m.feed===1,t);
 bus(c,2920,650,650,-Math.PI/2,m.feed===0,t);
 const swing=m.feed*m.feed*(3-2*m.feed);
 bus(c,well,650,140,swing*Math.PI/2,m.feed===0||m.feed===1,t);
 contact(c,2920,650,m.feed===0);contact(c,well,790,routed&&m.feed===1);
 for(const [u,v] of [[1190,roof],[1390,roof],[1550,roof],[1768,roof],[1768,650],[1964,650],[2476,650],[well,650]])
  contact(c,u,v,u<2000?m.live:m.turn===1||m.east);
 // A pressure contact closes the latch circuit. The target hangs on the lower arm.
 drawConnection(c,[[1854,778],[1854,740],[2220,740],[2220,650]],'cable');
 fitting(c,11,1854,740);fitting(c,7,2220,740);
 const offset=q((1-m.lift)*travel);
 for(const dx of [-86,86])drawConnection(c,[[plate+dx,0],[plate+dx,806+offset]],'rail');
 for(const dx of [-86,86])fitting(c,7,plate+dx,650);
 if(m.driving){
  glow(c,plate,650,104,'#ffbf42');
  for(const dx of [-86,86]){
   glow(c,plate+dx,650,56,'#ff992f');
   for(let v=690+q(offset%32);v<792+offset;v+=32)dot(c,plate+dx,v,4,'#ffdb75');
  }
 }
 c.save();c.translate(0,offset-70);
 const shift=q(m.contact*14);
 // The suspended backplate leaves a clear line of fire beneath the contact.
 c.drawImage(kit,390,222,116,10,1652,882,232,20);
 for(let i=0;i<3;i++)fitting(c,4,plate+(i-1)*74,852+shift);
 for(const dx of [-86,86]){
  const h=(22-shift)/2;
  c.drawImage(fittings,60,65,25,h,plate+dx-24,862+shift,50,h*2);
 }
 c.restore();
 if(docked(m)){
  for(let u=1854;u<2200;u+=48)dot(c,u+q(t*140%48),740,4,'#8affef');
  glow(c,plate,806,92,'#ffb433');
 }
 drawConnection(c,[[2220,0],[2220,650]],'rail');
 const f=m.turn*m.turn*(3-2*m.turn),angle=Math.PI/2*(1-f)-Math.sin(m.kick*Math.PI/.36)*.24;
 bus(c,x,y,r,angle,m.turn===1,t);
 bus(c,x,y,r,angle+Math.PI,m.turn===1,t);
 stamp(c,6,x,y+96);
 if(docked(m))glow(c,x,y,104,'#64ffff');
 const u=q(x+r*Math.cos(angle)),v=q(y+r*Math.sin(angle));
 fitting(c,0,u,v);
 if(m.turn===1){contact(c,u,v,true);contact(c,1964,650,true)}
}
function home(c,s){
 const m=s.machine;
 stamp(c,5,well,1306);
 glow(c,well,1176,106,m.feed===1?'#00ceff':'#414fa4');
 stamp(c,8,3078,1300);
 if(m.door)glow(c,3078,1190,140*m.door,'#ff9d36');
 stamp(c,4,3078,1300-218*m.door);
}
export const workshopReady=()=>[kit,shop,fittings,ladder,mid].every(imageReady);
export {ladder,mid,fittings,stamp,bus,contact};
export function drawNight(c,s,cam,view,text=()=>{}){
 if(![far,cool,mid,kit,shop,ladder,fittings].every(imageReady)||!connectionsReady())return {ready:false};
 const m=s.machine;
 c.save();c.imageSmoothingEnabled=false;
 background(c,cam,view,s);stone(c,s);
 circuit(c,s);workshop(c,s);home(c,s);
 if(cam.x<980&&cam.y+view.height>=1100)field(c,s.time,rows);
 const port=terminal(m);
 if(s.active===2&&port){
  const label=port==='shutter'?'USE · OPEN':port==='feed'?(m.cutoff?'USE · POWER ON':'USE · CUT POWER'):m.driving?'↑ ↓ LIFT':'USE · LIFT';
  text(label,m.spark.x,m.spark.y-82,'#fff3b8',13,0,96);
 }
 if(m.preview||m.fuse)text(m.fuse?String(Math.ceil(m.fuse)):'ITEM AGAIN',s.heroes[2].x,m.fuse?1170:1120,'#fff5b3',m.fuse?24:14,0,99);
 const speech=(line,x,y)=>text(line,x,y,'#ffe8b5',12,0,100,{kind:'speech',maxWidth:260,insetTop:88});
 const voice=(line,x,y)=>speech(line,Math.max(cam.x+164,Math.min(cam.x+view.width-150,x)),Math.max(cam.y+118,y));
 if(s.time>1&&s.time<5&&!m.fuse&&!m.preview)voice('“The upstairs window. Still too bright.”',636,view.width>=1300?832:1006);
 if(!m.broken&&s.items.length&&Math.abs(s.heroes[s.active].x-442)<55)text('USE',442,1162,'#ffe59e',12,0,95);
 if(m.fuse>0&&m.fuse<3)voice('“Olaf? Wait. I can fix it.”',564,1030);
 if(m.restored&&s.time-m.returnedAt<4)voice('“You came all this way?”',well,1030);
 if(m.live&&s.time-m.poweredAt<3&&m.spark)voice('“I was going to sleep. Then I saw the roof.”',1190,cam.y+148);
 c.restore();
 return {ready:true,forms:s.heroes.map(h=>h.form)};
}
