// Wall-clock cadence only. Never reduce simulation or input frequency.
export let qualityTier=0;
export function frameBudget(){
 let last,span=0,frames=0,slow=0,fast=0,tier=0,fps=0;
 return function sample(now,playing=true){
  const dt=now-last;
  last=now;
  if(!playing||!Number.isFinite(dt)||dt<=0||dt>1000){
   span=frames=slow=fast=0;
   return;
  }
  frames++;
  span+=dt;
  if(span<1000)return;
  fps=1000*frames/span;
  slow=fps<29.95?slow+1:0;
  fast=fps>=40?fast+1:0;
  if(slow>=2||fast>=8){
   tier=Math.max(0,Math.min(2,tier+(slow>=2?1:-1)));
   slow=fast=0;
  }
  qualityTier=tier;
  span=frames=0;
  return {tier,fps:Math.round(fps)};
 };
}
