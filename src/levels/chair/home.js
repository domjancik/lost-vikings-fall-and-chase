import {createAtlas} from '../../render/sprite-atlas.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawAlehallHearth} from '../pub/hearth.js';
import {maker} from './glass.js';
import {hamlet,revision,citadel} from './dawn.js';
import {ease,homeOffset,homeAt,serveAt,servedAt,takeAt,toastAt} from './campaign.js';

const hall=n=>'assets/alehall135/'+n+'-native.png';
const wood=createAtlas(hall('architecture'),4,4),props=createAtlas(hall('props'),4,4);
const patrons=createAtlas(hall('patrons'),4,4),cup=loadImage(hall('cup'));
// Extend only the middle plank of the tavern bench. Each leg and
// end cap keeps its native width.
export function bench(c,x,y){
 for(let i=0;i<5;i++){
  const from=i===0?142:i===4?166:154;
  c.drawImage(props.image,from,45,12,13,x-60+24*i,y-26,24,26);
 }
}
// Familiar objects from the tavern, now mixed into the heap of rejects.
const salvage=[[9,31,47,27],[210,24,29,34],[16,72,32,49],[153,164,18,23],[144,88,33,33]];
export function discarded(c,n){
 const [u,v,w,h]=salvage[n];
 c.drawImage(props.image,u,v,w,h,-w,-2*h,w*2,h*2);
}
export const homeReady=()=>[wood.image,props.image,patrons.image,cup].every(imageReady);
export function homeFocus(m){
 const approach=ease((m.age-18)/7),turn=ease((m.age-29)/6),settle=ease((m.age-35)/5);
 return {x:2600-homeOffset*ease((m.age-homeAt)/2.5)-72*approach+84*(turn-settle),y:m.deck-198+76*approach-48*(turn-settle)};
}
function set(c,atlas,n,x,y,w=64){
 atlas.drawGrounded(c,n,{x:q(x-w),y:y-w*2,w:w*2,h:w*2},[{x:-5000,y,w:10000}]);
}
function timber(c,n,u,v,w,h,x,y){
 c.drawImage(wood.image,n%4*64+u,Math.floor(n/4)*64+v,w,h,q(x),q(y),w*2,h*2);
}
function post(c,x,y){
 set(c,wood,4,x,y);
 for(let i=0;i<9;i++)timber(c,4,26,24,12,24,x-12,y-156-i*48);
}
function light(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'#ff901000');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}

