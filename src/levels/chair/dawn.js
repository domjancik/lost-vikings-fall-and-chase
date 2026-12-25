import {printFront} from '../nursery/field-optics.js';
import {drawCreationGlass} from '../nursery/glass.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
const shell=loadImage('assets/nursery/parent.png'),cup=loadImage('assets/nursery/grid.png');
export const lensReady=()=>imageReady(shell)&&imageReady(cup);
import {maker} from './glass.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {ease,summit,closeCup} from './campaign.js';

const wrap=(n,w)=>((n%w)+w)%w;
export function dawnView(s,view){
 if(s.level.mechanic!=='chair'||s.machine.phase!=='dawn')return view;
 // One panorama framing throughout the lift. Track the party through
 // the doorway without resampling the pixel grid on each frame.
 const h=closeCup(s.machine.age)?176:q(Math.min(760,Math.max(568,1040*view.height/view.width)));
 return {...view,width:q(h*view.width/view.height),height:h};
}
export function horizon(cam,view){
 // Keep both jobs in the composition while the deck climbs past the workshop.
 const cx=cam.x+view.width/2,cy=cam.y+view.height/2;
 return {x:q(cx-1246+(2600-cx)*.13),y:q(cy-686+(summit-176-cy)*.13)};
}
function mote(c,x,y,color,n=2){c.fillStyle=color;c.fillRect(q(x),q(y),n,n)}
function flare(c,x,y,t){
 const g=c.createRadialGradient(x,y,0,x,y,32);
 g.addColorStop(0,'#ffffc66e');g.addColorStop(.25,'#ffbd4d40');g.addColorStop(1,'#ff990000');
 c.fillStyle=g;c.fillRect(q(x)-32,q(y)-32,64,64);
 for(let i=0;i<4;i++){
  const f=(t*1.75+i/4)%1;
  mote(c,x+(i-1.5)*10*f,y-50*f+70*f*f,i%2?'#fff8cca0':'#ffb63599',2);
 }
}
// Lift the original spire and its bedrock. Source rows are sampled 1:1.
const tower=[[357,364,479,481],[362,368,474,485],[368,395,474,485],
 [391,395,462,490],[395,400,448,501],[400,405,451,500],[405,410,459,497],
 [410,415,465,492],[415,419,470,490],[419,425,472,481]];
