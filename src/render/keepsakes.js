import {loadImage} from './image-loader.js';
import {snapPixel as q} from './pixel-grid.js';
const sheet=loadImage('assets/echo/keepsakes.png');
const unit=t=>Math.max(0,Math.min(1,t));
const ease=t=>unit(t)**2*(3-2*unit(t));
export function relic(c,n,x,y){
 if(sheet.naturalWidth)c.drawImage(sheet,n%4*56,(n>>2)*40,56,40,q(x)-56,q(y)-80,112,80);
}
function pixel(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(q(x),q(y),w,h)}
function staple(c,x,y){
 pixel(c,x-2,y-2,16,10,'#3b201e');pixel(c,x,y,12,6,'#ba6031');pixel(c,x,y,12,2,'#ffde96');
}
export function memory(c,s,ox=0,oy=0){
 const m=s.machine,t=s.time,at=k=>m[k]==null?-1:t-m[k],draw=(n,x,y)=>relic(c,n,x,y);
 c.save();
 switch(s.level.mechanic){
 case 'alehall':{
  const a=ease((at('seatAt')-.38)/1.2);
  draw(1,1314,760);draw(0,1076+238*a,704+30*a-48*Math.sin(a*Math.PI));
  break;
 }
 case 'sewer':{
  const g=m.globe,d=g.age-g.turnAt;
  c.globalAlpha=g.kindled?1:.36;draw(2,474,696);c.globalAlpha=1;
  for(const start of [.65,1.03]){
   const u=(d-start)*4;
   if(u>=0&&u<1)for(let i=-2;i<=2;i++)pixel(c,474+16*i*u,674-40*u+36*u*u+4*i,4,4,'#ffdc7c');
  }
  break;
 }
 case 'water':{
  const d=at('pailAt'),a=ease(d)-ease(d-1.8);
  for(const x of [1818,1882]){
   pixel(c,x,864,12,136,'#251b22');pixel(c,x+2,864,6,134,'#806147');
  }
  pixel(c,1810,746,112,38,'#211d23');
  for(let i=0;i<7;i++)pixel(c,1812+16*i,746,4,38,'#66473a');
  for(let i=0;i<2;i++)for(let j=0;j<7;j++)staple(c,1810+16*j,742+i*38);
  draw(10,1850,878);
  if(d>0){
   pixel(c,1816,842,68,q(12*ease(d)),'#75e6de99');
   pixel(c,1816,820,4,26,'#8adbd9');
   pixel(c,1880,758,24,q(28+54*a),'#553328');
   pixel(c,1884,758,6,q(28+54*a),'#906445');
   draw(11,1868,786+70*a);
  }
  break;
 }
 case 'momentum':{
  const b=m.ball;
  pixel(c,664,492,10,108,'#3f2923');pixel(c,666,492,4,108,'#ac7852');
  draw(12,656,616+24*ease(1-Math.abs(b.x-584)/100));
  if(b.x>=580||b.branch!=='upper'){
   c.translate(q(b.x),q(b.y));c.rotate(b.angle);draw(7,34,10);
  }
  break;
 }
 case 'clockwork':{
  const b=m.wheel;
  if(!m.joined||m.pinBroken)break;
  if(b.mode==='docked'){
   const reach=18*Math.sin(m.drive*24);
   draw(12,b.x+148-reach,b.y+16);draw(15,b.x-148+reach,b.y+16);
  }
  c.translate(q(b.x),q(b.y));c.rotate(b.angle);
  staple(c,80,-8);staple(c,80,6);break;
 }
 case 'freight':{
  const d=at('streetAt');
  if(d<0)break;
  // Native window mullions in freight109/far-native, repeated with the far plane.
  const windows=[[37,107,1,6],[126,339,6,15],[151,339,6,15],[173,270,3,10],[188,268,4,13],[204,270,3,11],[207,200,3,14],[221,339,6,15],[256,180,6,49],[369,262,4,19],[375,257,4,24],[381,253,4,28],[388,257,4,24],[425,78,4,25],[447,82,4,21],[519,211,5,24],[548,114,2,16],[692,96,7,43],[714,180,7,21]];
  for(let k=-1;k<=1;k++)windows.forEach(([x,y,w,h],i)=>{
   c.globalAlpha=.76*ease((d-i*.13)*3)*(i===11?1:1-ease(d-5-i*.04));
   for(let j=0;j<h;j+=6)pixel(c,ox+1536*k+2*x,oy+2*(y+j),2*w,2*Math.min(h-j,5),'#ffd680');
  });

  break;
 }
 case 'warden':{
  const p=m.cargo;
  for(let i=0;i<4;i++)staple(c,p.x+30+i*70,p.y+14);
  pixel(c,1866,736,8,28,'#9a714c');
  pixel(c,1838,736,64,8,'#593824');
  c.beginPath();c.rect(1830,716,80,q(94*m.release));c.clip();draw(4,1870,798);break;
 }
 case 'orbit':{
  c.globalAlpha=.68;
  for(let i=0;i<3;i++){
   const a=(t/10+i*.29)*Math.PI*2;
   if(i===0){
    const strike=t%10;
    draw(13,ox+772+40*Math.sin(a),oy+284+Math.min(180,strike*(10-strike)*16));
    if(strike<.7){c.save();c.globalAlpha=.48*(1-strike/.7);pixel(c,ox+790,oy+244,6,6,'#ffdb92');c.restore();}
   }
   draw(i+4,ox+480+236*Math.cos(a),oy+288+108*Math.sin(a));
  }
  break;
 }
 case 'lode':{
  const d=at('copyAt'),a=ease(d);
  pixel(c,2980,410,128,98,'#251d29');pixel(c,2984,414,120,90,'#132936');
  for(let i=0;i<6;i++)pixel(c,2986+i*20,416,4,86,'#35434c');
  for(const y of [410,500])for(let x=2980;x<3108;x+=16)staple(c,x,y);
  if(d>0){
   pixel(c,3042,508,4,68,'#e0ad5c');
   draw(15,2998+20*a,484);draw(12,3090-20*a,484);
   c.beginPath();c.rect(3012,498-q(64*a),64,64);c.clip();draw(14,3044,498);
  }
  break;
 }
 case 'cycle':{
  const d=at('pauseAt'),u=(1-Math.cos((t-(d<0?0:Math.min(2.4,d)))*2))*.5;
  pixel(c,1356,270,236,8,'#4d3122');pixel(c,1356,270,236,2,'#efb568');
  for(const x of [1360,1540])pixel(c,x,232,8,46,'#574334');
  draw(15,1380+66*u,288);draw(13,1430+100*u,308);draw(12,1580-54*(1-u),288);
  break;
 }
 case 'orchard':{
  const x=ox+646,y=oy+402;
  c.globalAlpha=.78;
  pixel(c,x-62,y,124,6,'#573c31');pixel(c,x-54,y+6,108,380,'#3b3532');
  draw(8,x,y);if(!m.rang)draw(0,x+38,y-48);break;
 }
 }
 c.restore();
}
// Pane rectangles follow the brickworks mullions, independently of the valley.
export function workshopLights(c,s,ox,oy){
 const d=s.time-s.machine.streetAt;
 if(!(d>0))return;
 c.save();
 for(let k=-1;k<=2;k++){
  const x=ox+k*1536;
  for(const [i,[left,top,cols,rows]] of [[62,136,4,4],[237,216,4,3],[339,232,4,2],[429,232,4,2],[692,270,3,2]].entries()){
   c.globalAlpha=.75*ease((d-i*.42)*3)*(i===0?1:1-ease(d-4.2-i*.1));
   for(let j=0;j<cols;j++)for(let r=0;r<rows;r++){
    pixel(c,x+2*(left+j*9),oy+2*(top+r*16),14,26,r?'#dd7636':'#f7b750');
   }
  }
 }
 c.restore();
}
export function storySpeech(s,text){
 const m=s.machine,t=s.time;
 function say(start,length,line,x,y){
  if(t>=start&&t<start+length)text(line,x,y,'#fff0c8',14,0,100,{kind:'speech',maxWidth:280,insetTop:18});
 }
 switch(s.level.mechanic){
 case 'alehall':say(m.seatAt,2,'Still saving his seat?',1300,614);say(m.seatAt+2,2,'He always comes in late.',1040,620);break;
 case 'clockwork':say(m.seamAt,3,'He always went round twice.',m.wheel.x,m.wheel.y-144);break;
 case 'warden':say(m.visitorAt+.45,3,'Just a moment.',1860,686);break;
 case 'cycle':say(m.pauseAt+.55,2,'Nearly.',1480,196);break;
 case 'nursery':say(Math.max(m.openedAt+1.55,m.offerAt)+.5,3,'He made this for me.',s.heroes[2].x,s.heroes[2].y-94);break;
 }
}
