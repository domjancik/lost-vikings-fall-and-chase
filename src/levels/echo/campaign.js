import {prepareMotion,integrateMotion} from '../../core/movement.js';
import {useItem,pickupItem,message,giveItem} from '../../core/inventory.js';
import {orchardRows,deck} from '../orchard/campaign.js';

const floor={x:0,y:deck,w:1672};
export const echoLevels=[
 ['THE DROWNED KINGDOM','The tide keeps the old city breathing.',
 'Olaf can build from the first broken step with Item. Walk Link up and fire the hook at the ring. Couple the submarine beside the gate and tow left. Dig at the clay drain with the second item.'],
 ['THE HANGING GARDENS','One garden still blooms for the fourth chair.',
 'Run and jump up the terraces as the Prince. Pull down the catch by leaping into it. Roll Dizzy into the winch. Ride the basket as Olaf, open the umbrella with Item and drift right onto the flower switch.'],
 ['THE IRON CATHEDRAL','The fire is fed with yesterday’s masterpieces.',
 'Catch a violet pulse as Mega Man. Stand the Samurai under the turquoise orb. Fire with Alt, switch and slash as the pulse arrives. Bash through glowing stone with Olaf’s item.']
].map(([name,subtitle,hint],i)=>({
 name,subtitle,hint,story:[subtitle],mechanic:'echo',echo:i,
 worldWidth:1672,worldTop:0,worldBottom:940,deathY:1060,
 floors:[floor],ladders:[],exit:{x:1554,y:deck,w:164},
 platforms:[[{x:614,y:614,w:136}],[{x:404,y:684,w:140},{x:604,y:574,w:114},{x:1156,y:564,w:164}],[]][i]
}));
export const echoNames=[['LINK','DIVER','LEMMING'],['PRINCE','DIZZY','LEMMING'],['MEGA MAN','SAMURAI','LEMMING']];
export const echoForms=[
 [['HOOK','JUMP'],['COUPLE','RELEASE'],['DIG','BUILD']],
 [['LEAP','LEAP'],['ROLL','BRAKE'],['FLOAT','FOLD']],
 [['CATCH','FIRE'],['SLASH','SLASH'],['BASH','BASH']]
];
// Jobs are always activated through inventory. These labels describe the
// normal movement buttons when the Lemming is selected.
for(const row of echoForms)row[2]=['JUMP','BRAKE'];
export function setupEcho(s){
 s.level=echoLevels[s.round-14];s.enemies=[];s.turret=false;
 const i=s.level.echo;
 s.machine={stairs:0,building:false,hook:0,tow:0,drain:0,gate:0,
  latch:false,roll:0,basket:0,flower:false,charged:false,heat:0,cut:0,pulse:0};
 for(const h of s.heroes)Object.assign(h,{x:34+46*h.id,y:750,form:-1,ground:true,tool:0});
 for(const item of [['jobBuild','jobDig'],['jobFloat'],['jobBash']][i])giveItem(s.heroes[2],item);
 s.itemAction=(type,h,slot)=>{
  const m=s.machine,near=x=>Math.abs(h.x-x)<92;
  if(h.form!==2){message(s,'Give the tile to the Lemming inside the field.');return true}
  if(type==='jobBuild'&&near(320)&&h.ground){m.building=true;h.face=1}
  else if(type==='jobDig'&&near(902)&&h.ground&&m.tow===1)m.draining=true;
  else if(type==='jobFloat'&&h.y<462){h.float=true;m.floatSlot=slot}
  else if(type==='jobBash'&&near(1190)&&m.heat===1&&h.ground){m.bashing=true;h.face=1}
  else{message(s,({jobBuild:'Start at the broken stair.',jobDig:m.tow<1?'Keep the channel full until the gate is raised.':'Stand on the clay plug.',jobFloat:'Open above the garden.',jobBash:m.heat<1?'Cold stone turns the pick.':'Move against the hot seam.'})[type]);return true}
  h.inventory[slot]=null;h.tool=.56;
  return true;
 };
}
export const basketY=m=>deck-416*(.5-.5*Math.cos(m.basket*Math.PI));
export function echoSurfaces(s){
 const m=s.machine,list=[floor,...s.level.platforms];
 for(let i=0;i<Math.floor(m.stairs);i++)list.push({x:344+30*i,y:776-18*i,w:30});
 if(s.level.echo===1)list.push({x:774,w:108,y:basketY(m),support:'basket'});
 return list;
}
const rise=(v,dt)=>Math.min(1,v+dt);
function tide(s,a,input,dt){
 const m=s.machine,[link,sub]=s.heroes;
 if(m.building)m.stairs=Math.min(9,m.stairs+dt*5);
 if(a===link&&a.form===0&&input.jump&&!m.hook){
  if(a.y<=575&&a.x>524&&a.x<780){m.hook=.001;a.face=1}
  else message(s,'The ring is above the broken steps.');
 }
 if(m.hook)m.hook=rise(m.hook,dt*1.65);
 if(a===sub&&a.form===1){
  if(input.sword||input.jump){
   if(m.hook===1&&Math.abs(a.x-954)<88&&m.tow<1&&!m.coupled){m.coupled=true;m.anchor=a.x}
   else message(s,m.hook<1?'The gold pin still locks the gate.':'Bring the bow to the chain.');
  }
  if(input.action)m.coupled=false;
  if(m.coupled){
   m.tow=Math.max(m.tow,rise((m.anchor-a.x)/280,0));
   if(m.tow===1)m.coupled=false;
  }
 }
 if(m.draining)m.drain=rise(m.drain,dt*.55);
 for(const h of s.heroes){
  if(h.ground&&h.x>=330&&h.x<635&&m.stairs){
   const step=Math.min(Math.floor(m.stairs),Math.max(0,Math.floor((h.x-330)/30)+1));
   const y=750-18*step;
   if(h.y>=y&&h.y-y<=20)h.y=y;
   if(h.x>600&&h.y===588)h.y=570;
  }
 }
}
function gardens(s,a,input,dt){
 const m=s.machine,[prince,egg,worker]=s.heroes;
 if(!m.latch&&Math.abs(prince.x-678)<76&&prince.y<415){m.latch=true;prince.tool=.36}
 if(a===egg&&a.form===1){
  if(input.sword||input.jump)egg.roll=true;
  if(input.action)egg.roll=false;
  if(egg.roll){
   egg.moveX=dt*330*(Number(!!input.right)-Number(!!input.left));
   egg.spin=(egg.spin||0)+egg.moveX/22;
   if(m.latch&&egg.x>=460&&egg.x<590&&egg.moveX>0)m.wound=true;
  }
 }
 if(m.wound)m.roll=rise(m.roll,dt*1.5);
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
 if(a===gun&&gun.form===0){
  if(input.jump&&!m.charged)gun.catch=1.25;
  if(input.action&&m.charged&&!m.shot){
   m.charged=false;m.shot=gun.x+36;m.shotY=gun.y+4;gun.tool=.32;gun.face=1;
  }
 }
 gun.catch=Math.max(0,(gun.catch||0)-dt);
 if(a===blade&&a.form===1&&(input.sword||input.jump||input.action)&&!blade.tool){
  blade.tool=.56;blade.face=1;
 }
 if(!m.heat&&!m.charged){
  m.pulse+=dt*254;
  if(m.pulse>740)m.pulse=0;
  if(gun.catch&&Math.abs(340+m.pulse-gun.x)<30&&gun.y===750){
   m.charged=true;gun.catch=0;m.pulse=0;
  }
 }
 if(m.shot){
  m.shot+=dt*322;
  if(m.reflected)m.shotY=754-288*(m.shot-m.impact)/(1180-m.impact);
  else if(blade.tool&&Math.abs(m.shot-blade.x)<56&&Math.abs(blade.x-904)<84){
   m.reflected=true;m.impact=m.shot;
  }
  if(m.reflected&&m.shot>=1160){m.heat=.001;m.shot=0;m.reflected=false}
  else if(m.shot>1230){m.shot=0;m.reflected=false}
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
 prepareMotion(s,{...input,action:false,jump:a.form<0||i===1?input.jump:a.id===0&&input.action&&i===0},dt);
 if(a.form===2){
  if(input.jump&&a.ground){a.vy=-398;a.ground=false}
  if(input.action)a.moveX=a.vx=0;
 }
 if(i===0)tide(s,a,input,dt);
 if(i===1)gardens(s,a,input,dt);
 if(i===2)cathedral(s,a,input,dt);
 const complete=[m.drain===1,m.flower,m.cut===1][i];
 if(complete)m.gate=rise(m.gate,dt*1.25);
 const wall=i===0?1050:i===1?1370:1230;
 integrateMotion(s,echoSurfaces(s),[{x:wall,w:88,top:0,on:i===0?m.tow<1:i===2?m.cut<1:m.gate<.9},{x:1450,w:120,top:0,on:m.gate<.9}],dt);
 for(const h of s.heroes){
  const row=orchardRows[Math.round((h.y+22)/2)];
  const form=row&&h.x>=row[1]&&h.x<row[2]?h.id:-1;
  if(form!==h.form){
   h.form=form;h.changed=s.time;h.roll=false;
   h.shield=h.id===2&&form<0;h.shieldUp=false;
  }
 }
 if(m.building&&m.stairs<9||m.draining&&m.drain<1||m.bashing&&m.cut<1)worker.tool=.56-s.time%.56;
 s.power=m.gate===1;
 s.won=s.power&&s.heroes.every(h=>h.x>=1516&&h.ground&&h.form<0);
}
