import {kingdom,low,high,borders,locks,onClay} from './kingdom.js';
import {prepareTravellers,echoes,labels} from './travellers.js';
import {integrateMotion} from '../../core/movement.js';
import {useItem,pickupItem,message,giveItem} from '../../core/inventory.js';
import {orchardRows,deck} from '../orchard/campaign.js';

const floor={x:0,y:deck,w:1672};
export const echoLevels=[
 ['THE DROWNED KINGDOM','The tide keeps the old city breathing.',
 'Board the sub at the quay. Hook up both rings and haul the left sluice with Alt. Ferry the Lemming to the clay spillway, dig with Item, then sail back for Link.'],
 ['THE HANGING GARDENS','One garden still blooms for the fourth chair.',
 'Run and jump up the terraces as the Prince. Leap for the ring and hang on. Drop with Alt. Jump onto the counterweight as Dizzy and stay there. Ride the basket as Olaf, open the umbrella with Item and drift right onto the flower switch.'],
 ['THE IRON CATHEDRAL','The fire is fed with yesterday’s masterpieces.',
 'Slash the suspension rope to lower the furnace. Hold Alt and release a charged shot into the furnace. Bash through glowing stone with Olaf’s item.']
].map(([name,subtitle,hint],i)=>({
 name,subtitle,hint,story:[subtitle],mechanic:'echo',echo:i,
 worldWidth:1672,worldTop:0,worldBottom:940,deathY:1060,
 floors:[floor],ladders:[],exit:{x:1554,y:deck,w:164},
 platforms:[[{x:614,y:614,w:136}],[{x:404,y:684,w:140},{x:604,y:574,w:114},{x:1156,y:564,w:164}],[]][i],...(i===0?kingdom:{})
}));
export const echoNames=[['LINK','DIVER','LEMMING'],['PRINCE','DIZZY','LEMMING'],['MEGA MAN','SAMURAI','LEMMING']];
export const echoForms=echoes.map(labels);
export function setupEcho(s){
 s.level=echoLevels[s.round-14];s.enemies=[];s.turret=false;
 const i=s.level.echo;
 s.machine={surface:low,hook:0,drain:0,gate:0,
  latch:false,roll:0,basket:0,flower:false,charged:false,heat:0,cut:0,pulse:0};
 for(const h of s.heroes)Object.assign(h,{x:34+46*h.id,y:i===0?low-44:750,form:-1,ground:true,tool:0});
 for(const item of [['jobDig'],['jobFloat'],['jobBash']][i])giveItem(s.heroes[2],item);
 s.itemAction=(type,h,slot)=>{
  const m=s.machine,near=x=>Math.abs(h.x-x)<92;
  if(h.form!==2){message(s,'Give the tile to the Lemming inside the field.');return true}
  if(type==='jobDig'&&onClay(h))m.draining=true;
  else if(type==='jobFloat'&&h.y<462){h.float=true;m.floatSlot=slot}
  else if(type==='jobBash'&&near(1190)&&m.heat===1&&h.ground){m.bashing=true;h.face=1}
  else{message(s,({jobDig:'Stand on the cracked clay at the far bank.',jobFloat:'Open above the garden.',jobBash:m.heat<1?'Cold stone turns the pick.':'Move against the hot seam.'})[type]);return true}
  h.inventory[slot]=null;h.tool=.56;
  return true;
 };
}
export const basketY=m=>deck-416*(.5-.5*Math.cos(m.basket*Math.PI));
export function echoSurfaces(s){
 const m=s.machine,list=[floor,...s.level.platforms];
 if(s.level.echo===1)list.push({x:774,w:108,y:basketY(m),support:'basket'});
 return list;
}
const rise=(v,dt)=>Math.min(1,v+dt);
function gardens(s,a,input,dt){
 const m=s.machine,[prince,egg,worker]=s.heroes;
 if(!m.latch&&!m.flower&&Math.abs(prince.x-678)<52&&prince.y<415&&prince.vy<0)m.latch=true;
 if(m.flower||a===prince&&(input.action||input.left||input.right))m.latch=false;
 m.tension=Math.max(0,Math.min(1,(m.tension||0)+(m.latch?1:-1)*dt*2.3));
 const loaded=m.latch&&egg.form===1&&egg.ground&&Math.abs(egg.x-512)<54&&egg.y===640;
 m.roll=Math.max(0,Math.min(1,m.roll+(loaded?1:-1)*dt*1.5));
 if(!loaded&&m.basket>0&&!m.flower)m.returning=true;
 if(m.returning){m.basket=Math.max(0,m.basket-dt*.65);if(!m.basket)m.returning=false}
 const y=basketY(m);
 if(!m.returning&&m.roll===1&&(worker.support==='basket'||m.basket>0))m.basket=rise(m.basket,dt*.46);
 for(const h of s.heroes)if(h.support==='basket'&&h.vy>=0)h.y=basketY(m)-44;
 if(worker.float){
  worker.vy=Math.min(92,worker.vy);worker.moveX=(a===worker?(input.left?-1:input.right?1:0)*228:0)*dt;
  if(worker.ground&&worker.y>400){
   worker.float=false;
   if(worker.y===520&&worker.x>=1142)m.flower=true;
   else{m.returning=true;giveItem(worker,'jobFloat');message(s,'The basket returns. Try the updraft again.')}
  }
 }
 // A missed jump without deploying the umbrella must also be recoverable.
 if(m.basket===1&&!worker.float&&!m.flower&&worker.y===750)m.returning=true;
}
function cathedral(s,a,input,dt){
 const m=s.machine,[gun,blade]=s.heroes;
 if(a===gun&&gun.form===0&&!m.shot){
  if(input.action||input.altHeld)gun.charge=Math.min(1,(gun.charge||0)+dt*1.5);
  m.charged=gun.charge===1;
  if(gun.charge&&!input.altHeld){
   m.strong=m.charged;m.shot=gun.x+gun.face*36;m.shotY=gun.y+4;m.dir=gun.face;
   gun.charge=0;m.charged=false;gun.tool=.32;
  }
 }else{gun.charge=0;m.charged=false}
 if(blade.slash>.12&&blade.slash<.4&&Math.abs(blade.x+blade.face*42-904)<46&&blade.y>638)m.severed=true;
 if(m.severed)m.lower=rise(m.lower||0,dt*1.35);
 if(m.shot){
  m.shot+=dt*510*m.dir;
  if(Math.abs(m.shot-1180)<28&&Math.abs(m.shotY-(466+288*(m.lower||0)))<32){
   if(m.strong&&!m.heat)m.heat=.001;
   m.shot=0;
  }else if(m.shot>1250||m.shot<150)m.shot=0;
 }
 if(m.heat)m.heat=rise(m.heat,dt*.85);
 if(m.bashing)m.cut=rise(m.cut,dt*.52);
}
export function echoStep(s,input,dt){
 const a=s.heroes[s.active],m=s.machine,i=s.level.echo,worker=s.heroes[2];
 s.time+=dt;
 for(const h of s.heroes){
  h.tool=Math.max(0,h.tool-dt);
  if(h.form>=0){h.shield=h.shieldUp=false;h.bashBuffer=0}
 }
 if(input.item)useItem(s);
 if(input.interact)pickupItem(s);
 prepareTravellers(s,input,dt,echoes[i]);
 if(i===0)locks(s,a,input,dt);
 if(i===1)gardens(s,a,input,dt);
 if(i===2)cathedral(s,a,input,dt);
 if(i!==0){
 const complete=i===1?m.flower:m.cut===1;
 if(complete)m.gate=rise(m.gate,dt*1.25);
 const wall=i===1?1370:1230;
 integrateMotion(s,echoSurfaces(s),[{x:wall,w:88,top:0,on:i===2?m.cut<1:m.gate<.9},{x:1450,w:120,top:0,on:m.gate<.9}],dt);
 if(i===1&&m.latch){
  const h=s.heroes[0];
  h.x+=(678-h.x)*Math.min(1,dt*14);h.y=412+m.tension*56;
  h.vx=h.vy=0;h.ground=false;h.support='ring';
 }
 }
 for(const h of s.heroes){
  const row=(i===0?borders:orchardRows)[Math.round((h.y+22)/2)];
  const form=row&&h.x>=row[1]&&h.x<row[2]?h.id:-1;
  if(form!==h.form){
   h.form=form;h.changed=s.time;h.roll=h.block=false;
   h.shield=h.id===2&&form<0;h.shieldUp=false;
  }
 }
 if(m.bashing&&m.cut<1)worker.tool=.56-s.time%.56;
 s.power=m.gate===1;
 s.won=s.power&&s.heroes.every(h=>h.x>=(i===0?2020:1516)&&h.ground&&h.form<0);
}
