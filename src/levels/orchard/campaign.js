import {revealMechanism} from '../../core/mechanism.js';
import {changeForm} from '../../core/crew.js';
import {prepareTravellers,orchard,labels} from '../echo/travellers.js';
import {giveItem,useItem,pickupItem} from '../../core/inventory.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';
import {planClimb} from '../../core/ladder-context.js';
import {snapPixel} from '../../render/pixel-grid.js';

// Camera compensation in world units. Only detached scenery travels.
export function orchardLayers({x,y}){
 const offset=(u,v)=>({x:snapPixel(x*u),y:snapPixel(y*v)});
 return {far:offset(.8,.62),middle:offset(.34,.16)};
}

export const orchardForms=labels(orchard);
export const deck=794, axle={x:628,y:550}, ladder={x:254,top:152,bottom:deck};
// The maintenance walk ends at the mill post and the sluice cheek.
// Behind them the exposed aqueduct is scenery, not a second route.
export const landing={x:222,y:ladder.top,w:124};
export const cheeks=[{x:landing.x-28,top:0},{x:landing.x+landing.w,top:102}]
 .map(edge=>({...edge,w:28,bottom:landing.y+12,on:true}));
const atPlug=h=>h.ground&&h.y===landing.y-44&&h.x>=304&&h.x<=landing.x+landing.w;
export const ringDuration=10;
export const liftTravel=282,restrained=68/liftTravel;
export const knotY=m=>764-snapPixel(liftTravel*m.gate);
export const exposed=m=>!m.cut&&knotY(m)<=712;
export const orchardLevel={
 name:'THE CLOCKWORK ORCHARD',mechanic:'orchard',
 subtitle:'The fruit ripens in a single turn.',
 story:['Three reflections move in the glass. None of them are ours.'],
 hint:'Cross the golden edge. Climb as the Lemming. Dig out the clay and stay on the treadle to keep water flowing. Jump onto a rising scoop as Dizzy, then leap for the bell. Hang it within reach of the turning scoops and cut the red knot as the Samurai when it rises out of its guard.',
 worldWidth:1672,worldTop:0,worldBottom:940,deathY:1060,
 floors:[{x:0,y:deck,w:1672}],platforms:[landing],
 ladders:[ladder],exit:{x:1554,y:deck,w:164}
};
export const orchardRows=Array.from({length:471},(_,i)=>{
 const y=i*2,k=((y-480)/480)**2;
 return [y,snapPixel(134+60*k+8*Math.sin(y*.033)),snapPixel(1512-61*k+7*Math.cos(y*.04))];
});
function updateForm(s,h){
 const row=orchardRows[Math.round((h.y+22)/2)];
 const form=row&&h.x>=row[1]&&h.x<row[2]?h.id:-1;
 changeForm(s,h,form);
}
export function setupOrchard(s){
 s.level=orchardLevel;s.enemies=[];s.turret=false;s.active=2;
 giveItem(s.heroes[2],'jobDig');
 s.itemAction=(type,h)=>{
  if(type!=='jobDig'||h.form!==2||!atPlug(h)||h.tool||s.machine.water)return false;
  h.tool=.56;h.face=1;
  return true;
 };
 s.machine={valve:0,angle:Math.PI/2-.4,speed:0,filled:Array(8).fill(false),dig:0,bell:'tree',wind:0,gate:0,cut:false};
 for(const h of s.heroes)Object.assign(h,{x:32+h.id*47,y:deck-44,ground:true,form:-1,tool:0});
}
export function scoop(m,i){
 const a=m.angle+i*Math.PI/4;
 return {x:axle.x+338*Math.cos(a),y:axle.y+338*Math.sin(a)};
}
export function streamX(y){return 450+Math.min(75,Math.sqrt(Math.max(0,y-181))*6)}
export function orchardSurfaces(s){
 return [...orchardLevel.floors,...orchardLevel.platforms];
}
export function orchardObjects(s){
 const m=s.machine,h=s.heroes[s.active];
 if(m.bell==='tree')return [];
 return [{id:'orchard-bell',x:1062,y:deck-44,radius:88,title:m.bell==='held'?'HANG BELL':'RING BELL',
  ready:m.bell==='shrine'||h.form===0,reason:'Dizzy has the bell.',
  run(){
   if(m.bell==='held'){m.from=h.x-32;m.hung=s.time;m.bell='shrine'}
   m.pendingRing=true;
   if(!m.water){revealMechanism(s,'sluice',2,{x:174,y:50,width:330,height:244});return 'The treadle is up. The wheel has stopped.'}
   return m.cut?'The gate is rising.':'The red rope strains against the stone.';
  }}];
}
function drive(s,dt){
 const m=s.machine;
 // Anyone on the service board can bear the load. The valve closes
 // progressively and the tail of the released stream continues to fall.
 const loaded=s.heroes.some(h=>h.ground&&h.y+44===landing.y&&h.x>=landing.x&&h.x<=landing.x+landing.w);
 m.valve=Math.max(0,Math.min(1,m.valve+dt*(loaded?5:-5)));
 if(m.dig===3){
  if(!m.water&&m.valve>.8){m.water=s.time;m.dry=null}
  if(m.water&&m.valve<.2){m.water=null;m.dry=s.time}
 }
 m.wind=Math.max(0,m.wind-dt);
 const turning=m.water&&m.filled.some(Boolean);
 m.speed+=((turning?-.66:0)-m.speed)*Math.min(1,dt*(turning?2:4));
 if(!turning&&Math.abs(m.speed)<.001)m.speed=0;
 m.angle+=dt*m.speed;
 for(let i=0;i<8;i++){
  const p=scoop(m,i);
  // An armed striker can only travel when a rising cup engages it.
  if(m.pendingRing&&s.time-m.hung>=.34&&m.speed<-.25&&p.x>930&&p.y<=614&&p.y-dt*m.speed*(p.x-axle.x)>614){
   m.wind=ringDuration;m.struck=s.time;m.pendingRing=false;
  }
  if(p.y>deck)m.filled[i]=false;
  else if(m.water&&Math.abs(p.x-streamX(p.y))<52&&p.y<180+(s.time-m.water)*1050)m.filled[i]=true;
 }
 if(!s.power){
  m.gate=(m.wind||m.cut)?Math.min(m.cut?1:restrained,m.gate+dt*.62):Math.max(0,m.gate-dt*.35);
  s.power=m.gate===1;
 }
}
function tools(s,h,input,dt){
 const m=s.machine;
 if(h.tool){
  if(h.id===2&&h.y===108)h.face=1;
  if(h.id===1)h.face=h.x>1402?-1:1;
  const contact=h.id===2?.18:.225;
  if(h.tool>contact&&h.tool-dt<=contact){
   if(h.form===2&&atPlug(h)&&m.dig<3){
    const slot=h.inventory.indexOf('jobDig');
    if(slot>=0){
     m.chip=s.time;
     if(++m.dig===3){m.water=s.time;m.cleared=s.time;h.inventory[slot]=null}
    }
   }
   if(h.form===1&&Math.abs(h.x-1402)<75&&Math.abs(h.y-knotY(m))<72&&exposed(m)){m.cut=true;m.sever=s.time;m.severY=knotY(m)}
  }
  h.tool=Math.max(0,h.tool-dt);h.vx=h.moveX=0;
 }
}
export function orchardStep(s,input,dt){
 const m=s.machine,a=s.heroes[s.active],egg=s.heroes[0],ride=egg.scoop;
 s.time+=dt;
 const riding=Number.isInteger(ride);
 const walk=egg.walk||0;
 const old=riding?scoop(m,ride):null;
 drive(s,dt);
 for(const h of s.heroes){

  if(h.form>=0){h.shield=h.shieldUp=false;h.bashBuffer=0}
 }
 prepareTravellers(s,input,dt,orchard);
 if(input.item)useItem(s);
 if(input.interact)pickupItem(s);

 const climbing=[];
 for(const h of s.heroes){
  const k=h===a?input:{},plan=planClimb(s,h,input,dt,!h.tool);
  if(plan)climbing.push([h,plan.x,plan.y]);
  tools(s,h,k,dt);
 }
 if(riding){
  const p=scoop(m,ride);
  if(egg.vy<0){
   egg.vy+=Math.min(0,m.speed*(old.x-axle.x));egg.scoop=null;egg.dropUntil=s.time+.55;
  }else if((a===egg&&input.action)||p.y>=deck){
   egg.scoop=null;egg.dropUntil=s.time+.55;
  }else{
   egg.x+=p.x-old.x;egg.y=p.y-44;egg.vy=0;
   if(Math.abs(egg.x+egg.moveX-p.x)>65)egg.scoop=null;
  }
 }

 const footing=egg.x;
 integrateMotion(s,orchardSurfaces(s),[...cheeks,{x:1450,w:209,top:476,on:!s.power}],dt);
 for(const [h,x,y] of climbing){
  finishClimb(s,h,x,y,input);
  if(y===108||y===deck-44){h.climbing=false;h.support=null}
 }
 if(Number.isInteger(egg.scoop)){
  egg.y=scoop(m,egg.scoop).y-44;egg.ground=true;egg.vy=0;egg.support='scoop';
  egg.walk=walk+Math.abs(egg.x-footing)/9;
 }else if(egg.form===0&&egg.vy>0&&m.water&&s.time>(egg.dropUntil||0)){
  for(let i=0;i<8;i++){
   const p=scoop(m,i);
   if(p.x>axle.x&&p.y<deck&&Math.abs(egg.x-p.x)<66&&egg.prevY+44<=p.y+4&&egg.y+44>=p.y){
    egg.scoop=i;egg.y=p.y-44;egg.ground=true;egg.vy=egg.vx=0;egg.support='scoop';break;
   }
  }
 }
 if(egg.ground&&egg.y===deck-44)egg.dropUntil=0;
 if(egg.y<54){egg.y=54;egg.vy=Math.max(0,egg.vy)}
 if(m.bell==='tree'&&egg.form===0&&!egg.ground&&egg.vy<0&&Math.abs(egg.x-894)<90&&egg.y+44<199){
  m.bell='held';m.taken=s.time;egg.dropUntil=s.time+2;egg.vy=Math.max(egg.vy,-160);
 }
 for(const h of s.heroes)updateForm(s,h);
 if(input.interact){
  const o=orchardObjects(s)[0];
  if(o&&Math.abs(a.x-o.x)<=o.radius&&a.ground&&Math.abs(a.y-o.y)<20)
   s.feedback={message:o.ready?o.run():o.reason,sequence:(s.feedback?.sequence||0)+1,id:o.id};
 }
 s.won=s.power&&s.heroes.every(h=>h.ground&&h.form===-1&&h.x>=1504);
}
