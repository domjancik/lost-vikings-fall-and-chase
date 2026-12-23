import {createAtlas} from '../../render/sprite-atlas.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawAlehallHearth} from '../pub/hearth.js';
import {maker} from './glass.js';
import {hamlet} from './dawn.js';
import {ease,homeAt,serveAt,servedAt,takeAt,toastAt} from './campaign.js';

const hall=n=>'assets/alehall135/'+n+'-native.png';
const wood=createAtlas(hall('architecture'),4,4),props=createAtlas(hall('props'),4,4);
const patrons=createAtlas(hall('patrons'),4,4),cup=loadImage(hall('cup'));
export const homeReady=()=>[wood.image,props.image,patrons.image,cup].every(imageReady);
export function homeFocus(m){
 const approach=ease((m.age-18)/7),turn=ease((m.age-29)/6),settle=ease((m.age-35)/5);
 return {x:2600-72*approach+84*(turn-settle),y:m.deck-198+76*approach-48*(turn-settle)};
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
let island;
function valley(c,sky,cam,v,t,y){
 const dx=cam.x+v.width/2-2528,dy=cam.y+v.height/2-y+122;
 const x=q(2510+dx*.88),h=q(y-230+dy*.88);
 c.fillStyle='#29203c';c.fillRect(cam.x,cam.y,v.width,v.height);
 for(const d of [-1,0,1]){
  c.save();c.translate(x-1246+d*1920,0);
  c.drawImage(sky,0,0,960,640,0,h-540,1920,1280);c.restore();
 }
 c.fillStyle='#17154591';c.fillRect(cam.x,cam.y,v.width,v.height);
 for(let i=0;i<16;i++){
  maker(c,x-400+i*54+Math.sin(t*.3+i)*34,h+8+Math.sin(i*19+t*.27)*39,3+i%3,t+i);
 }
 // The roofline the friends once knew has come adrift.
 const roof=q(2760-(t-homeAt)*3+dx*.5),base=q(y-124+dy*.5+Math.sin(t*.55)*10);
 if(!island){
  const canvas=document.createElement('canvas');canvas.width=76;canvas.height=66;
  const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.scale(.5,.5);
  hamlet(g,sky,76,78,1);
  g.globalCompositeOperation='source-atop';g.fillStyle='#121336c9';g.fillRect(0,0,152,132);
  island=canvas;
 }
 c.drawImage(island,roof-76,base-78,152,132);
 for(const side of [-1,1])maker(c,roof+side*80,base-38+6*Math.sin(t+side),8,t+side,true);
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
export function passage(c,s,cam,v,sky){
 const {age:t,deck:y}=s.machine;
 if(t<21)return;
 if(t>=homeAt+1.8){taproom(c,s,cam,v,sky);return}
 const draw=ease((t-22)/2),open=ease((t-homeAt)/1.8);
 const x=2452,h=y-56,r=q(34+Math.hypot(v.width,v.height)*open);
 if(t>=homeAt){
  c.save();c.beginPath();c.arc(x,h,r,0,Math.PI*2);c.clip();taproom(c,s,cam,v,sky);c.restore();
 }
 const f=ease(t-21);
 if(open<.88){
  const angle=draw*2*Math.PI,offset=2.55;
  for(let i=0;i<angle*r;i+=2){
   const u=q(x+r*Math.sin(offset+i/r)),b=q(h-r*Math.cos(offset+i/r));
   if(u<cam.x-6||u>cam.x+v.width+6||b<cam.y-6||b>cam.y+v.height+6)continue;
   c.fillStyle='#ffbe4266';c.fillRect(u-4,b-4,10,10);
   c.fillStyle='#fffaaf';c.fillRect(u,b,4,4);
  }
  const u=x+r*Math.sin(angle+offset),b=h-r*Math.cos(angle+offset);
  light(c,u,b,38,'#ffb421af');
  maker(c,u-(1-f)*140,b-28-(1-f)*340,7,t,true);
 }
}
export function homeWords(s,say){
 const {age:t,deck:y}=s.machine;
 for(const [a,b,x,line] of [
  [19,21.3,2500,'One more thing.'],
  [21.5,23.9,2500,'A door. Just a door.'],
  [26.7,29.7,2398,'You brought the rain back.'],
  [30,33.6,2560,'I used to know every light out there.'],
  [34,36.8,2660,'Look. Someone’s home.'],
  [37,39.3,2398,'Three, as usual?'],
  [39.5,41.55,2560,'Four.'],
  [42.25,45.3,2500,'Tomorrow, let’s go say hello.']
 ])if(t>=a&&t<b)say('“'+line+'”',x,y-90);
}
