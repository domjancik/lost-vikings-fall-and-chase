import {FREIGHT_ART} from '../levels/freight/art-layout.js';

// Keep the wheel centres aligned with the trolley's scaled deck origin.
const axles=FREIGHT_ART.cart.wheels.map(([x])=>2*(x-FREIGHT_ART.cart.deck[0]));

// One observer snapshot per simulation. Copy coordinates because the mechanisms
// are integrated in place. Short pulses renew sustained voices during travel.
export function machineDetails(s,old,add){
 const g=s.machine,room=s.level.mechanic;
 function pulse(key,interval){
  if(s.time<old[key])return false;
  old[key]=s.time+interval;
  return true;
 }
 if(room==='momentum'||room==='clockwork'){
  const b=g.ball??g.wheel;
  if(old.x!==undefined&&(b.x!==old.x||b.y!==old.wheelY)){
   if((b.mode==='rolling'||b.mode==='cradle')&&pulse('roll',.19)){
    const speed=Math.min(1,Math.abs(b.v)/(g.ball?170:540));
    add('cart',b.x,.44+.43*speed,.65+.6*speed);
   }else if((b.mode==='return'||b.mode==='recall')&&pulse('return',.2)){
    add('floatMove',b.x,.68);
   }
  }
  if(room==='clockwork'){
   if(b.mode==='loading'&&old.load<.12&&b.load>=.12)add('shutterOpen',b.x,.24,1.3);
   if(old.y!==undefined&&old.y!==g.counter.y&&!g.exitLatched&&pulse('counter',1.05))
    add('chain',g.counter.x,.22,g.counter.y>old.y?.8:1.06);
   old.y=g.counter.y;
   old.load=b.load;
  }
  old.wheelY=b.y;
  old.x=b.x;
 }else if(room==='freight'){
  // Each wheel crosses the structural rail joints in either direction.
  for(const joint of [1020,1190,1360,1530]){
   for(const dx of axles){
    if(old.x!==undefined&&(old.x+dx<joint)!==(g.cart.x+dx<joint))
     add('magnetGrab',joint,.19,dx===axles[0]?.8:.95);
   }
  }
  // Let the paired burners finish firing before the cinders settle.
  const phase=g.heatClock%5.8;
  if(g.cellInstalled&&!g.safety&&g.purge<.95&&old.phase<1.1&&phase>=1.1)
   add('embers',2440,.32,1.15);
  old.phase=phase;
  old.x=g.cart.x;
 }else if(room==='warden'){
  const age=s.time-g.disabledAt;
  if(g.disabled){
   for(const at of [1.82,2.69,4.14]){
    if(old.age<at&&age>=at)add('lens',1724,.16-.02*at,1.6-.1*at);
   }
  }
  old.age=age;
 }else if(room==='orbit'){
  const k=g.hook;
  if(k.plateId!=null&&old.plate===k.plateId&&(old.x!==k.x||old.y!==k.y)&&pulse('strain',1.65))
   add('hallCreak',k.x,.18,k.y<old.y?1.2:1);
  old.plate=k.plateId;
  old.x=k.x;
  old.y=k.y;
 }else if(room==='lode'){
  if(!g.banked&&g.ballastTravel>old.travel&&pulse('scrape',.39))
   add('sewerValve',2860+g.ballastTravel,.27,1.25);
  old.travel=g.ballastTravel;
 }else if(room==='cycle'){
  const c=g.carrier;
  if(old.x!==undefined&&c.v>0&&(old.x!==c.x||old.y!==c.y)){
   const load=s.heroes.filter(h=>h.ground&&h.support===c.support).length;
   if(load&&pulse('rumble',.2))add('floatMove',c.x+c.w/2,.34+.13*load,.8+.34*c.v/180);
  }
  old.x=c.x;
  old.y=c.y;
 }
}
