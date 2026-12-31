// Every visible rung repeats after 26 world units. Advancing by height
// keeps a waiting climber still and retraces the same hands on reversal.
export function guestReach(h,sole,count=4){
 const origin=h.rungOrigin??0;
 const key=Math.round((sole-origin-10)*count/52);
 return {frame:((key%count)+count)%count,
  sole:Math.min(h.rungBottom??Infinity,Math.max(origin,origin+10+2*Math.floor(key*26/count)))};
}
export const rungFrame=(h,sole,count=4)=>guestReach(h,sole,count).frame;

export function registerGuestClimb(p){
 const sole=p.y+44;
 // At the landing the ladder ends below the feet. Keep the simulation's
 // grip for reversing down, but show a planted stance above the opening.
 if(sole<=p.rungOrigin+1){
  p.y=p.rungOrigin-44;
  p.climbing=false;p.ground=true;p.land=0;
 }else p.y=guestReach(p,sole,p.form===2?8:4).sole-44;
}

// Ascend in descending height-key order. Alternate the leading shoulder
// on the second pull; the sheet has all eight drawings facing the same rail.
export function workerReach(key){
 const column=[0,5,3,7,6,1,2,4][key];
 return {column,face:key>0&&key<=4?-1:1,
  pivot:[18,18,16,15,15,14,13,13][column],base:column===3?36:37};
}

export function stride(h,length,count){
 // Movement integrates one walk unit per nine world units travelled.
 return Math.floor(Math.max(0,(h.walk||0)-(h.stepStart||0))*9*count/length)%count;
}

// One cycle is two footfalls. The supporting foot travels 6 (Prince)
// or 3 (worker) native pixels per drawing, at 2 world units per pixel.
export const strideKey=(h,worker)=>stride(h,worker?48:96,8);

export function guestPose(h){
 if(h.climbing)return {action:'climb',frame:rungFrame(h,h.y+44,h.id===2?8:4)};
 if(h.id===2&&h.float)return {action:'float',frame:14+Math.floor((h.animTime||0)*4)%2};
 const remaining=h.id===1?h.slash:h.tool;
 if(remaining>0)return {action:'strike',frame:Math.max(0,Math.min(7,Math.floor((.56-remaining)*14.28)))};
 if(!h.ground){
  if(h.id===0)return {action:'tumble',frame:Math.floor((h.airTime||0)*10)%8};
  return {action:'jump',frame:h.id*4+(h.vy<-100?1:h.vy<110?2:3)};
 }
 if(h.id===2&&h.block)return {action:'block',frame:12+Number((h.animTime||0)%2>1.65)};
 if(h.id!==0&&h.land>.04)return {action:'land',frame:h.id*4};
 if(Math.abs(h.vx||0)<=4)return {action:'idle',frame:0};
 // The egg travels four native pixels per loaded boot. Start on
 // the first transfer of weight. Standing is a separate drawing.
 if(h.id===0)return {action:'walk',frame:(stride(h,64,8)+1)%8};
 if(h.id===2)return {action:'walk',frame:strideKey(h,true)};
 const phase=stride(h,96,8);
 return {action:'walk',frame:[2,1,3,4,6,5,7,0][phase]};
}