function valley(c,sky,cam,v,t,y){
 const dx=cam.x+v.width/2-2528,dy=cam.y+v.height/2-y+122;
 const x=q(2510+dx*.88),h=q(y-230+dy*.88);
 c.fillStyle='#29203c';c.fillRect(cam.x,cam.y,v.width,v.height);
 for(const d of [-1,0,1]){
  c.save();c.translate(x-1246+d*1920,0);
  c.drawImage(sky,0,0,960,640,0,h-540,1920,1280);c.restore();
 }
 // A farther crew keeps revising a spire even after the light
 // in the nearest house comes on.
 const distant=1-.54*revision(t,11,26);
 const tx=q(x-62+9*Math.sin(t*.23)),ty=h+48;
 citadel(c,sky,tx,ty,distant);
 const ridge=ty+56-q(136*distant);
 for(const side of [-1,1]){
  maker(c,tx+side*14,ridge-18,5,t+side,true);
  if(distant<1)light(c,tx+side*10,ridge,13,'#f6c463c0');
 }
 c.fillStyle='#17154591';c.fillRect(cam.x,cam.y,v.width,v.height);
 for(let i=0;i<16;i++){
  maker(c,x-400+i*54+Math.sin(t*.3+i)*34,h+8+Math.sin(i*7.62+t*.27)*52,3+i%3,t+i);
 }
 // The roofline the friends once knew has come adrift.
 const roof=q(2760-(t-homeAt)*3+dx*.5),base=q(y-124+dy*.5+Math.sin(t*.55)*10);
 // The world keeps changing outside. Finish this particular roof
 // before the light comes on, so the last beat has somewhere to land.
 const built=1-.46*revision(t,24,24)*ease((32-t)/3);
 hamlet(c,sky,roof,base,built);
 const edge=base-q(76*(2*built-1));
 for(const side of [-1,1]){
  const reach=ease((1-built)*8),u=roof+side*(80-50*reach);
  maker(c,u,edge-26+64*(1-reach)+6*Math.sin(t+side),8,t+side,reach>.4);
  if(reach>.4)light(c,u,edge,32,'#ffbd36bf');
 }
 if(t>32.5){
  const f=ease((t-32.5)/.55);
  light(c,roof,base-28,66*f+1,'#ffad38ab');
  c.fillStyle='#fff4b3';c.fillRect(roof-4,base-34,8,q(12*f));
 }
}
function taproom(c,s,cam,v,sky){
 const {deck:y,age:t}=s.machine;
 valley(c,sky,cam,v,t,y);
 for(let i=0;i<9;i++)for(let j=0;j<5;j++)timber(c,0,5,6,56,53,2360-(i+1)*112,y-106*(j+1));
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)timber(c,0,5,6,56,53,2840+i*112,y-106*(j+1));
 c.fillStyle='#261919';c.fillRect(cam.x,y,v.width,v.height);
 for(let i=-7;i<=11;i++){
  const x=2258+i*116;
  timber(c,8,3,2,58,15,x,y);
  for(let j=0;j<4;j++)timber(c,9,3,2,58,58,x,y+30+j*116);
 }
 for(const x of [2200,2360,2840])post(c,x,y);
 for(let i=-6;i<=11;i++)timber(c,5,7,22,48,18,2360+i*96,y-306);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)timber(c,0,5,6,56,53,2340+i*112,y-304-106*(j+1));
 set(c,wood,10,2414,y-204);
 c.save();c.translate(2840,y-204);c.scale(-1,1);set(c,wood,10,56,0);c.restore();
 set(c,wood,13,2278,y-118);
 set(c,wood,11,2280,y);
 c.save();c.translate(2280-1170,y-760);drawAlehallHearth(c,s,cam,v);c.restore();
 light(c,2280,y-46,200+Math.sin(t*7)*6,'#ff8e2166');
 set(c,props,11,2906,y);
 const serve=ease((t-serveAt)/(servedAt-serveAt));
 set(c,patrons,serve>0&&serve<1?2:Math.floor(t*.8)%2,2398,y,56);
 set(c,props,1,2440,y);
 for(const x of [2432,2448])c.drawImage(cup,x-cup.width,y-38-2*cup.height,cup.width*2,cup.height*2);
 const take=ease((t-takeAt)/(toastAt-takeAt));
 if(take<1)c.drawImage(cup,q(2464+18*take)-cup.width,q(y-38-10*take)-2*cup.height,cup.width*2,cup.height*2);
 if(t>serveAt)c.drawImage(cup,q(2412+4*serve)-cup.width,q(y-50+12*serve)-2*cup.height,cup.width*2,cup.height*2);
 set(c,patrons,12+Math.floor(t*3)%4,2802,y,56);
 for(let i=0;i<48;i++){
  const x=2370+(i*157+t*52)%460,h=y-280+(i*31+t*298)%272;
  c.fillStyle='#aaccff5c';c.fillRect(q(x),q(h),2,6);
 }
}
// A glass worker traces the opening from the maker's hand. Its inside is the live
// tavern, sharing the lift's foot line throughout the crossing.
let pane;
function threshold(c,x,y,t,open){
 // Bend the live pixels of both rooms through the moving glass seam.
 const {width,height}=c.canvas,m=c.getTransform();
 if(!pane)pane=document.createElement('canvas');
 if(pane.width!==width||pane.height!==height){pane.width=width;pane.height=height}
 const g=pane.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(c.canvas,0,0);
 const top=-m.f/m.d,left=-m.e/m.a;
 for(let v=q(top);v<top+height*2;v+=2){
  const a=Math.min(1,open*3+Math.max(0,Math.min(1,(y-v+22)/22,(v-y+164)/22)));
  if(!a)continue;
  const d=q((Math.sin(v*.075+t*6)*5+Math.sin(v*.19-t*8)*2)*a);
  for(const u of [-32,-16,0,16]){
   const shift=q(((u<0?1:-1)*(u===-16||!u?12:4)+d)*a);
   c.drawImage(pane,Math.round((x+u+shift-left)/2),Math.round((v-top)/2),8,1,x+u,v,16,2);
  }
  c.fillStyle='#5cdfff73';c.fillRect(x+d-6,v,12,2);
  c.fillStyle='#fffbb9';c.fillRect(x+d,v,2,2);
  if(Math.sin(v*40+t*12)>.84){c.fillStyle='#ffa840';c.fillRect(x-d-6,v,14,2)}
 }
}
export function passage(c,s,cam,v,sky){
 const {age:t,deck:y}=s.machine;
 const live=s.time;
 const door=2492,open=ease((t-homeAt)/2.55),trace=ease((t-21.3)/2.54);
 const drawRoom=()=>{
  c.save();c.translate(-homeOffset,0);
  taproom(c,s,{...cam,x:cam.x+homeOffset},v,sky);c.restore();
 };
 if(open===1){drawRoom();return}
 const x=q(door+Math.max(0,cam.x+v.width-door+46)*ease((open-.46)/.54));
 const w=q(88+2*v.width*ease(open*2)),h=q(150+v.height*ease(open*2));
 if(trace===1){
  c.save();c.beginPath();c.rect(x-w,y-h,w,h+q(open*v.height));c.clip();drawRoom();c.restore();
  threshold(c,x,y,live,open);
  light(c,x,y-80,108,'#ffbd4680');
 }
 // Trace up the jamb, across the lintel and back to the sill.
 const edges=[[door,y,door,y-150],[door,y-150,door-88,y-150],[door-88,y-150,door-88,y]];
 let remaining=388*trace,tipX=door,tipY=y;
 for(const [a,b,u,v] of edges){
  const length=Math.hypot(u-a,v-b),f=Math.min(1,remaining/length);
  if(f<=0)break;
  tipX=q(a+(u-a)*f);tipY=q(b+(v-b)*f);
  if(!open){
   const l=Math.min(a,tipX),r=Math.min(b,tipY),dx=Math.abs(tipX-a),dy=Math.abs(tipY-b);
   c.fillStyle='#ec86258c';c.fillRect(l-4,r-4,dx+10,dy+10);
   c.fillStyle='#fff5bb';c.fillRect(l-1,r-1,dx+4,dy+4);
  }
  remaining-=length;
 }
 if(open<.4){
  tipY-=ease(open/.4)*v.height;
  light(c,tipX,tipY,50,'#ffb421af');
  maker(c,tipX-(1-ease((t-21)/.4))*140,tipY-28-(1-ease((t-21)/.4))*340,7,live,true);
 }
}
export function homeWords(s,say){
 const {age:t,deck:y}=s.machine;
 for(const [a,b,x,line,speaker] of [
  [19,21.3,2500,'One more thing.'],
  [21.5,23.9,2500,'A door. Just a door.'],
  [26.7,29.7,2398,'You brought the rain back.','ASTRID'],
  [30,33.6,2560,'I used to know every light out there.','OLAF'],
  [34,36.8,2660,'Look. Someone’s home.','ERIK'],
  [37,39.3,2398,'Three, as usual?','ASTRID'],
  [39.5,41.55,2560,'Four.','OLAF'],
  [42.25,45.3,2500,'Tomorrow, let’s go say hello.']
 ])if(t>=a&&t<b)say('“'+line+'”',x-(a>homeAt?homeOffset:0),y-90,speaker);
}
