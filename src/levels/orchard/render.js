import {loadImage} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {crossContour,tearContour} from '../nursery/field-optics.js';
import {drawTerrain,terrainReady} from '../../render/terrain-render.js';
import {orchardLayers,landing,cheeks,knotY,liftTravel,ringDuration,deck,axle,ladder,orchardRows,scoop,streamX} from './campaign.js';
const [valley,aqueduct,masonry,garden,wheel,poses,parts]=['valley','aqueduct','masonry','garden','native-wheel','native-poses','native-parts'].map(n=>loadImage('assets/orchard/'+n+'.png'));
import {guestPose,workerReach} from '../echo/poses.js';
const motion=loadImage('assets/echo/motion.png');
const strides=loadImage('assets/echo/stride.png');
const climb=loadImage('assets/orchard/climb.png');
const exterior=loadImage('assets/nightshift/sky.png');
// The same rainy workshop is visible through untransformed margins.
export const exteriorReady=()=>!!exterior.naturalWidth;
export function outsideField(c,rows,camera,view){
 if(!exterior.naturalWidth)return;
 c.save();c.beginPath();
 for(const [y,l,r] of rows){
  if(y<camera.y-2||y>camera.y+view.height)continue;
  if(l>camera.x)c.rect(0,y,l,2);
  if(r<camera.x+view.width)c.rect(r,y,camera.x+view.width-r,2);
 }
 c.clip();
 const x=q(camera.x*.78),y=q(camera.y*.78-210);
 for(let u=x;u<camera.x+view.width;u+=1920)c.drawImage(exterior,u,y,1920,1280);
 c.restore();
}
const vault=loadImage('assets/orchard/vault.png');
const hoist=loadImage('assets/orchard/hoist.png');
const rails=loadImage('assets/platform56/ladder.png');
export const guestArtReady=()=>[motion,strides,climb,poses,parts].every(i=>i.complete&&i.naturalWidth);
const ready=()=>terrainReady()&&guestArtReady()&&[hoist,exterior,valley,aqueduct,masonry,garden,vault,wheel,rails].every(i=>i.complete&&i.naturalWidth);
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
export function strideCell(c,frame,x,y,face){
 c.save();c.translate(q(x),q(y));c.scale(face,1);
 crop(c,strides,frame%4*44,(frame>>2)*44,44,44,-44,-88);
 c.restore();
}
export function motionCell(c,frame,x,y,face=1){
 if(!motion.naturalWidth)return;
 c.save();c.translate(q(x),q(y));c.scale(face,1);
 const pivot=[43,43,43,43,43,43,40,43,43,42,41,43,43,43,42,41][frame];
 crop(c,motion,frame%4*44,(frame>>2)*44,44,44,-44,-pivot*2);
 c.restore();
}
export function transformed(c,h,x,y){
 if(!guestArtReady())return;
 const {action,frame:i}=guestPose(h);
 if(action==='idle'&&h.id!==1)return strideCell(c,h.id===0?30:28,x,y,h.face);
 if(action==='walk'&&h.id===0)return strideCell(c,16+i,x,y,h.face);
 if(action==='walk'&&h.id===2)return strideCell(c,i+8,x,y,h.face);
 if(['float','jump','block','land'].includes(action)&&motion.naturalWidth)
  return motionCell(c,i,x,y,h.face);
 c.save();c.translate(q(x),q(y));c.scale(h.climbing?1:h.face,1);
 if(h.climbing&&h.id!==2){
  const col=[0,1,3,2][i];
  crop(c,climb,col*44,h.id*44,44,44,-44,h.id===0?-70:-80);
 }else if(h.climbing){
  const {column,face,pivot,base}=workerReach(i);
  c.scale(face,1);
  crop(c,parts,column*31,0,31,41,-pivot*2,-base*2);
 }else{
  const leap=action==='tumble';
  const r=h.id*2+Number(leap||action==='strike');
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
export function field(c,t,rows=orchardRows){tearContour(c,t,rows)}
export function cable(c,x,y,u,v,red=false){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
 for(const [w,col] of [[10,'#391528'],[6,red?'#d52e23':'#bc773d'],[2,red?'#ff9282':'#ffe28f']]){
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
}
function water(c,s){
 const m=s.machine;
 if(!m.water&&(!m.dry||s.time-m.dry>.6))return;
 const tail=m.water?182:q(182+(s.time-m.dry)*1050);
 let bottom=m.water?Math.min(deck,181+(s.time-m.water)*1050):deck;
 for(let i=0;i<8;i++){
  const p=scoop(m,i);
  if(p.y>=tail&&p.y<bottom&&Math.abs(p.x-streamX(p.y))<52)bottom=p.y;
 }
 if(tail>=bottom)return;
 for(let y=tail;y<bottom;y+=2){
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
 if(m.bell==='shrine'&&s.time-m.hung>.25){
  const reach=Math.max(0,1-(s.time-m.struck)/.18)||0;
  const out=m.pendingRing||reach>0;
  const pinY=q(614-reach*24);
  crop(c,parts,26,165,out?24:11,6,out?1000:1026,pinY);
  crop(c,hoist,82,1,7,7,out?996:1020,pinY-2);
 }
 c.save();c.translate(q(x),q(y));
 if(m.wind)c.rotate(Math.sin(s.time*11)*.42*Math.min(1,m.wind));
 crop(c,parts,5,110,29,42,-28,-5);c.restore();
 if(m.wind)for(let i=0;i<4;i++){
  const f=((ringDuration-m.wind)*1.4+i*.25)%1;
  c.strokeStyle='rgba(255,232,152,'+(.85*(1-f))+')';c.lineWidth=4;
  c.beginPath();c.arc(1062,608,q(20+220*f),0,2*Math.PI);c.stroke();
 }
}
function sluice(c,s){
 const m=s.machine;
 // The left upright extends into the ceiling. Two short yokes seat
 // the service planks and the removable plug on the watercourse.
 crop(c,hoist,64,0,14,76,cheeks[0].x,0);
 const throwY=q((1-m.valve)*14);
 crop(c,parts,24,165,78,10,194,landing.y);
 // Hinged board, pivot and geared slide. With the operator off the
 // board the iron shutter rises from its guide, sealing the channel.
 c.save();c.translate(222,landing.y);c.rotate(-Math.atan2(throwY,124));
 crop(c,parts,26,165,62,9,0,0);
 c.restore();
 crop(c,hoist,82,1,7,7,220,154);
 crop(c,hoist,64,80,64,16,336,198);
 crop(c,hoist,64,46,14,30,cheeks[1].x,cheeks[1].top);
 for(let y=ladder.top;y<deck;y+=26)
  crop(c,rails,0,0,24,Math.min(13,(deck-y)/2),ladder.x-24,y);
 // Show water behind the progressively crumbling plug. The lip and
 // the mouth of the channel stay fixed while loose gravel drops.
 if(m.water){
  for(let row=0;row<23;row++){
   const y=156+2*row;
   const w=50+Math.floor(Math.min(11,Math.sqrt(row)*2.5));
   crop(c,masonry,68-Math.floor((s.time*16+row*.08)%12),76+row,w,1,346,y);
   const glint=q((s.time*118+row*37)%95);
   c.fillStyle=row<6?'#ddffe6':'#80e0db';
   c.fillRect(346+glint,y,2+2*(row%4),2);
  }
 }
 if(!m.cleared||s.time-m.cleared<.26){
  const i=Math.min(2,m.dig);
  crop(c,parts,[68,112,157][i],111,[43,44,44][i],39,344,130+(m.cleared?500*(s.time-m.cleared)**2:0));
 }
 const shutter=q((1-m.valve)*46);
 if(shutter)crop(c,hoist,80,19,48,shutter/2,348,198-shutter);
}
function gate(c,s){
 const m=s.machine,lift=q(liftTravel*m.gate);
 // Cut the lintels from the bolted oak rails at their authored pitch.
 function timber(x,y,h){
  c.save();c.translate(x,y);c.rotate(Math.PI/2);crop(c,parts,24,165,h/2,10,0,-10);c.restore();
 }
 timber(1428,106,252);timber(1598,106,232);
 crop(c,parts,23,165,186,10,1236,104);
 // The haul line leaves the sheaves tangentially. The gate-side
 // return disappears into the stone socket above the arch.
 cable(c,1284,216+lift,1284,152);cable(c,1304,132,1534,132);
 cable(c,1554,152,1554,338);
 crop(c,hoist,64,46,14,12,1540,326);
 for(const x of [1304,1534])crop(c,parts,246,109,31,41,x-30,100);
 crop(c,hoist,0,0,64,120,1220,198+lift);
 c.save();c.beginPath();c.moveTo(1450,deck);c.lineTo(1450,560);c.quadraticCurveTo(1554,440,1658,560);c.lineTo(1658,deck);c.clip();
 crop(c,wheel,384,78,126,178,1428,446-lift);c.restore();
 const y=knotY(m);
 if(!m.cut){
  cable(c,1458,y,1402,y,true);cable(c,1402,y,1402,deck,true);
  c.save();c.translate(1402,y);c.rotate(Math.PI/2);
  crop(c,parts,201,120,44,24,-44,-24);c.restore();
 }else if(s.time-m.sever<.45){
  const f=(s.time-m.sever)/.45;
  cable(c,1458,y,q(1402+56*f),q(y+42*f),true);
  cable(c,1402,deck,q(1402-28*f),q(m.severY+(deck-m.severY)*f*f),true);
 }
 crop(c,hoist,80,19,48,29,1370,736);
 if(!m.cut)cable(c,1402,756,1402,772,true);
}
export function drawOrchard(c,s,camera,view,text){
 if(!ready())return {ready:false};
 const m=s.machine;
 const layers=orchardLayers(camera);
 c.drawImage(valley,layers.far.x,layers.far.y,1672,940);
 c.drawImage(aqueduct,layers.middle.x,layers.middle.y,1672,940);
 outsideField(c,orchardRows,camera,view);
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
 sluice(c,s);
 c.restore();
 crop(c,wheel,399,161,51,6,474,790);

 water(c,s);bell(c,s);gate(c,s);
 for(let i=0;i<33;i++){
  c.fillStyle=i%2?'#ffbf58':'#e27328';
  c.fillRect(q((i*213+s.time*(13+i%37))%1672),q((i*67+s.time*(11+i%29))%790),6,4);
 }
 field(c,s.time);
 const h=s.heroes[s.active];
 if(h.form===0&&Number.isInteger(h.scoop)&&h.y+44<366&&h.x>814)
  text('JUMP',h.x,h.y-50,'#ffef9c',14);
 if(!m.pendingRing&&m.bell!=='tree'&&Math.abs(h.x-1062)<88&&h.y===750&&(!m.wind||m.bell==='held')&&!s.power)
  text(m.bell==='held'?'USE · HANG BELL':'USE · RING',1062,540,'#ffef9c',14);
 return {ready:true,layers,forms:s.heroes.map(h=>h.form),dig:m.dig,gate:m.gate,bell:m.bell,ride:s.heroes[0].scoop};
}
