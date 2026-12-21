import {loadImage} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawTerrain,terrainReady} from '../../render/terrain-render.js';
import {deck,orchardRows,orchardLayers} from '../orchard/campaign.js';
import {transformed,field,cable} from '../orchard/render.js';
import {crossContour} from '../nursery/field-optics.js';
import {basketY,echoSurfaces} from './campaign.js';

const [far,mid,kit,travel,vault,gate]=['echo/distance','echo/arcades','echo/kit','echo/travel','orchard/vault','orchard/native-wheel'].map(x=>loadImage('assets/'+x+'.png'));
const actions=loadImage('assets/echo/actions.png');
const ready=()=>actions.naturalWidth&&terrainReady()&&[far,mid,kit,travel,vault,gate].every(i=>i.naturalWidth);
function prop(c,n,x,y){
 const bottom=[41,45,44,42,45,46,45,41,44,41,42,44,43,43,43,43][n];
 c.drawImage(kit,n%4*48,(n>>2)*48,48,48,q(x)-48,q(y)-2*(bottom+1),96,96);
}
export function traveller(c,h,row,x,y,action=false){
 if(row<3&&action&&actions.naturalWidth){
  const phase=row===1?(h.ground?5:h.vy<-480?0:h.vy<-300?1:h.vy<-40?2:h.vy<200?3:4)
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
 if(h.id===0)traveller(c,{...h,cast:m.hook},i,x,y,h.tool||i===0&&m.hook>0&&m.hook<1||i===1&&(!h.ground||h.land>0)||i===2&&(h.catch||m.charged)&&Math.abs(h.vx)<4);
 else if(h.id===1&&i===0){
  const lift=podLift(h,m);
  c.save();c.translate(x,y-lift);c.scale(m.coupled?1:h.face,1);prop(c,0,0,0);c.restore();
 }else if(h.id===1&&i===1){
  c.save();c.translate(x,y-26);c.rotate(Math.round((h.roll?h.spin||0:0)*16)/16);
  transformed(c,{...h,id:0,ground:true},0,26);c.restore();
 }else{
  transformed(c,h,x,y);
  if(h.float)prop(c,6,x+h.face*18,y-24);
 }
}
function podLift(h,m){return q(Math.min(1,Math.max(0,(h.x-640)/130))*(1-m.drain)*48)}
export function echoHero(c,s,h,normal){
 if(!ready())return normal(c);
 const x=q(h.x),y=q(h.y+44);
 crossContour(c,x,y-34,112,100,normal,g=>variant(g,s,h,x,y),orchardRows,'#ffbe52');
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
function tide(c,s){
 const m=s.machine,[link,sub]=s.heroes;
 const surface=q(646+148*m.drain);
 const top=318;
 support(c,690,614,deck);
 for(let x=926;x<=1088;x+=162) support(c,x,top,deck);
 cable(c,854,top,1088,top);
 shaft(c,858,0,top);
 prop(c,1,858,top+62-58*m.hook);
 if(m.hook&&m.hook<1){const frame=Math.min(5,Math.floor(m.hook*6));cable(c,q(link.x+[18,26,34,34,28,18][frame]*link.face),q(link.y+[4,2,-8,-8,2,6][frame]),858,q(top+34-58*m.hook));}
 shaft(c,1094,top,deck-84-160*m.tow);
 prop(c,2,1094,deck-160*m.tow);
 if(m.hook===1&&m.tow<1)cable(c,1050,deck-54-160*m.tow,m.coupled?q(sub.x+40):970,m.coupled?q(sub.y+4-podLift(sub,m)):702);
 c.save();c.beginPath();c.rect(0,0,1672,deck);c.clip();
 prop(c,3,900,deck+70*m.drain);c.restore();
 prop(c,7,300,deck);
 if(surface>=deck)return;
 c.save();c.beginPath();
 for(let y=surface-4;y<deck;y+=2){const [,l,r]=orchardRows[y/2];c.rect(l,y,r-l,2)}
 c.clip();c.fillStyle='#0376a776';c.fillRect(0,surface,1672,deck-surface);
 for(let x=128;x<1520;x+=8){
  c.fillStyle='#b8ffff';c.fillRect(x,surface+q(3*Math.sin(s.time*4+x/28)),8,4);
 }
 for(let i=0;i<54;i++){
  const y=deck-(s.time*50+i*41)%150;
  if(y>surface){c.fillStyle='#caffffba';c.fillRect(q(210+i*22+6*Math.sin(i+s.time)),q(y),4,4)}
 }
 c.restore();
}
function gardens(c,s){
 const m=s.machine,t=s.time,y=basketY(m);
 shaft(c,678,0,484-m.roll*96);
 prop(c,1,678,512-m.roll*96);
 glow(c,678,478-m.roll*96,64,m.latch?'#70ffa8':'#ffc12f');
 const weight=600+m.basket*192;
 shaft(c,512,0,weight-70);prop(c,7,512,weight);
 shaft(c,828,0,y-68);prop(c,4,828,y+22);
 cable(c,512,190,828,190);
 for(const x of [512,828])prop(c,5,x,236);
 for(let i=0;i<24;i++){
  const a=(t*125+57*i)%426;
  c.fillStyle=i%3?'#fff2b9':'#ff8798';
  c.fillRect(q(802+a),q(420+Math.sin(t*3+i)*34+i*5),10,4);
 }
 support(c,1240,564,deck);
 prop(c,5,1240,564+30*Number(m.flower));
 glow(c,1240,520,86,m.flower?'#41ff92':'#ffab52');
 prop(c,2,1414,deck-128*m.gate);
 shaft(c,1414,0,deck-84-128*m.gate);
}
function cathedral(c,s){
 const m=s.machine,[gun]=s.heroes;
 prop(c,9,290,deck);
 shaft(c,904,0,566);prop(c,11,904,632);
 support(c,1180,500,deck);prop(c,8,1180,500);
 glow(c,1180,466,80+90*m.heat,'#ff7424');
 if(!m.heat){
  const x=m.charged?gun.x+42:340+m.pulse;
  glow(c,x,754,52,'#d178ff');c.fillStyle='#ffdcff';c.fillRect(q(x)-10,744,20,20);
  if(gun.catch)glow(c,gun.x+34,754,70,'#58cbff');
 }
 if(!m.heat){
  for(let n=0;n<12;n++){
   const d=q(((s.time*.55+n/12)%1)*256);
   c.fillStyle='#fee4afbb';c.fillRect(904+d,754-d,6,6);
  }
 }
 if(m.shot){
  glow(c,m.shot,m.shotY,78,'#50ecff');
  c.fillStyle='#acffff';c.fillRect(q(m.shot)-24,q(m.shotY)-8,40,16);
 }
 c.save();c.beginPath();c.rect(0,0,1672,deck);c.clip();
 for(let j=0;j<4;j++)prop(c,10,1272,deck-74*j+300*m.cut);
 c.restore();
 if(m.heat)for(let j=0;j<20;j++){
  const f=(j*.13+s.time)%1;
  if(f<m.heat){c.fillStyle='#ffbc42';c.fillRect(q(1180+90*f+Math.sin(j)*16),q(470+308*f),6,8)}
 }
 if(m.heat&&!m.cut)glow(c,1274,744,m.heat*106,'#ff6324');
}
export function drawEcho(c,s,camera,view,text){
 if(!ready())return {ready:false};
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
 [tide,gardens,cathedral][i](c,s);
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
