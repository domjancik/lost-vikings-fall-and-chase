// Every visible rung repeats after 26 world units. Advancing by height
// keeps a waiting climber still and retraces the same hands on reversal.
export function rungFrame(h,sole,count=4){
 const depth=sole-(h.rungOrigin??0)-10;
 const key=Math.round(depth*count/52);
 return ((key%count)+count)%count;
}

export function stride(h,length,count){
 // Movement integrates one walk unit per nine world units travelled.
 return Math.floor((h.walk||0)*9*count/length)%count;
}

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
 if(h.id!==0&&h.land>.065)return {action:'land',frame:h.id*4};
 return Math.abs(h.vx)>4?{action:'walk',frame:stride(h,[116,124,110][h.id],8)}:{action:'idle',frame:0};
}
