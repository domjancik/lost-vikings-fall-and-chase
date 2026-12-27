import {createAtlas} from './sprite-atlas.js';
import {drawWorldSprite,withoutLights} from './sprite-light.js';
import {drawConnection} from './connection-render.js';
import {snapPixel as q} from './pixel-grid.js';
import {drawSewerGlobe} from '../levels/sewer/globe-art.js';
import {passages} from './level-transition.js';

const works=createAtlas('assets/headland/works.png',4,4);
const rim=createAtlas('assets/clockwork69/parts.png',4,2);
const {image}=works;
const bottoms=[80,80,80,80,80,80,79,79,70,66,65,66,69,69,72,71];
export const worksReady=()=>image.complete&&image.naturalWidth===320;
function object(c,id,x,floor){
 works.draw(c,id,q(x-80),q(floor-2*bottoms[id]),160,160);
}
export function passageFrame(c,id,x,floor){
 if(!worksReady())return;
 c.save();c.translate(x,floor);
 if(id!==2){c.fillStyle='#0d1015';c.fillRect(-22,-50,44,48);}
 object(c,id,0,0);c.restore();
}
// Native overlay, in screen pixels. Keep the fixed stops, drum and jambs
// on the world layer. The moving crosspiece rides the two existing guides.
export function passageDeck(c,id,x,floor,rise,foreground=false){
 if(!worksReady())return;
 if(foreground){
  // Riders pass behind the winding drum. Its top and bearings stay fixed.
  c.drawImage(image,id*80,0,80,32,x-40,floor-80,80,32);
  return;
 }
 if(!rise)return;
 const chain=id===3;
 const left=chain?12:15,top=chain?73:76,w=chain?56:50,h=chain?6:4;
 c.drawImage(image,id*80+left,top,w,h,x-40+left,floor-rise,w,h);
}
// The ceramic jacket is visible throughout. The water rises inside the glass.
function jacket(c,x,y,charge,t){
 object(c,4,x,y);
 const h=Math.round(80*charge);
 if(h){
  c.save();c.beginPath();c.rect(x-60,y-36-2*h,120,2*h+36);c.clip();
  object(c,5,x,y);c.restore();
  for(let i=0;i<4;i++){
   const rise=Math.floor((t*19+i*6)%21);
   if(rise>h*.26)continue;
   c.fillStyle=i%2?'#d9fffd':'#58cad1';
   c.fillRect(q(x-10+i*6),y-50-rise*2,2,4);
  }
 }
}
// Use the same six-foot rig, including its planted-foot stride. The sewer
// animation has a local floor at 760.
function runner(c,s,x,floor,distance){
 c.save();c.translate(q(x),q(floor)-760);
 const globe={x:0,y:716,legs:1,phase:distance===0?'settle':'run',distance,phaseTime:s.time};
 drawSewerGlobe(c,{machine:{globe},time:s.time});c.restore();
}
const startY={momentum:720,clockwork:800,freight:940,warden:940,orbit:1000,lode:1260};
export function headland(c,s){
 const name=s.level.mechanic,g=s.machine,method=passages[name];
 if(!worksReady()||!method&&name!=='lode')return;
 const e=s.level.exit,y=startY[name];
 if(y){
  const from=Object.values(passages).find(p=>p.to===name);
  passageFrame(c,from.art,from.entryX??100,y);
 }
 if(name==='water'){
  drawConnection(c,[[2136,424],[2136,304],[2400,304]],'pipe');
  jacket(c,2136,540,g.drainPose,s.time);
 }else if(name==='momentum'){
  // The guide continues past the end of the map to the sorting loft.
  drawConnection(c,[[2880,508],[2880,202],[3400,202]],'rail');
  const x=q(3100+(g.rimTravel||0));
  drawConnection(c,[[x,202],[x,266]],'cable');
  rim.draw(c,1,x-96,248,192,192);
 }else if(name==='freight'){
  if(g.glintTravel>0&&g.glintTravel<396){
   c.save();c.beginPath();c.rect(2708,280,420,80);c.clip();
   runner(c,s,2700+g.glintTravel,360,g.glintTravel);c.restore();
  }
 }else if(name==='warden'){
  // A small visitor can duck beneath the intake. The crew need the lift.
  const d=Math.max(0,s.time-.5)*194;
  object(c,6,540,940);
  if(d<640){
   c.save();c.beginPath();c.rect(180,850,324,90);c.clip();
   runner(c,s,232+d,940,d);c.restore();
  }
 }else if(name==='lode'){
  // Two rigid service runs disappear behind the fixed generator housing.
  for(const [x,id] of [[552,5],[688,6]]){
   const pipeY=id===5?1056:1096;
   drawConnection(c,[[x,1134],[x,pipeY],[822,pipeY]],'pipe');
   drawConnection(c,[[x,1228],[x,1260]],'pipe');
   if(id===5)jacket(c,x,1260,1,s.time);else object(c,id,x,1260);
   if(id===6&&g.bankPose>0){
    c.save();c.globalAlpha=g.bankPose;
    for(let k=0;k<4;k++){
     c.fillStyle=k%2?'#ef9e4d':'#ffc57d';
     c.fillRect(x-6,q(1096+(s.time*52+k*10)%40),12,4);
    }
    c.restore();
   }
  }
 }
 if(!method)return;
 const {x,y:floor}=e;
 passageFrame(c,method.art,x,floor);
 // The stop bar is bolted to the inner jambs and winds up into the lintel.
 const open=g.passageOpen||0;
 if(open<1){
  c.save();c.beginPath();c.rect(x-42,floor-78,84,74);c.clip();
  const bar=q(floor-28-74*open);
  drawConnection(c,[[x-44,bar],[x+44,bar]],'rail');c.restore();
 }
}
// Loose, recognisable rejects remain on the sorting plane. Their muted color
// and small scale distinguish them from the two full-size dangerous chunks.
export function sortedScrap(c,s){
 if(!worksReady())return;
 withoutLights(()=>{
  c.save();c.filter='brightness(.54) saturate(.68)';
  for(const [i,x,y] of [[0,1120,674],[1,2540,444]]){
   const end=i?s.machine.hookDocked:s.machine.sequence===3;
   if(end)continue;
   for(let j=0;j<4;j++){
    const a=s.time*(.34+j*.025)+j*1.57+i;
    const id=(i?[9,11,12,11]:[8,10,15,10])[j];
    c.save();c.translate(q(x+Math.cos(a)*162),q(y+Math.sin(a)*114));
    c.rotate(Math.round((a*2+j)*24)/24);
    drawWorldSprite(c,image,id%4*80,(id>>2)*80,80,80,-80,-80,160,160);
    c.restore();
   }
  }
  c.restore();
 });
}