export function citadel(c,sky,x,y,progress=1){
 for(const [top,end,left,right] of tower){
  const height=Math.min(end-top,Math.round(progress*68)-(425-end));
  if(height<=0)continue;
  c.drawImage(sky,left,end-height,right-left,height,q(x+(left-480)*2),q(y+(end-height-397)*2),2*(right-left),2*height);
 }
}
export function hamlet(c,sky,x,y,f){
 // Rebuild the longhouse from the waterfront on a drifting outcrop.
 const base=Math.min(1,f*2);
 for(let j=0;j<26;j++){
  if(j<26*(1-base))continue;
  const w=Math.floor((1-j/28)*37+Math.sin(j*2)*2);
  c.drawImage(sky,477-w,397+j,w*2,1,q(x)-w*2,q(y)+j*2,w*4,2);
 }
 const built=Math.round(38*Math.max(0,2*f-1));
 for(let j=0;j<built;j++){
  const w=j<5?33:j<29?31-Math.floor((j-4)*.5):22;
  const v=442-j;
  if(j<29)c.drawImage(sky,254-w,v,2*w,1,q(x)-w*2,q(y)-2*j-2,4*w,2);
  else for(const u of [230,269])c.drawImage(sky,u,v,8,1,q(x)+2*(u-254),q(y)-2*j-2,16,2);
 }
}
function fall(c,x,y,t,height){
 if(height<4)return;
 c.save();
 for(let j=0;j<height;j+=2){
  const f=j/height;
  c.globalAlpha=1-f*f;
  const u=x+Math.sin(j/32+t)*f*7;
  c.fillStyle='#448ee3';c.fillRect(q(u),q(y+j),10,2);
  for(let i=0;i<4;i++){
   const bright=wrap(j-t*136+i*21,57)<18;
   mote(c,u+2*i,y+j,bright?'#fff9e5':'#91ccfa');
  }
 }
 c.restore();
}
// A mason cuts back a completed arch to its piers and keys it again.
// The opposite pier stays up to support the neighbouring span.
export function revision(t,period,delay=0){
 if(t<delay)return 0;
 const phase=wrap(t-delay,period)/period;
 return ease(phase/.28)-ease((phase-.36)/.42);
}
function arch(c,sky,sx,sy,t){
 const y=sy+770,edge=sx+1496;
 // Grow piers from the waterline and lay keyed arches between the columns.
 for(let i=0;i<4;i++){
  const age=t-3.9-i*3.65,right=edge-48*i,left=right-48;
  const cut=revision(t,16+i*1.7,18+i*3.6);
  const height=q(130*ease(age/1.55)),span=q(24*ease((age-1.35)/1.9)*(1-cut));
  if(height){
   for(let v=0;v<height;v+=40){
    const h=Math.min(40,height-v);
    c.drawImage(sky,747,395,6,h/2,left-2,y+130-v-h,12,h);
   }
   c.drawImage(sky,747,394,6,3,left-2,y+128,12,6);
  }
  if(span){
   for(const side of [0,1]){
    for(let j=0;j<span;j+=2){
     const u=side?46-j:j;
     const h=6+Math.round(12*(1-Math.sqrt(Math.max(0,1-((u-24)/24)**2))));
     c.drawImage(sky,748+u/2,385,1,h,left+u,y,2,h*2);
    }
   }
  }
  if(t>=18+i*3.6){
   const phase=wrap(t-18-i*3.6,16+i*1.7)/(16+i*1.7);
   const arrive=ease(phase/.12)*ease((1-phase)/.22);
   const u=left+span;
   maker(c,u+18*(1-arrive),y-24-330*(1-arrive),6,t,true);
   if(cut>0&&cut<1&&arrive>.95)flare(c,u,y,t+i);
  }
  if(age< -3.7||age>6.4)continue;
  const tipY=y+130-height;
  const jobX=left+span;
  const flyIn=ease(-age/3.7),flyOut=ease((age-3.2)/3.2);
  maker(c,jobX+164*flyIn+140*flyOut,tipY-22-670*flyIn-590*flyOut,6,t,true);
  if(age>0&&age<3.2)flare(c,jobX,tipY,t);
 }
}
function flotilla(c,cam,view,t,rate,count,base,spread,drift){
 const cx=cam.x+view.width/2,cy=cam.y+view.height/2;
 const span=1920;
 for(let i=0;i<count;i++){
  const dx=wrap(i*733+Math.sin(i*19)*53+t*drift*(i%2?1:-1)*(1+i%5*.19)+(2600-cx)*rate,span)-span/2;
  const band=-260+wrap(i*i*43+i*17+rate*192,278);
  const dy=band+(summit-176-cy)*rate+Math.sin(i*3+t*.8)*17;
  const r=base+i%spread;
  if(Math.abs(dx)>view.width/2+r*3||Math.abs(dy)>view.height/2+r*3)continue;
  const avoid=ease((134-Math.abs(dx))/108)*ease((109-Math.abs(dy+114))/78);
  maker(c,cx+dx,cy+dy+avoid*(band<-114?-74:78),r,t+i);
 }
}
export function farWorld(c,sky,sx,sy,cam,view,t){
 flotilla(c,cam,view,t,.13,60,3,3,6);
 arch(c,sky,sx,sy,t);
 const x=sx+960,y=sy+794;
 const renew=revision(t,18,14);
 const rise=ease((t-5)/7),h=q(208*rise);
 if(h){
  // Reveal the distant slope where the tower used to stand.
  c.drawImage(sky,447,356,12,37,x-12,y-82,24,74);
  fall(c,x-6,y-h+40,t,h);
  citadel(c,sky,x,y-h,1-.56*renew);
 }
 for(const d of [-1,1]){
  const atWork=ease(renew*8);
  const u=x+(44-34*atWork)*d,v=y-h-18+atWork*(-78+76*renew);
  maker(c,u,v,7,t+d,true);
  if(t>4&&t<12||renew>0&&renew<1)flare(c,u,v+24,t);
 }
}
export function changedWorld(c,sky,cam,view,t){
 const cx=cam.x+view.width/2,cy=cam.y+view.height/2;
 const mx=cx+(2600-cx)*.41,my=cy+(summit-176-cy)*.41;
 flotilla(c,cam,view,t,.41,16,6,4,16);
 // A second pair prints a suspended island from its lowest stones upwards.
 const x=mx+394+Math.sin(t*.28)*28,y=my-102+12*Math.cos(t*.49);
 const renew=revision(t,14,18);
 const progress=ease((t-3)/8)-.47*renew;
 const working=progress>0&&progress<1;
 hamlet(c,sky,x,y,progress);
 const tip=y+52-q(Math.min(1,progress*2)*52+Math.max(0,2*progress-1)*76);
 if(working)printFront(c,x,tip,progress>.5?60:90,t);
 for(const d of [-1,1]){
  const away=ease((t-11)/3)*(1-ease(renew*6));
  const u=x+d*(22+32*Math.sin(progress*Math.PI)+54*away);
  maker(c,u,tip-30-94*away+6*Math.sin(t+d),10,t+d,working);
  if(working&&away<.3)flare(c,u,tip,t+d);
 }
 if(progress>.5)fall(c,x-12,y+38,t,100*ease((t-7)/4));
 flotilla(c,cam,view,t,.78,7,11,6,40);
 // Follow the lifted rock with reflected light on the fjord.
 for(let i=0;i<28;i++){
  const x=mx+Math.sin(i*101.2+t*.5)*(26+i*2);
  const y=my+242+3*i;
  c.fillStyle=i%3?'#fff59da0':'#ffa176ab';c.fillRect(q(x),q(y),q(12+10*Math.sin(i+t)),2);
 }
}
// One near pass through the front of the lift. The tavern cup is still
// being made even here, long after the last drink was served.
export function passingGlass(c,cam,view,t){
 const cx=cam.x+view.width/2,cy=cam.y+view.height/2;
 const x=q(cx+774-t*195+(2600-cx)*.93),y=q(cy-34+(summit-176-cy)*.08+Math.sin(t*1.6)*20);
 if(x<cam.x-110||x>cam.x+view.width+110||y<cam.y-110)return;
 drawCreationGlass(c,shell,Math.min(3.1,t*.56),g=>g.drawImage(cup,0,1106,20,18,-10,6,20,18),x,y,true);
}
