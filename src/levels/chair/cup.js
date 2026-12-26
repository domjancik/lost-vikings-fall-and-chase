import {drawWorldSprite} from '../../render/sprite-light.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {printFront} from '../nursery/field-optics.js';
import {glow,dot} from '../nightshift/render.js';
import {ease,chamber,seat,ground,dockY,cupImpact,serveAt,servedAt,takeAt,toastAt,setDownAt} from './campaign.js';

// The same staves, bands and cast ear as the workbench. Extend the straight
// course between the hoops, never the rim. The last design is the first again.
const designs=[
 {extra:0,ear:0},{extra:0,ear:-2},{extra:8,ear:-6,silver:true},
 {extra:14,ear:-10,twin:true},{extra:0,ear:2,twin:true,silver:true}
];
let silver;
function pewter(crew){
 if(!silver){
  silver=document.createElement('canvas');silver.width=24;silver.height=19;
  const g=silver.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(crew,102,103,24,19,0,0,24,19);
  const image=g.getImageData(0,0,24,19),d=image.data;
  for(let i=0;i<d.length;i+=4){
   const l=(d[i]+d[i+1])*0.5;
   d[i]=l*.8;d[i+1]=l;d[i+2]=l+32;
  }
  g.putImageData(image,0,0);
 }
 return silver;
}
function vessel(c,crew,x,y,style,offset=0,broken=false){
 const {ear,extra,silver,twin}=style;
 const art=silver?pewter(crew):crew,u=silver?0:102,v=silver?0:103;
 drawWorldSprite(c,art,u,v,15,14,x-16,y-38-extra,30,28);
 if(extra)drawWorldSprite(c,art,u,v+7,15,extra/2,x-16,y-10-extra,30,extra);
 drawWorldSprite(c,art,u,v+14,15,5,x-16,y-10,30,10);
 for(const side of twin?[1,-1]:[1]){
  if(broken&&side===1)continue;
  c.save();c.translate(x,y);c.scale(side,1);
  drawWorldSprite(c,art,u+15,v+4,8,13,12,-30+ear+offset,16,26);
  c.restore();
 }
}
export function revision(clock){
 const cycle=clock/3.55,step=Math.floor(cycle),t=cycle-step;
 return {index:step%designs.length,next:(step+1)%designs.length,
  print:ease((t-.47)/.39),adjust:q(4*Math.sin(t*15)*Math.sin(Math.PI*ease((t-.15)/.31)))};
}
// Only the forearm moves. Sample the palm and cuff from his open-hand
// pose, with the end of the sleeve anchored at the elbow.
function reachFor(c,crew,person,x,sole,hx,hy){
 c.save();c.translate(x,sole);
 c.save();c.beginPath();c.rect(-28,-46,56,50);c.rect(-28,-30,16,12);c.clip('evenodd');
 person(c,2,0,0);c.restore();
 const reach=Math.max(0,-10-hx-12);
 for(let i=0;i<reach;i+=2)drawWorldSprite(c,crew,75,17,1,5,hx+12+i,q(hy+4+(-28-hy)*i/reach),2,10);
 drawWorldSprite(c,crew,67,15,7,6,hx,hy,14,12);
 c.restore();
}
function drafting(c,crew,m,x,y){
 const clock=m.cupClock||0,{index,next,print,adjust}=revision(clock);
 const edge=y-q(56*print);
 glow(c,x,y-18,52,'#ffb83e45');
 if(print===0||print===1)vessel(c,crew,x,y,designs[print===1?next:index],adjust);
 else{
  c.save();c.beginPath();c.rect(x-32,y-56,64,edge-y+56);c.clip();
  vessel(c,crew,x,y,designs[index],adjust);c.restore();
  // Replace only the rows already reached by the writing light.
  c.save();c.beginPath();c.rect(x-32,edge,64,y-edge);c.clip();
  vessel(c,crew,x,y,designs[next]);c.restore();
  printFront(c,x,edge,62,clock);
 }
 const tip=x+18,top=y-18+adjust;
 for(let i=0;i<4;i++){
  const a=(clock*2+i/4)%1;
  dot(c,tip+16*(1-a),top+6*(1-a)-Math.sin(a*Math.PI)*5,2,i%2?'#ffab3a':'#fff9b5');
 }
}
export function atChair(c,crew,person,m,x,sole){
 const {adjust,print}=revision(m.cupClock);
 const hand=q(adjust-4*Math.sin(Math.PI*print));
 reachFor(c,crew,person,x,sole,-28,hand-30);
 const transfer=m.phase==='rise'?ease(m.age/1.25):1;
 const cx=q(1242+(x-48-1242)*transfer),cy=q(1198+(sole-4-1198)*transfer-52*Math.sin(Math.PI*transfer));
 drafting(c,crew,m,cx,cy);
}

