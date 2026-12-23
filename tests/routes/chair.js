import {createState,step} from '../../src/core/engine.js';

export function chairRun(hz=120){
 const state=createState(20,'cycle'),commands=[],milestones=[];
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
 right(2,1492);mark('knock');tick(2,{interact:true});hold(2,{},1.5);mark('rise');
 hold(2,{},2);mark('empty');
 function climb(id){
  right(id,829);until(id,{up:true},()=>state.heroes[id].y===906);
 }
 climb(1);right(1,934);mark('archer');
 climb(0);until(0,{right:true},()=>erik.x>=995);
 tick(0,{right:true,jump:true});right(0,1160);hold(0,{},1.5);mark('lower');
 until(0,{},()=>m.miss>0);mark('miss');
 tick(2,{jump:true});hold(2,{},.8);mark('brace');
 until(2,{},()=>m.cover===1);mark('catch');
 tick(1,{action:true});hold(1,{},.46);mark('arrow');
 until(1,{},()=>m.phase==='free');hold(1,{},.6);mark('release');
 tick(2,{action:true});hold(2,{},2);mark('question');hold(2,{},1.4);mark('rest');
 tick(2,{interact:true});hold(2,{},.6);mark('help');
 right(2,2640);right(1,2760);right(0,2180);mark('walk');
 until(0,{right:true},()=>erik.x>=2700||m.phase==='dawn');
 until(0,{},()=>m.phase==='dawn');hold(0,{},2.5);mark('ascent');
 hold(0,{},4);mark('world');hold(0,{},6.5);mark('sleep');
 hold(0,{},3.5);mark('finish');
 return {state,commands,milestones};
}
