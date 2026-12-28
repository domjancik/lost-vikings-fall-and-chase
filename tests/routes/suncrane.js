import {createState,step} from '../../src/core/engine.js';

export function sunRun(hz=120){
 const state=createState(18,'cycle'),commands=[],milestones=[];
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
 function until(id,input,done,seconds=22){
  for(let i=0;i<seconds*hz;i++){
   if(done()||state.won)return;
   tick(id,input);
  }
  const {x,y,vx,vy,form,ground}=state.heroes[id];
  throw Error('Timeout after '+milestones.at(-1)?.name+' '+JSON.stringify({id,input,x,y,vx,vy,form,ground,m}));
 }
 function right(id,x){
  until(id,{right:true},()=>state.heroes[id].x>=x);
  until(id,{},()=>state.heroes[id].vx===0);
 }
 function mark(name){milestones.push({name,frame:commands.length})}
 mark('start');
 right(1,318);
 until(1,{up:true},()=>baleog.y<=796);
 right(1,366);
 mark('gallery');
 tick(1,{action:true});
 hold(1,{},2.34);mark('miss');hold(1,{},.24);mark('shards');hold(1,{},.48);mark('recast');hold(1,{},1.72);
 if(m.spirit!=='bound')throw Error('Miss cannot reset');
 until(2,{right:true},()=>m.blocked);
 mark('organ');
 right(0,314);
 until(0,{up:true},()=>erik.y<=796);
 until(0,{right:true},()=>erik.x>=422);
 tick(0,{jump:true,right:true});
 until(0,{right:true},()=>erik.x>=594);
 until(0,{},()=>erik.vx===0);
 until(0,{up:true},()=>erik.y<=356);
 until(0,{right:true},()=>m.runner);
 mark('drum');
 hold(0,{right:true},1);
 mark('clearance');
 until(2,{right:true},()=>m.x>=1320);
 mark('catch');
 tick(1,{action:true});
 until(1,{},()=>m.spirit==='falling');hold(1,{},.36);mark('falling');
 until(1,{},()=>m.spirit==='caught');
 mark('spark');
 hold(2,{right:true},4.6);
 mark('stop');
 hold(0,{right:true},1.2);
 mark('wind');
 hold(0,{left:true},.6);
 hold(0,{right:true},3);
 mark('high');
 until(2,{right:true},()=>m.x>=1960);mark('boundary');
 until(2,{right:true},()=>m.spirit==='docking');
 hold(2,{},.72);mark('cross');hold(2,{},.74);
 mark('home');
 hold(2,{},.36);mark('choir');hold(2,{},1.29);
 mark('gate');
 hold(2,{},2.04);mark('answer');hold(2,{},.26);
 right(2,2880);
 right(1,2820);
 tick(0,{jump:true,right:true});
 right(0,2940);
 mark('finish');
 return {state,commands,milestones};
}