// During the rescue the half-finished handle separates from the falling cup.
export function dropped(c,crew,m,t){
 const a=Math.max(0,t-m.releaseTime),u=Math.min(1,a/cupImpact);
 const hop=Math.min(1,(a-u*cupImpact)/.24);
 const x=seat-48-q(56*u+14*hop),y=q(dockY-108+(ground-dockY+108)*u*u-44*hop*(1-hop));
 const {index,next,print}=revision(m.cupClock||0);
 const style=designs[print>.5?next:index];
 vessel(c,crew,x,y,style,0,true);
 const bounce=Math.min(1,Math.max(0,(a-.6)/.34));
 const tipY=q(dockY-112+(ground-dockY+112)*Math.min(1,a/.6)**2-78*bounce*(1-bounce));
 const angle=Math.round(6*ease(bounce*1.45))*Math.PI/12;
 c.save();c.translate(q(x+20+22*u+18*bounce),tipY-q(13*Math.cos(angle)+8*Math.sin(angle)));
 c.rotate(angle);
 c.drawImage(style.silver?pewter(crew):crew,style.silver?15:117,style.silver?4:107,8,13,-8,-12,16,26);
 c.restore();
}

// Cutaway uses the same pose, revision and simulation time, even while
// the player is out of sight of the chair. Keep the other inset for puzzles.
let lens;
export function detail(c,s,left,top,v,crew,person){
 const m=s.machine;
 if(m.phase!=='hoist'&&!(m.phase==='rise'&&m.age>=1.25))return;
 if(!lens){
  const canvas=document.createElement('canvas');canvas.width=58;canvas.height=40;
  lens=canvas.getContext('2d');lens.scale(.5,.5);lens.imageSmoothingEnabled=false;
 }
 const g=lens;
 g.clearRect(0,0,116,80);
 for(const [d,col] of [[0,'#160e20'],[2,'#b67b39'],[4,'#543243'],[6,'#17142b']]){
  g.fillStyle=col;g.fillRect(d+6,d,104-2*d,80-2*d);g.fillRect(d,d+6,116-2*d,68-2*d);
 }
 g.save();g.beginPath();g.rect(6,6,104,68);g.clip();
 glow(g,76,38,34,'#73cbd33e');
 atChair(g,crew,person,m,80,66);g.restore();
 const scale=Math.max(1,Math.round((v.mobile?1:1.55)/v.uiScale));
 const reserve=v.mobile&&m.spark&&s.active===2?134:10;
 const w=116*scale,h=80*scale,y=q(top+42/v.uiScale);
 // At high zoom the brake operator's head can reach the top corner.
 const right=q(left+v.width-w-reserve/v.uiScale),middle=q(left+(v.width-w)/2);
 const clear=x=>!s.heroes.some(p=>p.x+32>x&&p.x-32<x+w&&p.y+44>y&&p.y-32<y+h);
 const watchingRelay=v.mobile&&s.active===2&&m.spark?.x>chamber;
 const x=watchingRelay?q(left+10/v.uiScale):clear(right)||!clear(middle)?right:middle;
 c.drawImage(g.canvas,x,y,w,h);
}

// No printer in the tavern. Same wooden cup all the way through the
// handoff, half turn, hesitation, sip and return to the counter.
export function gesture(t){
 const serve=ease((t-serveAt)/(servedAt-serveAt)),lift=ease((t-takeAt)/.85);
 const turn=ease((t-takeAt-1.05)/1.15);
 const sip=ease((t-toastAt)/.72),lower=ease((t-setDownAt+1)/1);
 return {x:q(-88+54*serve+(14*lift+12*sip)*(1-lower)),
  y:q(-38-12*(1-serve)-12*Math.sin(serve*Math.PI)-(8*lift-8*sip)*(1-lower)),
  ear:Math.round(3-6*turn),tilt:ease((t-toastAt-.54)/.46)-ease((t-setDownAt+1.15)/.44)};
}
export function woodenCup(c,cup,t,crew,person){
 if(t<serveAt)return;
 const {x,y,ear,tilt}=gesture(t);
 if(crew){
  // Pivot the existing palm from the elbow. Keep the cuff behind the
  // fingers and the thumb behind the bowl throughout the turn.
  const grasp=ease((t-takeAt+.4)/.4)*(1-ease((t-setDownAt)/.35));
  const hx=q(-26+(x+20-6*tilt)*grasp),hy=q(-48+(Math.min(-38,y)+42-4*tilt)*grasp);
  reachFor(c,crew,person,0,-18,hx,hy+18);
 }
 const image=woodenFrame(cup,ear);
 c.save();c.translate(x,y-8);
 c.rotate(Math.round(tilt*5)*Math.PI/20);
 c.drawImage(image,-16,-8,32,16);
 c.restore();
}
const frames=new Map();
function woodenFrame(cup,ear){
 if(frames.has(ear))return frames.get(ear);
 const canvas=document.createElement('canvas');canvas.width=16;canvas.height=8;
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 c.scale(.5,.5);c.translate(16,4);
 drawWorldSprite(c,cup,-8,-4,16,16);
 if(ear){
  // A slightly crooked ear, with the upper joint one pixel too high.
  c.scale(Math.sign(ear),1);
  const w=2*Math.abs(ear),end=4+w;
  c.fillStyle='#2a1619';c.fillRect(4,-2,w+4,4);c.fillRect(end,0,4,8);c.fillRect(4,6,w+2,4);
  c.fillStyle='#9e6032';c.fillRect(4,-2,w+2,2);c.fillRect(end,0,2,6);c.fillRect(4,6,w,2);
  c.fillStyle='#f9c670';c.fillRect(4,-2,w,2);c.fillRect(end,0,2,2);
 }
 frames.set(ear,canvas);
 return canvas;
}
