import {createState,step} from '../../src/core/engine.js';

export function nightRun(hz=120){
 const state=createState(19,'cycle'),commands=[],milestones=[];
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
 right(2,438);hold(2,{},.88);mark('press');tick(2,{interact:true});
 right(2,830);tick(2,{item:true});mark('preview');
 tick(2,{});tick(2,{item:true});hold(2,{},2.4);mark('fuse');
 hold(2,{},2.78);mark('blast');
 until(2,{right:true},()=>m.spark.x===1190);mark('motor');tick(2,{interact:true});mark('shutter');
 until(2,{up:true},()=>m.spark.y===330);
 until(2,{right:true},()=>m.spark.x===1390);mark('break');
 tick(2,{jump:true,right:true});hold(2,{right:true},.24);hold(2,{},.9);
 if(m.spark.x!==1370)throw Error('Missing return');
 tick(2,{jump:true,right:true});hold(2,{right:true},.42);mark('arc');
 until(2,{right:true},()=>m.spark.x===1768);mark('roof');
 until(2,{down:true},()=>m.spark.y===650);
 until(2,{right:true},()=>m.spark.x===1964);mark('wait');
 function climb(id){
  right(id,1432);until(id,{up:true},()=>state.heroes[id].y===906);
 }
 climb(1);right(1,1494);tick(1,{action:true});hold(1,{},1.35);mark('loose');
 climb(0);until(0,{right:true},()=>erik.x>=1560);
 tick(0,{right:true,jump:true});right(0,1750);
 hold(0,{},.36);mark('aboard');
 hold(2,{left:true},.8);tick(2,{interact:true});
 hold(2,{up:true},.8);mark('lifting');
 hold(2,{},.12);hold(2,{down:true},.34);mark('lowering');
 hold(2,{},.12);
 until(2,{up:true},()=>m.lift===1);hold(2,{},.1);mark('spring');
 tick(1,{action:true});hold(1,{},1.48);mark('swing');
 hold(1,{},.8);mark('latched');
 until(2,{right:true},()=>m.spark.x>=2220);mark('bridge');
 until(2,{right:true},()=>m.spark.x===2780);
 mark('supply');tick(2,{interact:true});hold(2,{},.35);mark('switching');
 hold(2,{},.5);mark('quiet');
 until(2,{down:true},()=>m.build>.28);mark('return');
 hold(2,{},.5);mark('body');hold(2,{},1.5);mark('reunited');
 right(2,3190);right(1,3240);right(0,3280);mark('finish');
 return {state,commands,milestones};
}
