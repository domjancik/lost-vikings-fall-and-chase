import {width,height,high,lockBasin,ferryDeck,banks,rings,borders} from './kingdom.js';
import {loadImage} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawTerrain,terrainReady} from '../../render/terrain-render.js';
import {deck,orchardRows,orchardLayers} from '../orchard/campaign.js';
import {transformed,field,cable} from '../orchard/render.js';
import {crossContour} from '../nursery/field-optics.js';
import {angle,beds,hub,handle,base,span,terraces,contour} from './gardens.js';
import {echoSurfaces} from './campaign.js';

const [far,mid,kit,travel,vault,gate]=['echo/distance','echo/arcades','echo/kit','echo/travel','orchard/vault','orchard/native-wheel'].map(x=>loadImage('assets/'+x+'.png'));
const garden=loadImage('assets/orchard/garden.png');
const skyline=loadImage('assets/orchard/valley.png');
const actions=loadImage('assets/echo/actions.png');
const ready=()=>garden.naturalWidth&&skyline.naturalWidth&&actions.naturalWidth&&terrainReady()&&[far,mid,kit,travel,vault,gate].every(i=>i.naturalWidth);
function prop(c,n,x,y){
 const bottom=[41,45,44,42,45,46,45,41,44,41,42,44,43,43,43,43][n];
 c.drawImage(kit,n%4*48,(n>>2)*48,48,48,q(x)-48,q(y)-2*(bottom+1),96,96);
}
export function traveller(c,h,row,x,y,action=false){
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
function variant(c,s,h,x,y){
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
function tide(c,s,camera,view){
 const m=s.machine,t=s.time,[link]=s.heroes,Y=q(m.surface);
 const mat={campaign:'story',round:5};
 const scroll=(x,w,v,span)=>q(x*(1-Math.max(0,span-v)/Math.max(1,w-v)));
 const fx=scroll(camera.x,width,view.width,1672),fy=scroll(camera.y,height,view.height,940);
 c.fillStyle='#0c2334';c.fillRect(0,0,width,height);
 // A distant skyline dissolves into mist above the domes. Crop off the fish
 // and sea surface baked into the old underwater panorama.
 c.drawImage(skyline,0,0,836,222,fx,fy,1672,444);
 c.drawImage(far,0,152,836,318,fx,fy+304,1672,636);
 const haze=c.createLinearGradient(0,fy+128,0,fy+440);
 haze.addColorStop(0,'#beebff00');haze.addColorStop(.56,'#b6ecff');haze.addColorStop(1,'#4bd4ff00');
 c.fillStyle=haze;c.fillRect(fx,fy+128,1672,312);
 const mist=c.createLinearGradient(0,220,0,1310);
 mist.addColorStop(0,'#0f344200');mist.addColorStop(.5,'#04233669');mist.addColorStop(1,'#04182ce0');
 c.fillStyle=mist;c.fillRect(0,0,width,height);
 const mx=q(camera.x*.26),my=q(camera.y*.12);
 for(const x of [-600,1072]){
  c.drawImage(mid,0,0,836,146,x+mx,880+my,1672,292);
  c.drawImage(mid,0,0,836,146,x+mx,1172+my,1672,292);
 }
 for(const x of [0,1956]){
  c.save();
  if(x){c.beginPath();c.rect(x,0,224,high);c.clip()}
  c.drawImage(vault,x?112:0,0,112,470,x,x?-120:540,224,940);
  c.restore();
 }
 for(const p of banks){
  if(p.x===358||p.y===high)for(const x of [p.x+26,p.x+p.w-26])shaft(c,x,0,p.y);
  drawTerrain(c,mat,p.x,p.y,p.w,p.y===high||p.x===358?54:height-p.y);
 }
 for(const [i,r] of rings.entries()){
  shaft(c,r.x,0,r.y-138);
  prop(c,1,r.x,r.y-60);
  glow(c,r.x,r.y-92,72,'#ffb42690');
 }
 if(link.hook||link.hauling){
  const r=link.hook?.target||rings[1];cable(c,q(link.x),q(link.y+6),r.x,r.y-96);
 }
 const sluice=1008-q(m.hook*106);
 cable(c,610,212,646,212);shaft(c,646,212,sluice-74);
 c.save();c.translate(646,214);c.rotate(Math.round(m.hook*34)*Math.PI/24);
 prop(c,5,0,44);c.restore();
 drawTerrain(c,mat,506,1008,174,132);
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
 c.fillStyle='#13829b';c.fillRect(608,946,72,62);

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
 drawTerrain(c,mat,1840,high+54,340,256);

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
 c.fillStyle=sea;c.fillRect(lockBasin.left,Y,lockBasin.right-lockBasin.left,height-Y);
 for(let i=0;i<125;i++){
  const u=(t*.14+i*.183)%1,x=q(688+i*79%1016+Math.sin(i+t)*6);
  c.fillStyle=i%3?'#75deff80':'#dafbffab';c.fillRect(x,Y+q(370*(1-u)),4,4);
 }
 const raft=ferryDeck(s);
 const axle=raft.x+110;
 drawTerrain(c,mat,raft.x,Y,raft.w,raft.h);
 for(const dx of [-58,58])cable(c,raft.x+80+dx,Y+14,axle,Y+42);
 glow(c,axle,Y+36,72,'#ffba5250');
 // The painted drum has a sidewall. Its face is centred on atlas (74,76),
 // not the centre of its cell. Only the spokes turn, behind a fixed boss.
 c.save();c.translate(axle,Y+38);
 const wheel=()=>c.drawImage(kit,54,57,35,38,-40,-38,70,76);
 c.save();c.beginPath();c.rect(-40,-38,70,76);c.arc(0,0,21,0,Math.PI*2);c.clip('evenodd');
 wheel();c.restore();
 c.save();c.beginPath();c.arc(0,0,22,0,Math.PI*2);c.clip();
 c.rotate(-q((m.ferry-760)*.6)/24);wheel();c.restore();
 c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.clip();wheel();c.restore();
 // Raised brass treads travel with the drum under the runner's feet.
 cable(c,axle-42,Y+4,axle+42,Y+4);
 c.fillStyle='#ffdb75';
 for(let n=0;n<7;n++)c.fillRect(axle-42+12*n+q((12-(m.ferry-760)%12)%12),Y,4,8);
 if(m.gate)glow(c,2070,330,160,'#ffb332ad');
 for(const item of s.items)prop(c,13,item.x,item.y+44);
 field(c,t,borders);
 return {ready:true,echo:0,gate:m.gate,forms:s.heroes.map(h=>h.form)};
}
function gardens(c,s,camera,view){
 const m=s.machine,t=s.time,mat={campaign:'story',round:0};
 const drift=(p,w,v,size)=>q(p*(1-Math.max(0,size-v)/Math.max(1,w-v)));
 const x=drift(camera.x,span,view.width,1672),y=drift(camera.y,1480,view.height,940);
 c.fillStyle='#79447a';c.fillRect(0,0,span,1480);
 c.drawImage(far,0,470,836,470,x,y,1672,940);
 const mx=q(camera.x*.32),my=q(camera.y*.17);
 for(let j=-1;j<=1;j++)c.drawImage(mid,0,149,836,159,mx+1672*j,854+my,1672,318);
 c.fillStyle='#32163d44';c.fillRect(0,0,span,1480);
 for(const edge of [0,span-224]){
  const top=base-940+(edge?122:0);
  c.drawImage(vault,edge?112:0,0,112,470,edge,top,224,940);
  drawTerrain(c,mat,edge,0,224,top);
 }
 drawTerrain(c,mat,0,base,span,324);
 function vines(x,y,w,h,offset=0){
  c.drawImage(garden,offset,0,w/2,h/2,q(x),q(y),w,h);
 }
 for(const left of [0,1672])c.drawImage(mid,0,149,836,159,left,base+24,1672,318);
 for(let x=0;x<span;x+=1200)vines(x,base,1200,84,106);
 const drum=(u,v,r=0)=>{
  c.save();c.translate(q(u),q(v));c.rotate(Math.round(r*16)/16);prop(c,5,0,44);c.restore();
 };
 for(const p of terraces){
  for(const dx of [12,100])shaft(c,p.x+dx,0,p.y);
  drawTerrain(c,mat,p.x,p.y,p.w,36);
  vines(p.x,p.y,p.w,58,124+p.x%424);
 }
 const spin=angle(m)-angle({basket:0});
 shaft(c,hub.x,0,hub.y);
 c.save();c.translate(hub.x,hub.y);c.rotate(Math.round(spin*180)/180);
 c.drawImage(gate,0,60,384,384,-384,-384,768,768);c.restore();
 const grip=1000+q(52*(m.tension||0));
 shaft(c,handle,hub.y,grip-56);
 prop(c,1,handle,grip);glow(c,handle,grip-40,62,m.latch?'#80ffb3':'#ffb339');
 // The spring winds around the axle, with a visible sliding brake shoe.
 for(let j=1;j<=68;j++){
  const point=k=>{
   const r=16+k*.9,a=k*(.21+.04*m.basket);
   return [q(hub.x+Math.cos(a)*r),q(hub.y+Math.sin(a)*r)];
  };
  cable(c,...point(j-1),...point(j));
 }
 drum(hub.x,hub.y,spin);
 drum(handle,hub.y+92+42*(m.tension||0));
 const moving=beds(m);
 const doorY=q(base-532*m.gate);
 const beam=262;
 cable(c,1932,beam,2240,beam);
 shaft(c,1932,0,moving[2].y-90);
 shaft(c,2240,0,doorY-324);
 for(const u of [1932,2240])drum(u,beam,-m.gate*12);
 c.drawImage(gate,384,78,126,178,2114,doorY-350,252,356);
 for(const [i,p] of moving.entries()){
  const cx=q(p.x+92),cy=q(p.y);
  const pin=cy-(i===2?90:128);
  if(i!==2)cable(c,hub.x,hub.y,cx,pin);
  for(const d of [-82,82])cable(c,cx,pin,cx+d,cy);
  if(i!==2)drum(cx,pin,spin);
  for(const dx of [-56,0,56])prop(c,4,cx+dx,cy+68);
  vines(cx-92,cy,184,40,322);
  for(const d of [-84,84])cable(c,cx+d,cy,cx+d,cy+34);
  cable(c,cx-84,cy+34,cx+84,cy+34);
  cable(c,cx-92,cy,cx+92,cy);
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
 if(!ready())return {ready:false};
 if(s.level.echo===0)return tide(c,s,camera,view);
 if(s.level.echo===1)return gardens(c,s,camera,view);
 const i=s.level.echo,m=s.machine,t=s.time,{far:f,middle:b}=orchardLayers(camera);
 c.drawImage(far,0,i*470,836,470,f.x,f.y,1672,940);
 const start=[0,149,310][i],height=[146,159,160][i];
 c.drawImage(mid,0,start,836,height,b.x,deck-height*2+b.y,1672,height*2);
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
