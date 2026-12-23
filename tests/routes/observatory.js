import {createState,step} from '../../src/core/engine.js';

export function observatoryRun(hz=120){
 const state=createState(17,'cycle'),commands=[],milestones=[];
 const [erik,baleog,olaf]=state.heroes,m=state.machine;
 function tick(id,input={}){
  state.active=id;
  commands.push({id,...input});
  step(state,input,1/hz);
  if(state.failed)throw Error('Crew lost at '+state.time);
 }
 function hold(id,input,seconds){
  for(let i=0;i<Math.round(seconds*hz);i++)tick(id,input);
 }
 function until(id,input,done,seconds=12){
  for(let i=0;i<seconds*hz;i++){
   if(done()||state.won)return;
   tick(id,input);
  }
  const {x,y,vx,vy,form,ground}=state.heroes[id];
  throw Error('Timeout after '+milestones.at(-1)?.name+' '+JSON.stringify({id,input,x,y,vx,vy,form,ground,lens:m.lens,small:baleog.small}));
 }
 function right(id,x){
  until(id,{right:true},()=>state.heroes[id].x>=x);
  until(id,{},()=>state.heroes[id].vx===0);
 }
 function mark(name){milestones.push({name,frame:commands.length})}
 function stageRock(){
  right(1,1644);
  until(1,{up:true},()=>baleog.form===1);
  hold(1,{},.2);
  mark('rock');
 }
 function liftLens(){
  right(2,818);
  until(2,{up:true},()=>olaf.form===2);
  right(2,1110);
  mark('lens');
 }
 function sight(){
  right(0,350);
  tick(0,{jump:true});
  until(0,{altHeld:true},()=>erik.y===338);
  hold(0,{right:true},.46);
  tick(0);
  mark('sight');
 }
 mark('start');
 return {state,commands,milestones,tick,hold,until,right,mark,stageRock,liftLens,sight};
}

export function simulateObservatoryRoute(hz=120){
 const run=observatoryRun(hz);
 const {state,tick,until,right,mark,stageRock,liftLens,sight}=run;
 const [erik,baleog]=state.heroes,m=state.machine;
 stageRock();
 liftLens();
 sight();
 tick(0,{jump:true});
 until(0,{},()=>m.shots.some(p=>p.x>448));
 mark('bolt');
 until(0,{},()=>m.shots.some(p=>p.x>1100));
 mark('flight');
 until(0,{},()=>baleog.small);
 run.hold(0,{},.36);
 mark('hit');
 right(1,1990);
 until(1,{},()=>m.hatch===1);
 mark('hatch');
 until(1,{left:true},()=>baleog.form===1);
 run.hold(1,{},.22);
 mark('returning');
 until(1,{},()=>!baleog.small);
 run.hold(1,{},.12);
 mark('joined');
 until(1,{down:true},()=>baleog.y===1496);
 right(1,2400);
 run.hold(0,{right:true},.46);
 until(0,{altHeld:true},()=>erik.ground);
 right(2,1324);
 mark('return');
 right(0,1330);
 until(0,{up:true},()=>erik.form===0&&erik.y<1220);
 run.hold(0,{right:true},.92);
 tick(0);
 until(0,{altHeld:true},()=>erik.y<340);
 mark('launch');
 until(0,{right:true},()=>erik.ground);
 if(!m.struck){
  tick(0,{jump:true,right:true});
  until(0,{right:true},()=>erik.x>=1580);
  until(0,{},()=>m.struck);
 }
 mark('bell');
 run.hold(0,{},.78);
 mark('opening');
 run.hold(0,{},.85);
 mark('open');
 tick(2,{jump:true});
 until(2,{},()=>state.heroes[2].y===1496);
 until(0,{left:true},()=>erik.x<1440);
 until(0,{},()=>erik.y===1496);
 right(0,2730);
 right(1,2780);
 right(2,2710);
 mark('exit');
 return {state,commands:run.commands,milestones:run.milestones};
}
