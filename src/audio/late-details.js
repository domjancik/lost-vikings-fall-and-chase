import {scoop} from '../levels/orchard/campaign.js';
import {cupImpact,setDownAt,homeOffset,seat} from '../levels/chair/campaign.js';

// Keep small accents tied to the moving part. Nightshift's travel texture
// already follows current speed in materials.js.
export function lateDetails(s,old,add){
 const m=s.machine,room=s.level.mechanic;
 if(room==='orchard'){
  for(const [i,full] of m.filled.entries()){
   if(old.filled&&full!==old.filled[i]){
    const {x}=scoop(m,i);
    if(full)add('sewerSplash',x,.16,1.35+.06*(i%3));
    else add('wetL',x,.85,.86+.05*(i%3));
   }
  }
  old.filled=m.filled.slice();
 }
 if(room==='nursery'){
  // The feeder drops a staggered stack. Accent the first and last contacts.
  const age=s.time-m.unloadAt;
  if(m.bricks&&old.unloadAt===m.unloadAt){
   if(old.age<.25&&age>=.25)add('hallWood',296,.33,.87);
   const last=.25+(m.bricks-1)*.032;
   if(m.bricks>1&&old.age<last&&age>=last)add('hallWood',322,.26,1.19);
  }
  old.unloadAt=m.unloadAt;old.age=age;
 }
 if(room==='echo'&&s.level.echo===1){
  const h=s.heroes[2],gust=h.float&&h.x>1390&&h.x<1810&&h.y<544;
  if(gust&&old.gust===false)add('jump',h.x,.39,.66,2);
  old.gust=!!gust;
  if(m.spikes&&m.spikes!==old.spikes&&(!old.spikes||m.spikes-old.spikes>.52))add('chain',3200,.65,1.32);
  if(m.unlocked&&!old.unlocked)add('gateStop',3290,.84,1.1);
  if(m.ride!==old.ride&&(m.ride===0||m.ride===1))add('lever',3660,.66,.87);
  old.spikes=m.spikes;old.ride=m.ride;old.unlocked=m.unlocked;
 }
 if(room==='echo'&&s.level.echo===2){
  // Leave the fracture impact clear before the fragments settle.
  if(m.cut===1&&old.cut<1&&m.heat)old.settle=s.time+.38;
  if(s.time>=old.settle){
   if(m.cut===1&&m.heat)add('dirtR',1272,.62,.74);
   delete old.settle;
  }
  old.cut=m.cut;
 }
 if(room==='observatory'){
  const h=s.heroes[0],turn=h.form===0&&h.steering&&!h.thrust;
  if(turn&&old.turn===false&&h.angle!==old.angle)add('pump',h.x,.17,1.78);
  old.turn=!!turn;old.angle=h.angle;
 }
 if(room==='suncrane'){
  // The articulated wing rotates with sin(lift * 5π) after transfer.
  for(const beat of [.2,.6])if(old.lift<beat&&m.lift>=beat)add('cupThrow',2524,.29,.75);
  old.lift=m.lift;
 }
 if(room==='chair'&&m.phase==='free'){
  if(old.drop<cupImpact&&m.age>=cupImpact)add('cupLand',seat-104,.42,.8);
  old.drop=m.age;
 }
 if(room==='chair'&&m.phase==='dawn'){
  if(old.age<setDownAt&&m.age>=setDownAt)add('cupLand',2464-homeOffset,.23,.92);
  old.age=m.age;
 }
}
