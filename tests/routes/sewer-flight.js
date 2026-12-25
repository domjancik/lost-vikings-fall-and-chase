import {simulateSewerRoute} from './sewer-route125.js';

// Branch from the normal three-hero playthrough at the open inspection hatch.
// Preserve the bag selections normally made between ticks by the player.
export function sewerApproach(hz){
 const {commands,milestones}=simulateSewerRoute(hz);
 const end=milestones.find(m=>m.name==='inspection-open').commandCount;
 const slots=[2,1,0];
 return commands.slice(0,end).map(c=>c.item?{...c,slot:slots.shift()}:c);
}
export function lampInput(s,n,hz,refocus=false){
 // The gameplay captures refocus to expose the wall and the committed bite.
 if(refocus&&n===Math.round(1.3*hz))return {id:0,item:true,slot:0};
 if(n===5*hz)return {id:0,item:!refocus,slot:0,left:true};
 if(refocus&&n===10*hz)return {id:0,right:true};
 if(n<2*hz&&s.heroes[0].x<2008)return {id:0,right:true,item:n===0,slot:0};
 return {id:0};
}
