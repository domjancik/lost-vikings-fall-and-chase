import {changeForm} from '../../core/crew.js';
import {beds,base,contour,gardenLevel,gardens} from './gardens.js';
import {kingdom,low,high,borders,locks,onClay} from './kingdom.js';
import {prepareTravellers,echoes,labels} from './travellers.js';
import {integrateMotion} from '../../core/movement.js';
import {useItem,pickupItem,message,giveItem} from '../../core/inventory.js';
import {orchardRows,deck} from '../orchard/campaign.js';

const floor={x:0,y:deck,w:1672};
export const echoLevels=[
 ['THE DROWNED KINGDOM','The tide keeps the old city breathing.',
 'Board the paddle ferry. Hold Down and tap Jump to spin, release Down and steer. Brake to step off. Hook each glowing ring, then hook the sluice. Ferry the Lemming to the clay spillway, dig with Item, then sail back for Link.'],
 ['THE HANGING GARDENS','One garden still blooms for the fourth chair.',
 'Board the low garden with the Lemming. Tumble up the terraces onto the opposite planter. Leap right to catch the stone lip, press Up to climb and leap for the brake ring. Use the umbrella at the top and glide right with the petals. Beyond the gate, climb the stone lips. Hold Step across the spikes. Press Down at the gold edge, hang until it clicks, then Down again. Ride the last bed to the roof.'],
 ['THE IRON CATHEDRAL','The fire is fed with yesterday’s masterpieces.',
 'Slash the suspension rope to lower the furnace. Hold Alt and release a charged shot into the furnace. Bash through glowing stone with Olaf’s item.']
].map(([name,subtitle,hint],i)=>({
 name,subtitle,hint,story:[subtitle],mechanic:'echo',echo:i,
 worldWidth:1672,worldTop:0,worldBottom:940,deathY:1060,
 floors:[floor],ladders:[],exit:{x:1554,y:deck,w:164},
 platforms:[],...(i===0?kingdom:i===1?gardenLevel:{})
}));
export const echoNames=[['LINK','SONIC','LEMMING'],['PRINCE','DIZZY','LEMMING'],['MEGA MAN','SAMURAI','LEMMING']];
export const echoForms=echoes.map(labels);
export function setupEcho(s){
 s.level=echoLevels[s.round-14];s.enemies=[];s.turret=false;
 const i=s.level.echo;
 s.machine={...(i===0?{ferry:760}:{}),surface:low,hook:0,drain:0,gate:0,
  latch:false,roll:0,basket:0,flower:false,charged:false,heat:0,cut:0,pulse:0};
 for(const h of s.heroes)Object.assign(h,{x:34+46*h.id,y:i===0?low-44:i===1?base-44:750,form:-1,ground:true,tool:0});
 for(const item of [['jobDig'],['jobFloat'],['jobBash']][i])giveItem(s.heroes[2],item);
 s.itemAction=(type,h,slot)=>{
  const m=s.machine,near=x=>Math.abs(h.x-x)<92;
  if(h.form!==2){message(s,'Give the tile to the Lemming inside the field.');return true}
  if(type==='jobDig'&&onClay(h))m.draining=true;
  else if(type==='jobFloat'&&(h.support==='basket'||!h.ground)){h.float=true;m.floatSlot=slot}
  else if(type==='jobBash'&&near(1190)&&m.heat===1&&h.ground){m.bashing=true;h.face=1}
  else{message(s,({jobDig:'Stand on the cracked clay at the far bank.',jobFloat:'Open above the garden.',jobBash:m.heat<1?'Cold stone turns the pick.':'Move against the hot seam.'})[type]);return true}
  h.inventory[slot]=null;h.tool=type==='jobFloat'?0:.56;
  return true;
 };
}
export const echoSurfaces=s=>[...s.level.floors,...s.level.platforms,...(s.level.echo===1?beds(s.machine):[])];
const rise=(v,dt)=>Math.min(1,v+dt);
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
 }
 if(input.item)useItem(s);
 if(input.interact)pickupItem(s);
 prepareTravellers(s,input,dt,echoes[i]);
 if(i===0)locks(s,a,input,dt);
 if(i===1)gardens(s,a,input,dt);
 if(i===2)cathedral(s,a,input,dt);
 if(i===2){
  if(m.cut===1)m.gate=rise(m.gate,dt*1.25);
  integrateMotion(s,echoSurfaces(s),[{x:1230,w:88,top:0,on:m.cut<1},{x:1450,w:120,top:0,on:m.gate<.9}],dt);
 }
 for(const h of s.heroes){
  const row=(i===0?borders:i===1?contour:orchardRows)[Math.round((h.y+22)/2)];
  const form=row&&h.x>=row[1]&&h.x<row[2]?h.id:-1;
  changeForm(s,h,form);
 }
 if(m.bashing&&m.cut<1)worker.tool=.56-s.time%.56;
 s.power=m.gate===1&&(i!==1||!!m.unlocked);
 s.won=s.power&&s.heroes.every(h=>h.x>=(i===0?2020:i===1?3790:1516)&&h.ground&&h.form<0);
}
