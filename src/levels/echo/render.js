import {drawPanorama,coverAxis} from '../../render/vertical-parallax.js';
import {width,height,high,lockBasin,ferryDeck,banks,rings,borders,hookTarget,landings} from './kingdom.js';
import {loadImage} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawTerrain,terrainReady} from '../../render/terrain-render.js';
import {deck,orchardRows,orchardLayers} from '../orchard/campaign.js';
import {transformed,field,cable,outsideField,exteriorReady} from '../orchard/render.js';
import {crossContour} from '../nursery/field-optics.js';
import {angle,beds,hub,handle,base,span,terraces,contour,brakeY} from './gardens.js';
import {drawConnection,connectionsReady} from '../../render/connection-render.js';
import {echoSurfaces} from './campaign.js';

const [far,mid,kit,travel,vault,gate]=['echo/distance','echo/arcades','echo/kit','echo/travel','orchard/vault','orchard/native-wheel'].map(x=>loadImage('assets/'+x+'.png'));
const garden=loadImage('assets/orchard/garden.png');
const skyline=loadImage('assets/orchard/valley.png');
const actions=loadImage('assets/echo/actions.png');
const dash=loadImage('assets/echo/dash.png');
const prince=loadImage('assets/echo/prince.png');
const ready=()=>exteriorReady()&&dash.naturalWidth&&prince.naturalWidth&&garden.naturalWidth&&skyline.naturalWidth&&actions.naturalWidth&&terrainReady()&&[far,mid,kit,travel,vault,gate].every(i=>i.naturalWidth);
function prop(c,n,x,y){
 const bottom=[41,45,44,42,45,46,45,41,44,41,42,44,43,43,43,43][n];
 c.drawImage(kit,n%4*48,(n>>2)*48,48,48,q(x)-48,q(y)-2*(bottom+1),96,96);
}
export function traveller(c,h,row,x,y,action=false){
 if(row===1&&prince.naturalWidth){
  const grip=h.hanging,step=Math.floor((h.walk||0)*.65)%4;
  const u=grip?.pull||0;
  const frame=grip?(u<.18?10:u<.35?16:u<.54?17:u<.72?18:19):!h.ground?(h.vy<-80?9:8):
   h.land>.045?3:Math.abs(h.vx)>4?(h.careful?12+step:4+step):0;
  c.save();
  if(grip){
   // Register each key at the hands. Once the knee bears weight, the
   // palms slide onto the horizontal top, never through the lip.
   const [px,py]=({10:[24,2],16:[23,3],17:[24,10],18:[32,15],19:[27,37]})[frame];
   const slide=26*Math.max(0,(u-.54)/.46);
   c.translate(q(grip.x+grip.face*slide),q(grip.y));c.scale(grip.face,1);
   c.translate(-px*2,88-py*2);
   const shade=c.createRadialGradient(44,-44,8,44,-44,58);
   shade.addColorStop(0,'#120f28b8');shade.addColorStop(1,'#120f2800');
   c.fillStyle=shade;c.fillRect(-14,-104,116,116);
  }else{
   c.translate(q(x),q(y));c.scale(h.face,1);c.translate(-44,0);
  }
  c.drawImage(prince,frame%4*44,(frame>>2)*44,44,44,0,-88,88,88);
  c.restore();return;
 }
 if(row===3&&dash.naturalWidth&&(h.airSpin||h.roll||h.crouch)){
  const ball=h.airSpin||h.roll;
  const pose=ball?2:h.crouch?(Math.floor(h.animTime*3)%2):3;
  c.save();c.translate(q(x),q(y)-(ball?30:32));c.scale(h.face,1);
  if(ball)c.rotate(Math.round((h.spin||0)*h.face*12)/12);
  c.drawImage(dash,pose*32,0,32,32,-32,-32,64,64);c.restore();return;
 }
 if(row<3&&action&&actions.naturalWidth){
  const phase=row===1?(h.support==='ring'?2:h.ground?5:h.vy<-480?0:h.vy<-300?1:h.vy<-40?2:h.vy<200?3:4)
   :row===0?(h.hauling?[3,4,5,4][Math.floor(h.animTime*9)%4]:Math.min(5,Math.floor((h.hook?.t??h.cast??0)*6)))
   :h.tool?Math.min(5,2+Math.floor((.32-h.tool)*12)):h.catch?Math.min(2,Math.floor((1.25-h.catch)*8)):[2,3,4,3][Math.floor(h.animTime*6)%4];
  const pivot=[[22,22,22,21,22,22],[21,19,20,21,21,21],[22,22,21,21,22,22]][row][phase];
  c.save();c.translate(q(x),q(y));c.scale(h.face,1);
  c.drawImage(actions,phase*44,row*44,44,44,-pivot*2,row===1&&phase===3?-98:-86,88,88);c.restore();return;
 }
 const frame=action?5:Math.abs(h.vx)>4?1+Math.floor(h.walk*.6)%4:0;
 const x0=[[24,25,24,22,22,20],[23,24,23,21,19,20],[23,24,23,21,20,19],[22,22,21,20,18,19]][row][frame];
 const base=row===3?[38,38,39,37,38,38][frame]:row===1&&frame===5?42:41;
 c.save();c.translate(q(x),q(y));c.scale(row===3&&action?1:h.face,1);
 if(row===3&&action){c.translate(0,-26);c.rotate(Math.round(h.spin*12)/12);c.translate(0,26)}
 c.drawImage(travel,frame*44,row*44,44,44,-x0*2,-base*2,88,88);c.restore();
}
export function variant(c,s,h,x,y){
 const m=s.machine,i=s.level.echo;
 if(h.id===0)traveller(c,{...h,cast:m.hook},i,x,y,h.tool||i===0&&(h.hook||h.hauling)||i===1&&(!h.ground||h.land>0)||i===2&&(h.charge||m.charged)&&Math.abs(h.vx)<4);
 else if(h.id===1&&i===0){
  traveller(c,h,3,x,y,h.roll);
 }else if(h.id===1&&i===1){
  transformed(c,{...h,id:0},x,y);
 }else{
  transformed(c,h,x,y);
  if(h.float)prop(c,6,x+h.face*18,y-24);
 }
}
export function echoHero(c,s,h,normal){
 if(!ready())return normal(c);
 const x=q(h.x),y=q(h.y+44);
 crossContour(c,x,y-34,112,100,normal,g=>variant(g,s,h,x,y),s.level.echo===0?borders:s.level.echo===1?contour:orchardRows,'#ffbe52');
}
export function echoPortrait(c,s,id){
 if(!ready())return false;
 c.save();c.scale(.5,.5);variant(c,s,{id,face:1,ground:true},60,106);c.restore();return true;
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function shaft(c,x,top,y){
 cable(c,x,top,x,y);
 for(let v=top;v<y;v+=8){
  c.fillStyle='#f5bd6b';c.fillRect(q(x)-2,q(v),4,4);
 }
}

function support(c,x,y,end){
 drawTerrain(c,{campaign:'story',round:6},x-22,y,44,end-y);
}
const lock=loadImage('assets/echo/lock.png');
// Each course keeps its authored pitch, including partial end stones.
function masonry(c,x,y,w,h,cap=false){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 c.fillStyle='#143241';c.fillRect(x,y,w,h);
 for(let j=0;j<h;j+=96)for(let i=0;i<w;i+=96){
  const cell=((i+j)/96+Math.floor(j/192))%3;
  c.drawImage(lock,cell*48,0,48,48,x+i,y+j,96,96);
 }
 if(cap)for(let i=0;i<w;i+=96)c.drawImage(lock,i/96%3*48,48,48,24,x+i,y,96,48);
 c.restore();
}
function lockFerry(c,s){
 const m=s.machine,{x,y}=ferryDeck(s),axle=x+80;
 // A submerged return line winds onto the near bank when a rider falls.
 // Spring reel mounted on the sliding landing shoe. Top tangent feeds
 // the ferry eye, with a stationary case and a separate rotating drum.
 const spool=lockBasin.left-46;
 cable(c,spool,y+36,x+12,y+36);
 c.drawImage(lock,128,72,48,48,spool-48,y+20,96,96);
 c.save();c.translate(spool,y+68);c.rotate((x-lockBasin.left)/32);
 c.drawImage(bower,0,42,36,36,-36,-36,72,72);c.restore();
 shaft(c,axle,y+22,y+64);
 // The roller drives the submerged paddle. Its bearing and belt stay level.
 c.save();c.translate(axle,y+64);
 c.rotate(Math.round((m.ferry-760)/3)*Math.PI/48);
 c.drawImage(lock,0,72,48,48,-48,-48,96,96);
 c.restore();
 c.drawImage(lock,48,72,80,24,x,y,160,48);
 const on=m.engaged;
 // The clutch slides down onto the paddle axle as the tread engages.
 const hubY=y+30+q(34*m.clutch);
 c.drawImage(lock,145,89,14,14,axle-14,hubY-14,28,28);
 if(on){
  glow(c,axle,hubY,62,'#ffb017b0');
  glow(c,axle,y+8,104,'#ffad353e');
 }
 c.fillStyle='#171924';c.fillRect(x,y,160,10);
 for(let i=0;i<10;i++){
  const u=x+((i*16-q(m.ferry-760)+896)%160);
  const w=Math.min(12,x+160-u);
  c.fillStyle=on?'#ffe889':'#99b7b9';
  c.fillRect(u,y,w,4);c.fillRect(x,y,12-w,4);
  c.fillStyle=on?'#cb6526':'#405760';
  c.fillRect(u,y+4,w,4);c.fillRect(x,y+4,12-w,4);
 }
}
function tide(c,s,camera,view){
 if(!lock.naturalWidth||!bower.naturalWidth)return {ready:false};
 const m=s.machine,t=s.time,[link]=s.heroes,Y=q(m.surface);
 const mat={campaign:'story',round:5};
 const scroll=(x,w,v,span)=>q(x*(1-Math.max(0,span-v)/Math.max(1,w-v)));
 const fx=scroll(camera.x,width,view.width,1672),fy=scroll(camera.y,height,view.height,940);
 c.fillStyle='#0c2334';c.fillRect(0,0,width,height);
 // A distant skyline dissolves into mist above the domes. Crop off the fish
 // and sea surface baked into the old underwater panorama.
 drawPanorama(c,camera,view,fx,1672,()=>{
  c.drawImage(skyline,0,0,836,222,0,fy,1672,444);
  c.drawImage(far,0,152,836,318,0,fy+304,1672,636);
  const haze=c.createLinearGradient(0,fy+128,0,fy+440);
  haze.addColorStop(0,'#beebff00');haze.addColorStop(.56,'#b6ecff');haze.addColorStop(1,'#4bd4ff00');
  c.fillStyle=haze;c.fillRect(0,fy+128,1672,312);
 });
 const mist=c.createLinearGradient(0,220,0,1310);
 mist.addColorStop(0,'#0f344200');mist.addColorStop(.5,'#04233669');mist.addColorStop(1,'#04182ce0');
 c.fillStyle=mist;c.fillRect(0,0,width,height);
 const mx=q(camera.x*.26),my=q(camera.y*.12);
 for(const x of [-600,1072]){
  c.drawImage(mid,0,0,836,146,x+mx,880+my,1672,292);
  c.drawImage(mid,0,0,836,146,x+mx,1172+my,1672,292);
 }
 outsideField(c,borders,camera,view);
 for(const x of [0,1956]){
  c.save();
  if(x){c.beginPath();c.rect(x,0,224,high);c.clip()}
  c.drawImage(vault,x?112:0,0,112,470,x,x?-120:540,224,940);
  c.restore();
 }
 // Both walls stay fixed on the same foundation. The landing shoes travel
 // in the recess on their dry faces, independently of the stone courses.
 masonry(c,680,lockBasin.bottom,1050,height-lockBasin.bottom,true);
 for(const p of banks){
  // The east jamb occupies the first 110 units of the lower bank.
  const shelf=p.y===high||p.x===358;
  if(p.x===lockBasin.right&&!shelf){
   masonry(c,p.x+110,p.y,p.w-110,height-p.y,true);
   continue;
  }
  if(shelf)drawTerrain(c,mat,p.x,p.y,p.w,54);
  masonry(c,p.x,p.y,p.w,shelf?48:height-p.y,true);
 }
 for(const p of landings(m)){
  masonry(c,p.x,high+48,p.w,height-high-48);
  c.fillStyle='#021b2d66';c.fillRect(p.x+8,high+48,p.w-16,height-high-48);
  for(const dx of [8,p.w-8])shaft(c,p.x+dx,high+42,height);
  if(p.y>high)masonry(c,p.x,p.y===m.surface?Y:p.y,p.w,48,true);
 }
 // The lower gallery hangs from the same cantilever as the first eye.
 masonry(c,344,548,240,48);
 c.fillStyle='#00192c73';c.fillRect(344,548,240,48);
 for(const x of [374,506])shaft(c,x,594,780);
 const target=s.active===0?hookTarget(link):null,travel=q(m.hook*106);
 const sluice=1008-travel,eye=234+travel;
 masonry(c,584,104,96,high-104);
 c.drawImage(lock,128,72,48,48,592,102,96,96);
 shaft(c,610,150,eye-46);shaft(c,670,150,sluice-74);
 // Kit wheel face is centred at (74,76). Spin the spokes inside its case.
 c.save();c.translate(640,150);
 const sheave=()=>c.drawImage(kit,54,57,35,38,-40,-38,70,76);
 sheave();
 c.beginPath();c.arc(0,0,22,0,Math.PI*2);c.clip();
 c.rotate(-Math.round(travel/3)*Math.PI/30);sheave();c.restore();
 for(const [i,r] of rings.entries()){
  const y=i?eye:r.y-96;
  if(!i)shaft(c,r.x,594,y-46);
  prop(c,1,r.x,y+28);
  if(target===r||link.hook?.target===r){
   glow(c,r.x,y,84,'#ffb42699');
   c.strokeStyle='#fff8ba';c.lineWidth=4;
   c.beginPath();c.arc(r.x,y,32+q(4*Math.sin(6*t)),0,Math.PI*2);c.stroke();
  }
 }
 if(link.hook||link.hauling){
  const r=link.hook?.target||rings[1];cable(c,q(link.x),q(link.y+6),r.x,r===rings[1]?eye:r.y-96);
 }
 function stream(x,y,flow,end){
  if(!flow||y>=end)return;
  c.save();c.beginPath();c.rect(x-64,y,128,end-y+6);c.clip();
  c.fillStyle='#36c5df94';c.fillRect(x-q(34*flow),y,q(68*flow),end-y);
  for(let j=0;j<42;j++){
   const f=(t*1.38+j*.246)%1;
   c.fillStyle=j%3?'#86f5ffd0':'#ffffffae';
   c.fillRect(q(x+Math.sin(j*13)*32*flow),q(y+(end-y)*f*f),4,18);
   c.fillRect(q(x+Math.cos(j)*54*flow),end-q(Math.sin(f*3)*12),6,6);
  }
  c.restore();
 }
 c.fillStyle='#102e40';c.fillRect(602,822,84,186);
 for(const x of [602,686])shaft(c,x,820,1008);
 cable(c,602,820,686,820);
 for(let y=844;y<1008;y+=20)cable(c,602,y,686,y);
 masonry(c,608,946,72,62);

 // Follow the lip and bend each ribbon into the fall. Stop at the tide.
 if(m.hook&&Y>sluice){
  const depth=q(54*m.hook);
  c.save();c.beginPath();c.rect(608,900,210,Y-894);c.clip();
  for(let j=0;j<depth;j+=4){
   const lip=1004-j,reach=48+j*.76;
   for(let u=0;u<184;u+=4){
    const d=Math.max(0,u-56);
    const x=q(610+Math.min(u,56)+reach*(1-Math.exp(-d/reach)));
    const y=q(lip+d*d*.016+Math.sin(u*.1-t*7+j)*2);
    if(y>=Y)break;
    const fleck=Math.sin(u*.1-t*9+j*4);
    c.fillStyle=j>=depth-4||fleck>.93?'#bdffffdd':fleck>.1?'#40ceeacd':'#168fbecf';
    c.fillRect(x,y,6,6+q(d*.13));
   }
  }
  for(let j=0;j<32;j++){
   const f=(j*.373+t*2.4)%1;
   c.fillStyle=j%2?'#c4ffff':'#7de7ff';
   c.fillRect(q(712+Math.cos(j)*f*52),Y-q(52*f*(1-f)),6,6);
  }
  c.restore();
 }
 prop(c,2,644,sluice);
 // The upper aqueduct drains through the clay at the lip of the east bank.
 masonry(c,1840,high+54,340,256);
 masonry(c,1840,652,340,48,true);

 c.fillStyle='#082337';c.fillRect(1834,700,346,80);
 c.fillStyle='#157798';c.fillRect(1840,710,340,70);
 for(let j=0;j<18;j++){c.fillStyle='#78f2ff92';c.fillRect(1840+q((j*103+320-t*68%320)%320),716+j*32%58,14,4)}
 c.fillStyle='#98ffff';c.fillRect(1840,710,340,4);
 c.save();c.beginPath();c.rect(1724,682,128,98);c.clip();
 prop(c,3,1796,780+q(96*m.drain));c.restore();
 if(m.drain){
  c.fillStyle='#1796b5d9';c.fillRect(1688,710,152,q(70*m.drain));
  for(let j=0;j<20;j++){c.fillStyle='#87f7ffbb';c.fillRect(1690+q((j*17+144-t*140%144)%144),710+q(j*13%66*m.drain),14,2)}
 }
 stream(1698,710,m.drain,Y);
 const sea=c.createLinearGradient(0,Y,0,Y+460);
 sea.addColorStop(0,'#039cb488');sea.addColorStop(.44,'#07507995');sea.addColorStop(1,'#03142ccc');
 c.fillStyle=sea;c.fillRect(lockBasin.left,Y,lockBasin.right-lockBasin.left,lockBasin.bottom-Y);
 for(let i=0;i<125;i++){
  const u=(t*.14+i*.183)%1,x=q(688+i*79%1016+Math.sin(i+t)*6);
  c.fillStyle=i%3?'#75deff80':'#dafbffab';c.fillRect(x,Y+q(Math.min(370,lockBasin.bottom-Y-4)*(1-u)),4,4);
 }
 lockFerry(c,s);
 if(m.gate)glow(c,2070,330,160,'#ffb332ad');
 for(const item of s.items)prop(c,13,item.x,item.y+44);
 field(c,t,borders);
 return {ready:true,echo:0,gate:m.gate,forms:s.heroes.map(h=>h.form)};
}
const bower=loadImage('assets/echo/bower.png');
function gardens(c,s,camera,view){
 if(!bower.naturalWidth)return {ready:false};
 const m=s.machine,t=s.time,mat={campaign:'story',round:0};
 const part=(x,y,w,h,u,v)=>c.drawImage(bower,x,y,w,h,q(u),q(v),w*2,h*2);
 const drift=(p,w,v,size)=>q(p*(1-Math.max(0,size-v)/Math.max(1,w-v)));
 const x=drift(camera.x,span,view.width,1672),y=drift(camera.y,1480,view.height,940);
 c.fillStyle='#79447a';c.fillRect(0,0,span,1480);
 drawPanorama(c,camera,view,x,1672,()=>c.drawImage(far,0,470,836,470,0,coverAxis(y,camera.y,view.height,940),1672,940));
 // The lower arcade sinks out of sight during the ascent. Its feet remain
 // buried under the floor at both limits of the vertical camera.
 const mx=q(camera.x*.32),my=q(camera.y*.17);
 for(let j=-1;j<=1;j++)c.drawImage(mid,0,149,836,159,mx+1672*j,850+my,1672,318);
 c.fillStyle='#32163d50';c.fillRect(0,0,span,1480);
 outsideField(c,contour,camera,view);
 function pier(u,top,end){
  // Continue the fluting of the capital all the way to the foot.
  part(62,42,48,54,u-48,top);
  for(let v=top+106;v<end;v+=14)part(73,87,26,Math.min(7,(end-v)/2),u-26,v);
  if(end-top>150){
   c.save();c.translate(u,end);c.scale(1,-1);
   part(68,70,36,26,-36,0);c.restore();
  }
 }
 function truss(u,v,x,y){
  const len=Math.round(Math.hypot(x-u,y-v)/2);
  c.save();c.translate(q(u),q(v));c.rotate(Math.atan2(y-v,x-u));
  for(let i=0;i<len;i+=64)part(110,42,Math.min(len-i,64),16,i*2,-16);
  c.restore();
 }
 function pin(u,v){
  for(const [r,col] of [[10,'#32192b'],[8,'#723121'],[6,'#b75521'],[4,'#ed8837']]){
   c.fillStyle=col;
   c.fillRect(q(u)-r,q(v)-r+4,2*r,2*r-8);
   c.fillRect(q(u)-r+2,q(v)-r+2,2*r-4,2*r-4);
   c.fillRect(q(u)-r+4,q(v)-r,2*r-8,2*r);
  }
  c.fillStyle='#fff9a4';c.fillRect(q(u)-4,q(v)-6,6,4);
 }
 function sheave(u,v,r){
  c.save();c.translate(q(u),q(v));c.rotate(r);
  part(0,42,36,36,-36,-36);c.restore();
  pin(u,v);
 }
 // Floor, load-bearing stair piers and their landing edges.
 for(const edge of [0,span-120])pier(edge+60,242,base);
 drawTerrain(c,mat,0,base,span,324);
 for(let u=0;u<span;u+=1672){
  c.drawImage(mid,0,149,836,159,u,base+40,1672,318);
  c.drawImage(garden,0,0,836,71,u,base,1672,142);
 }
 const moving=beds(m),spin=angle(m)-angle({basket:0});
 // Twin trestles put the main bearing behind both rotating arms.
 for(const d of [-1,1]){
  truss(hub.x,hub.y,hub.x+d*176,base);
  pin(hub.x+d*176,base);
 }
 c.save();c.translate(hub.x,hub.y);c.rotate(spin);
 c.drawImage(gate,0,60,384,384,-384,-384,768,768);c.restore();
 for(const p of moving.slice(0,2))truss(hub.x,hub.y,p.x+92,p.y-128);
 for(const [i,p] of terraces.entries()){
  const end=Math.min(base,...terraces.filter(k=>k.x===p.x&&k.y>p.y).map(k=>k.y));
  pier(p.x+56,p.y,end);
  part((i%3)*56,24,56,18,p.x,p.y);
 }
 // The outer end stays on the stationary bearing plate. The inner end
 // winds with the axle, storing the work for the unloaded return.
 c.save();c.translate(hub.x,hub.y);
 for(const [r,col] of [[86,'#291426'],[82,'#824433'],[78,'#311d29']]){
  c.fillStyle=col;
  for(let v=-r;v<r;v+=2){
   const w=q(Math.sqrt(r*r-(v+1)**2));
   c.fillRect(-w,v,2*w,2);
  }
 }
 const turn=4*Math.PI-spin;
 for(const [width,color] of [[10,'#130f20'],[6,'#bb6840'],[2,'#ffda84']]){
  c.beginPath();
  for(let i=0;i<=128;i++){
   const f=i/128,r=70-42*f;
   c.lineTo(q(-r*Math.cos(f*turn)),q(r*Math.sin(f*turn)));
  }
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 pin(-70,0);c.restore();
 // A fixed brake guide straddles the sliding shoe.
 const grip=q(brakeY(m));
 truss(handle,hub.y,handle,grip-38);
 glow(c,handle,grip-16,58,m.latch?'#80ffb38c':'#ffb3397a');
 part(36,42,26,26,handle-26,grip-50);
 pin(handle,grip-44);
 sheave(hub.x,hub.y,spin);
 // The receiver pays out exactly as much rope as the portcullis takes
 // up. Both tangent points stay on the same side of their fixed axle.
 const doorY=q(base-532*m.gate),beam=184,r=32,left=1932+r,right=2240-r;
 for(const u of [2118,2356]){
  truss(u,beam,u,base);
  pin(u,base);
 }
 truss(left,beam,2356,beam);
 truss(left,beam,2118,beam+152);
 for(const u of [2118,2356])pin(u,beam);
 shaft(c,1932,beam,q(moving[2].y)-104);
 shaft(c,2240,beam,doorY-316);
 cable(c,left,beam-r,right,beam-r);
 for(const [u,start] of [[left,Math.PI],[right,Math.PI*1.5]]){
  const point=j=>[q(u+r*Math.cos(start+j*Math.PI/16)),q(beam+r*Math.sin(start+j*Math.PI/16))];
  for(let j=1;j<=8;j++)cable(c,...point(j-1),...point(j));
  sheave(u,beam,-m.gate*532/r);
 }
 c.drawImage(gate,384,78,126,178,2114,doorY-348,252,356);
 pin(2240,doorY-330);
 for(const u of [2118,2356])for(const v of [doorY-236,doorY-44])pin(u,v);
 for(const [i,p] of moving.entries()){
  const cx=q(p.x+92),cy=q(p.y),eye=cy-(i===2?104:128);
  for(const d of [-82,82])cable(c,cx,eye,cx+d,cy+14);
  if(i===2)pin(cx,eye);
  else sheave(cx,eye,spin);
  part(0,0,92,24,cx-92,cy-8);
  for(const d of [-82,82])pin(cx+d,cy+14);
 }
 for(let j=0;j<66;j++){
  const f=(t*.46+j*.163)%1;
  const u=q(1332+512*f),v=q(438+j*47%204+Math.sin(f*7+j)*16-68*f);
  c.fillStyle=j%3?'#ff88ac':'#fff0a3';c.fillRect(u,v,10,4);c.fillRect(u+4,v-2,6,4);
 }
 for(const item of s.items)prop(c,14,item.x,item.y+44);
 field(c,t,contour);
 return {ready:true,echo:1,gate:m.gate,forms:s.heroes.map(h=>h.form)};
}
let coldKit;
function cold(c,n,x,y,heat){
 if(!coldKit){
  coldKit=document.createElement('canvas');coldKit.width=kit.width;coldKit.height=kit.height;
  const g=coldKit.getContext('2d');g.filter='grayscale(1) brightness(.62)';g.drawImage(kit,0,0);
 }
 c.drawImage(coldKit,n%4*48,(n>>2)*48,48,48,q(x)-48,q(y)-2*(n===8?45:43),96,96);
 if(heat){c.save();c.globalAlpha=heat;prop(c,n,x,y);c.restore()}
}
function cathedral(c,s){
 const m=s.machine,[gun]=s.heroes;
 const drop=q(288*(m.lower||0));
 // Suspend both housings from the vault. These fixed stays sit
 // behind the wheels, clear of the cuttable strand below.
 for(const x of [904,1180]){
  drawConnection(c,[[x,0],[x,254]],'rail');
 }
 shaft(c,1180,254,430+drop);cold(c,8,1180,500+drop,m.heat);
 cable(c,904,254,1180,254);
 for(const x of [904,1180])prop(c,5,x,300);
 if(!m.severed)cable(c,904,254,904,794,true);
 else if(drop<288)cable(c,904,254,904,794-drop*1.875,true);

 glow(c,1180,466+drop,68+90*m.heat,m.heat?'#ff7424':'#63deff77');
 if(gun.charge)glow(c,gun.x+gun.face*36,gun.y+4,24+gun.charge*55,m.charged?'#ffe595':'#58cbff');
 if(m.shot){
  glow(c,m.shot,m.shotY,m.strong?78:32,'#50ecff');
  c.fillStyle='#acffff';const r=m.strong?14:6;c.fillRect(q(m.shot)-r,q(m.shotY)-r,r*2,r*2);
 }
 c.save();c.beginPath();c.rect(0,0,1672,deck);c.clip();
 for(let j=0;j<4;j++)cold(c,10,1272,deck-74*j+300*m.cut,m.heat);
 c.restore();
 if(m.heat)for(let j=0;j<20;j++){
  const f=(j*.13+s.time)%1;
  if(f<m.heat){c.fillStyle='#ffbc42';c.fillRect(q(1180+90*f+Math.sin(j)*16),q(752-36*f),6,8)}
 }
 if(m.heat&&!m.cut)glow(c,1274,744,m.heat*106,'#ff6324');
}
export function drawEcho(c,s,camera,view,text){
 if(!ready()||s.level.echo===2&&!connectionsReady())return {ready:false};
 if(s.level.echo===0)return tide(c,s,camera,view);
 if(s.level.echo===1)return gardens(c,s,camera,view);
 const i=s.level.echo,m=s.machine,t=s.time,{far:f,middle:b}=orchardLayers(camera);
 c.drawImage(far,0,i*470,836,470,f.x,f.y,1672,940);
 const start=[0,149,310][i],height=[146,159,160][i];
 c.drawImage(mid,0,start,836,height,b.x,deck-height*2+b.y,1672,height*2);
 outsideField(c,orchardRows,camera,view);
 c.fillStyle='#16133342';c.fillRect(0,0,1672,940);
 for(const x of [0,1448])c.drawImage(vault,x?112:0,0,112,470,x,0,224,940);
 const material={campaign:'story',round:[5,0,6][i]};
 drawTerrain(c,material,0,deck,1672,146);
 for(const p of echoSurfaces(s).slice(1)){
  if(p.y===deck||p.support==='basket')continue;
  if(i===1&&p.x<770)shaft(c,p.x+30,0,p.y);
  drawTerrain(c,material,p.x,p.y,p.w,p.w===30?deck-p.y:36);
 }
 // A buried course of the local arcade carries the deck facing.
 c.drawImage(mid,0,start+height-69,836,69,0,802,1672,138);
 cathedral(c,s);
 c.save();c.beginPath();c.rect(1440,444,232,350);c.clip();
 c.drawImage(gate,384,78,126,178,1428,q(446-m.gate*360),252,356);c.restore();
 for(let n=0;n<27;n++){
  c.fillStyle=['#cffffe','#ffe590','#ff9c47'][i];
  c.fillRect(q(194+(n*331+36*t)%1200),q(776-(t*40+113*n)%776),4,4);
 }
 for(const item of s.items)prop(c,['jobBuild','jobDig','jobFloat','jobBash'].indexOf(item.type)+12,item.x,item.y+44);
 field(c,t);
 return {ready:true,echo:i,gate:m.gate,forms:s.heroes.map(h=>h.form)};
}
