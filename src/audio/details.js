import {machineDetails} from './machine-details.js';
import {waterDetails} from './water-details.js';
import {lateDetails} from './late-details.js';
import {footMaterial} from './materials.js';

const submerged=new Set(['land','step','impact','sword','shieldHit','shieldRaise','shieldLower','bow','bash']);
const air={nightshift:'sewerHiss',clockwork:'hallCreak',orchard:'jump',suncrane:'jump',echo:'sewerHiss',freight:'embers'};
const threatened=new Set(['lowAir','sewerClaw','wardenCharge','wardenDrop','laserCharge','steamCharge','debrisWarning','inspectorAim','death']);
const surfaceHit={plank:'hallWood',iron:'reflect',boot:'dirtR',dirt:'dirtL'};

// Keep optional detail voices separate from the simulation and from warnings.
// Observe every frame even when muted so a skipped crossing cannot fire later.
export function createDetails(){
 let state,roomState,previous,nextAir,nextGlide,quietUntil;
 return (s,cues)=>{
  const room=s.level.mechanic,g=s.machine,t=s.time;
  if(state!==s){
   state=s;roomState={};previous=[];nextAir=t+7;nextGlide=quietUntil=0;
  }
  const extra=[];
  function add(name,x,volume=1,pitch=1,id=0){
   if(Number.isFinite(x)&&volume>0&&pitch>0)
    extra.push({name,x,volume,pitch,id,detail:true});
  }
  waterDetails(s,roomState,add);
  machineDetails(s,roomState,add);
  lateDetails(s,roomState,add);
  const olaf=s.heroes[2];
  if(olaf.shieldUp&&!olaf.ground&&!olaf.climbing&&!olaf.underwater&&olaf.vy>=90&&t>=nextGlide){
   add('glide',olaf.x,.55,.88+Math.abs(olaf.vx)/660,2);
   nextGlide=t+.18;
  }
  for(const h of s.heroes){
   const old=previous[h.id];
   if(old&&old.support!==2&&h.support===2){
    add('hallCreak',h.x,.4,h.id===1?.78:1.03,h.id);
    add('hallWood',h.x,.27,.9,h.id);
   }
   if(old&&old.slot!==h.itemSlot&&h.inventory[h.itemSlot])add('bag',h.x,.52,1.3,h.id);
   previous[h.id]={support:h.support,slot:h.itemSlot};
  }
  if(room==='alehall'&&g.pushing&&Math.abs(g.cart.x-(roomState.hoop??g.cart.x))>=76){
   add('chain',g.cart.x,.24,1.24);roomState.hoop=g.cart.x;
  }
  if(room==='alehall'&&!g.pushing)roomState.hoop=g.cart.x;
  if(t>=nextAir&&air[room]){
   const h=s.heroes[s.active];
   add(air[room],h.x+(Math.floor(t)%2?360:-360),.12,.65+.08*(Math.floor(t)%4));
   nextAir=t+9+Math.floor(t)%5;
  }
  for(const e of cues){
   const h=s.heroes[e.id];
   if(threatened.has(e.name))quietUntil=t+1;
   if(h?.underwater&&submerged.has(e.name))e.submerged=true;
   if(e.name==='form'&&h)add('jump',h.x,.32,h.vx<0?.72:1.31,h.id);
   if(e.name==='pickup'&&h){
    const type=e.item||'';
    if(/lens|lamp|glass/i.test(type))add('lens',h.x,.33,1.14,h.id);
    else if(!/key/i.test(type))add('bag',h.x,.72,1,h.id);
   }
   if(e.name==='hallWood'&&room==='nursery')e.pitch=.9+.045*(g.steps%5);
   if(e.name==='cupLand'||e.name==='hallCups')e.pitch=.91+(e.id%4)*.055;
   if(e.name==='impact'&&e.arrow){
    const surface=footMaterial(s,{x:e.x,y:e.y});
    if(surfaceHit[surface])add(surfaceHit[surface],e.x,.35,1.08);
   }
  }
  if(t>=quietUntil&&!s.failed&&!s.won)for(const e of extra){
   if(!cues.some(c=>c.name===e.name&&c.id===e.id))cues.push(e);
  }
 };
}
