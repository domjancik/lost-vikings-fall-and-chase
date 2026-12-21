import {memory} from '../../render/keepsakes.js';
import {loadImage} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {crossContour} from '../nursery/field-optics.js';
import {drawTerrain,terrainReady} from '../../render/terrain-render.js';
import {orchardLayers,deck,axle,ladder,orchardRows,scoop,streamX} from './campaign.js';
const [valley,aqueduct,masonry,garden,wheel,poses,parts]=['valley','aqueduct','masonry','garden','native-wheel','native-poses','native-parts'].map(n=>loadImage('assets/orchard/'+n+'.png'));
const climb=loadImage('assets/orchard/climb.png');
const vault=loadImage('assets/orchard/vault.png');
const rails=loadImage('assets/platform56/ladder.png');
const ready=()=>terrainReady()&&[climb,valley,aqueduct,masonry,garden,vault,wheel,poses,parts,rails].every(i=>i.complete&&i.naturalWidth);
function crop(c,im,x,y,w,h,u,v){
 c.drawImage(im,x,y,w,h,q(u),q(v),2*w,2*h);
}
// Each row keeps a constant baseline and the hips stay on the actor centre.
const rows=[
 [4,34,[22,63,103,144,185,225,266,307]],
 [42,74,[22,61,102,142,181,221,262,303]],
 [80,118,[17,58,98,139,180,220,261,302]],
 [122,160,[17,57,99,137,175,219,259,300]],
 [166,197,[19,59,100,140,181,222,262,303]],
 [202,237,[16,55,96,139,176,215,258,300]]
];
export function transformed(c,h,x,y){
 c.save();c.translate(q(x),q(y));c.scale(h.climbing?1:h.face,1);
 if(h.climbing&&h.id!==2){
  // Two handholds per cycle. Index by height so reversing retraces the
  // same poses, including after an inactive hero waits on the ladder.
  const phase=Math.floor((deck-y+6)/13)%4;
  const col=[0,1,3,2][phase];
  crop(c,climb,col*44,h.id*44,44,44,-44,h.id===0?-70:-80);
 }else if(h.climbing){
  const i=Math.floor((deck-y)/13+8)%8;
  const bottom=[36,36,37,35,37,36,36,36][i];
  crop(c,parts,i*31,0,31,41,-[18,18,16,15,15,14,13,13][i]*2,-(bottom+1)*2);
 }else{
  const leap=h.id===0&&!h.ground,act=leap||h.tool>0;
  const r=h.id*2+Number(act);
  const i=leap?Math.min(7,Math.floor((h.airTime||0)*9)):act?Math.min(7,Math.floor((.56-h.tool)*14.28)):
   Math.abs(h.vx)>4?Math.floor(h.walk*.75)%8:0;
  const [top,base,origins]=rows[r];
  const bounds=r===3?[0,40,79,120,164,206,246,285,324]:[0,40,81,121,162,202,243,284,324];
  const left=bounds[i],right=bounds[i+1];
  const sole=leap?[73,72,68,68,72,74,73,73][i]:r===2&&i===2?117:base;
  const dy=(top-sole-1)*2;
  if(r===3&&i>=3&&i<=5){
   // Extended blade shares columns with the next stance's boot, separated by empty rows.
   const lo=[120,161,203,246];
   crop(c,poses,left,top,right-left,144-top,(left-origins[i])*2,dy);
   crop(c,poses,lo[i-3],144,lo[i-2]-lo[i-3],17,(lo[i-3]-origins[i])*2,(144-sole-1)*2);
  }else crop(c,poses,left,top,right-left,base-top+1,(left-origins[i])*2,dy);
 }
 c.restore();
}
export function orchardPortrait(g,id){
 if(!ready())return false;
 g.save();g.scale(.5,.5);transformed(g,{id,face:1,ground:true},60,106);g.restore();return true;
}
export function orchardHero(c,s,h,normal){
 if(!ready())return normal(c);
 const x=q(h.x),y=q(h.y+44);
 crossContour(c,x,y-34,112,92,normal,g=>transformed(g,h,x,y),orchardRows,'#ffbe52');
}
let sample;
export function field(c,t){
 const m=c.getTransform(),{width,height}=c.canvas;
 if(!sample)sample=document.createElement('canvas');
 if(sample.width!==width||sample.height!==height){sample.width=width;sample.height=height}
 const g=sample.getContext('2d');
 g.drawImage(c.canvas,0,0);
 const left=-m.e/m.a,top=-m.f/m.d;
 for(const [y,l,r] of orchardRows){
  if(y<top||y>=top+height*2)continue;
  for(const x of [l,r]){
   if(x<left-28||x>left+width*2+28)continue;
   const k=Math.floor(y/8)*17+Math.floor(t*10),d=q(Math.sin(k)*5);
   const u=Math.round((x-left)/2),v=Math.round((y-top)/2);
   c.drawImage(sample,u-7+d,v,14,1,x-14,y,28,2);
   c.fillStyle='#ffc5648c';c.fillRect(x-6,y,12,2);
   c.fillStyle='#ffffca';c.fillRect(x-2,y,4,2);
   if(d===4){c.fillStyle='#a0fdfa';c.fillRect(x+8,y,8,2)}
  }
 }
}
export function cable(c,x,y,u,v,red=false){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
 for(const [w,col] of [[10,'#391528'],[6,red?'#d52e23':'#bc773d'],[2,red?'#ff9282':'#ffe28f']]){
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
}
function water(c,s){
 const m=s.machine;
 if(!m.water)return;
 let bottom=Math.min(deck,181+(s.time-m.water)*1050);
 for(let i=0;i<8;i++){
  const p=scoop(m,i);
  if(p.y<bottom&&Math.abs(p.x-streamX(p.y))<52)bottom=p.y;
 }
 for(let y=182;y<bottom;y+=2){
  const x=q(streamX(y)),wave=Math.round(2*Math.sin(y*.08-s.time*14));
  c.fillStyle='#15658e';c.fillRect(x-12,y,26,2);
  c.fillStyle='#57d1e9';c.fillRect(x-8+wave*2,y,16,2);
  c.fillStyle='#dcffff';c.fillRect(x-10,y,4,2);c.fillRect(x+wave*2,y,2,2);
 }
 for(let j=0;j<35;j++){
  const f=(s.time*2+j*.618)%1;
  c.fillStyle=j%2?'#eaffff':'#87cde4';
  c.fillRect(q(streamX(bottom)+Math.sin(j*32)*f*42),q(bottom-104*f*(1-f)),4,4);
 }
}
function bell(c,s){
 const m=s.machine,a=s.heroes[0];
 let x=898,y=62;
 if(m.bell==='held'){
  const f=Math.min(1,(s.time-m.taken)*6);x+=(a.x-32-x)*f;y+=(a.y-25-y)*f;
 }else if(m.bell==='shrine'){
  const f=Math.min(1,(s.time-m.hung)*4);x=m.from+(1062-m.from)*f;y=724-164*f;
 }
 c.save();c.translate(q(x),q(y));
 if(m.wind)c.rotate(Math.sin(s.time*11)*.42*Math.min(1,m.wind));
 crop(c,parts,5,110,29,42,-28,-5);c.restore();
 if(m.wind)for(let i=0;i<4;i++){
  const f=((8-m.wind)*1.4+i*.25)%1;
  c.strokeStyle='rgba(255,232,152,'+(.85*(1-f))+')';c.lineWidth=4;
  c.beginPath();c.arc(1062,608,q(20+220*f),0,2*Math.PI);c.stroke();
 }
}
function gate(c,s){
 const m=s.machine,lift=q(282*m.gate);
 // Cut the lintels from the bolted oak rails at their authored pitch.
 function timber(x,y,h){
  c.save();c.translate(x,y);c.rotate(Math.PI/2);crop(c,parts,24,165,h/2,10,0,-10);c.restore();
 }
 timber(1428,106,252);timber(1598,106,232);
 crop(c,parts,23,165,202,10,1236,104);
 cable(c,1284,304+lift,1284,158);cable(c,1284,158,1554,158);cable(c,1554,158,1554,488);
 for(const x of [1284,1554])crop(c,parts,246,109,31,41,x-30,100);
 crop(c,wheel,397,260,96,162,1188,198+lift);
 c.save();c.beginPath();c.moveTo(1450,deck);c.lineTo(1450,560);c.quadraticCurveTo(1554,440,1658,560);c.lineTo(1658,deck);c.clip();
 crop(c,wheel,384,78,126,178,1428,446-lift);c.restore();
 if(!m.cut){
  cable(c,1458,686-lift,1402,686-lift,true);cable(c,1402,686-lift,1402,deck,true);
  c.save();c.translate(1402,740-lift/2);c.rotate(Math.PI/2);
  crop(c,parts,201,120,44,24,-44,-24);c.restore();
 }else if(s.time-m.sever<.45){
  const f=(s.time-m.sever)/.45;
  cable(c,1458,686-lift,q(1402+56*f),q(740-54*f-lift),true);
  cable(c,1402,deck,q(1402-36*f),q(740+54*f),true);
 }
}
export function drawOrchard(c,s,camera,view,text){
 if(!ready())return {ready:false};
 const m=s.machine;
 const layers=orchardLayers(camera);
 c.drawImage(valley,layers.far.x,layers.far.y,1672,940);
 c.drawImage(aqueduct,layers.middle.x,layers.middle.y,1672,940);
 memory(c,s,layers.middle.x,layers.middle.y);
 // Last solid foundation row is 394, with a one-pixel buried foot.
 crop(c,masonry,0,0,836,395,0,deck-790);
 const margin=vault.naturalWidth/2;
 crop(c,vault,0,0,margin,deck/2,0,0);
 crop(c,vault,margin,0,margin,deck/2,1672-margin*2,0);
 // One continuous collision lip. Clip only the finish, so no end caps
 // appear in the walkway where the two materials meet.
 drawTerrain(c,{campaign:'story',round:0},0,deck,1672,146);
 c.drawImage(garden,0,deck+4,1672,142);
 c.save();c.beginPath();
 for(let i=deck/2;i<470;i++){
  const [y,left,right]=orchardRows[i];
  c.rect(0,y,left,2);c.rect(right,y,1672-right,2);
 }
 c.clip();
 drawTerrain(c,{campaign:'story',round:1},0,deck,1672,146);
 crop(c,vault,0,399,margin,71,0,deck+4);
 crop(c,vault,margin,399,margin,71,1672-margin*2,deck+4);
 c.restore();
 c.save();c.beginPath();c.rect(0,0,1672,deck);c.clip();
 // Oak trestle seated on the deck, braced behind the moving spokes.
 for(const sign of [-1,1]){
  c.save();c.translate(axle.x,axle.y);c.rotate(Math.PI/2+sign*.43);
  crop(c,parts,23,165,149,10,-8,-10);c.restore();
 }
 c.save();c.translate(axle.x,axle.y);
 c.rotate(Math.round((m.angle-Math.PI/2)*185)/185);
 crop(c,wheel,6,60,376,384,-376,-384);c.restore();
 for(let i=0;i<8;i++){
  const p=scoop(m,i);
  crop(c,parts,m.filled[i]?244:11,60,64,42,p.x-64,p.y-22);
 }
 for(let y=ladder.top;y<deck;y+=26)crop(c,rails,0,0,24,13,ladder.x-24,y);
 c.restore();
 crop(c,wheel,399,161,51,6,474,790);
 if(!m.water||s.time-m.water<.26){
  const i=Math.min(2,m.dig);
  crop(c,parts,[68,112,157][i],111,[43,44,44][i],39,332,125+(m.water?500*(s.time-m.water)**2:0));
 }
 water(c,s);bell(c,s);gate(c,s);
 for(let i=0;i<33;i++){
  c.fillStyle=i%2?'#ffbf58':'#e27328';
  c.fillRect(q((i*213+s.time*(13+i%37))%1672),q((i*67+s.time*(11+i%29))%790),6,4);
 }
 field(c,s.time);
 const h=s.heroes[s.active];
 if(h.form===0&&Number.isInteger(h.scoop)&&h.y+44<366&&h.x>814)
  text('JUMP',h.x,h.y-50,'#ffef9c',14);
 if(m.bell!=='tree'&&Math.abs(h.x-1062)<88&&h.y===750&&(!m.wind||m.bell==='held')&&!s.power)
  text(m.bell==='held'?'USE · HANG BELL':'USE · RING',1062,540,'#ffef9c',14);
 return {ready:true,layers,forms:s.heroes.map(h=>h.form),dig:m.dig,gate:m.gate,bell:m.bell,ride:s.heroes[0].scoop};
}
