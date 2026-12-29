import {createState,step} from '../core/engine.js';

// Stable room IDs, seconds into a verified 120 Hz solution. Loading a stage
// replays the simulation so items, latches, moving hazards and allies agree.
export const stages={
 11:[[6,'Beer delivery'],[18,'Hearth'],[30,'Loft key'],[40,'Back room']],
 10:[[6,'Lamp supplies'],[18,'First valve'],[36,'Lurker'],[54,'Outlet hoist']],
 4:[[12,'Surface'],[30,'Lower well'],[48,'Regulator'],[72,'Draining the bay']],
 2:[[21,'Push the flywheel'],[26,'Sword junction'],[30,'Ride the ball'],[34,'Dragon and laser'],[36,'Laser crossing'],[42,'Service lift']],
 3:[[6,'Watchtower'],[24,'Suspended gear'],[42,'Gear launch'],[54,'Drive the lift'],[78,'Release pin']],
 7:[[11,'High repairer'],[12,'First riser'],[18,'Inspectors'],[30,'Freight crossing'],[60,'Upper vent'],[72,'Roof barrage']],
 5:[[15,'Firing position'],[27,'Hold the foot'],[54,'Spring approach'],[66,'Armour latch'],[78,'Lift cart']],
 8:[[15,'Push the carrier'],[30,'Orbit targets'],[54,'Ceiling walk'],[72,'Second field'],[84,'Crane']],
 9:[[6,'Stator climb'],[30,'Recovery ladder'],[36.5,'Shoulder shot'],[41.5,'Winding'],[43.15,'Twin repairers'],[43.6,'Brake repair'],[46,'Hinged rail'],[69.8,'Ballast'],[74.9,'Counterweight lift']],
 13:[[6,'Sluice landing'],[12,'Wheel approach'],[15,'Scoop ascent'],[30,'Gate approach'],[39,'Exposed knot']],
 21:[[12,'Casting line'],[32,'Return pit'],[66,'Aim the well'],[93,'Hoist'],[121,'Freight car'],[123,'Snared winch'],[124.6,'Release jump'],[125.4,'Ejection'],[139,'Cam crossing']],
 14:[[9,'Hook rings'],[18,'Ferry'],[24,'Far bank'],[36,'Gate']],
 15:[[12,'Far gate'],[36,'Garden steps'],[71,'Moving beds'],[75,'Glide'],[86,'Castle approach'],[92,'Spike plates'],[94,'Hanging latch'],[99,'Roof lift']],
 16:[[6,'First crossing'],[18,'Cathedral floor'],[30,'Far gallery']],
 17:[[12,'Projector'],[24,'Upper field'],[36,'Launch'],[54,'Return flight']],
 18:[[6,'Scaffolding'],[16,'Organ stop'],[24,'Runner wheel'],[27,'Loading bay'],[34,'Crane'],[41,'Choir']],
 19:[[9,'Spark chamber'],[15,'Upper conductors'],[30,'Switch gallery'],[42,'Energy network'],[54,'Return well']],
 20:[[9,'The knock'],[15,'First volley'],[42,'Hoist'],[60,'Spark circuit'],[84,'Release'],[102,'Walk together'],[140,'Horizon'],[155,'Homeward']]
};

export async function seekStage(id,seconds,progress){
 const {default:routes}=await import('./debug-routes.js');
 const commands=routes[id],total=commands.reduce((sum,c)=>sum+c[0],0);
 const preview=seconds==='exit';
 // Include the actual approach, collapse or current before the exit.
 const lead=({11:11,10:7,20:32})[id]??2;
 const target=preview?total-lead*120:Math.round(seconds*120);
 if(!(target>0&&target<total))throw Error('Invalid stage');
 const state=createState(id,'cycle');
 let run=0,left=commands[0][0],time=performance.now();
 function next(){
  const [,actor,slot,keys]=commands[run];
  state.active=actor;
  state.heroes[actor].itemSlot=slot;
  if(!--left)left=commands[++run]?.[0];
  return {...keys};
 }
 for(let tick=0;tick<target;tick++){
  step(state,next(),1/120);
  if(state.won||state.failed)throw Error('Stage replay drift');
  if(tick%120===0&&performance.now()-time>12){
   if(progress?.(tick/target)===false)return null;
   await new Promise(resolve=>setTimeout(resolve,0));
   time=performance.now();
  }
 }
 return {state,seconds:target/120,preview:preview?()=>run<commands.length?next():null:null};
}
