import {junction,east,upperGap,lowerGap,relayPhase} from '../../src/levels/chair/campaign.js';
import {period} from '../../src/levels/chair/volley.js';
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
 until(2,{},()=>m.bottom>=1100);mark('approach');
 until(2,{},()=>m.cover===1);mark('dock');
 function sight(phase){until(1,{},()=>Math.abs(m.patrol%period-phase)<.022)}
 hold(1,{},3);sight(2.37);mark('closing');
 tick(1,{action:true});until(1,{},()=>m.catches.some(Boolean));mark('blocked');
 hold(1,{},.1);mark('catch');hold(1,{},.24);mark('charged');
 hold(1,{},.3);mark('reversing');hold(1,{},.1);mark('returned');
 until(1,{},()=>state.shots.some(p=>p.kind==='bolt'&&p.x<baleog.x+108));mark('reply');
 tick(1,{sword:true});until(1,{},()=>m.parry);mark('parry');
 hold(1,{},.42);sight(.92);mark('aim');
 tick(1,{action:true});hold(1,{},.46);mark('arrow');
 until(1,{},()=>m.hits===1);const flight=Math.round(.78*hz);
 for(let i=0;i<flight;i++)tick(1);mark('dispatch');
 for(let i=flight;i<Math.round(1.36*hz);i++)tick(1);mark('printing');
 hold(1,{},.46);mark('coil');
 until(1,{},()=>m.repair===1);hold(1,{},.45);mark('rebuilt');
 right(2,1764);mark('charger');tick(2,{interact:true});
 until(2,{right:true},()=>olaf.x>=1860);mark('boundary');right(2,1970);tick(2,{item:true});mark('intake');
 tick(2,{});tick(2,{item:true});hold(2,{},2.46);mark('fuse');
 hold(2,{},2.68);mark('energy');hold(2,{},.28);mark('collapse');hold(2,{},.4);mark('ignition');
 until(2,{up:true},()=>m.spark.y===junction);mark('inlet');
 until(2,{right:true},()=>m.spark.x===2220);mark('switch');
 until(2,{right:true},()=>m.spark.x===lowerGap[0]);mark('lowerLip');
 tick(2,{right:true,jump:true});hold(2,{right:true},.35);mark('lowerArc');
 until(2,{right:true},()=>m.spark.x===east);mark('foot');
 const phase=()=>relayPhase(m,state.time);
 until(2,{},()=>phase().crush);mark('pressShut');
 until(2,{up:true},()=>m.pistonReturn);mark('recoil');
 until(2,{},()=>!m.pistonReturn);mark('grounded');
 until(2,{right:true},()=>m.spark.x===east);
 until(2,{},()=>!phase().warning&&!phase().jaws);
 until(2,{up:true},()=>m.spark.y<780);mark('winding');
 until(2,{up:true},()=>m.spark.y===648);mark('summit');
 until(2,{left:true},()=>m.spark.x===upperGap[1]);mark('highLip');
 until(2,{},()=>phase().hot);mark('pulse');
 tick(2,{left:true,jump:true});until(2,{left:true},()=>m.spark.repelled);mark('short');
 until(2,{},()=>!m.spark.flight);mark('repelledArc');
 until(2,{left:true},()=>m.spark.x===upperGap[1]);
 until(2,{},()=>!phase().charge);
 tick(2,{left:true,jump:true});hold(2,{left:true},.38);mark('highArc');
 until(2,{left:true},()=>m.spark.x===2220);mark('wire');
 until(2,{left:true},()=>m.spark.x===2060);hold(2,{},.16);mark('clamp');
 tick(2,{left:true,jump:true});hold(2,{left:true},.43);mark('arc');
 until(2,{left:true},()=>m.spark.x===1740);mark('fork');
 tick(2,{interact:true});hold(2,{},.3);mark('falling');hold(2,{},.5);mark('divert');
 hold(2,{},8.6);mark('bypass');
 hold(2,{},2.4);mark('joining');
 until(2,{},()=>!m.divert&&!m.feed);mark('reset');
 tick(2,{interact:true});hold(2,{},.3);mark('recut');hold(2,{},.5);
 mark('jack');tick(0,{jump:true});until(0,{},()=>m.crushed);mark('impact');
 until(0,{},()=>m.docked);mark('seated');
 until(1,{},()=>m.lock>1.6);mark('warning');
 until(1,{},()=>state.shots.some(p=>p.kind==='bolt'&&p.x<baleog.x+100));
 tick(1,{sword:true});hold(1,{},.42);mark('repelled');
 sight(.92);tick(1,{action:true});hold(1,{},.6);mark('second');
 until(1,{},()=>m.phase==='free');hold(1,{},.28);mark('retract');hold(1,{},.32);mark('release');
 until(2,{right:true},()=>m.spark.x===1900);
 tick(2,{right:true,jump:true});until(2,{right:true},()=>m.spark.x===2220);
 until(2,{right:true},()=>m.spark.x===upperGap[0]);tick(2,{right:true,jump:true});
 until(2,{right:true},()=>m.spark.x===east);mark('quiet');
 until(2,{down:true},()=>m.spark.y===junction);
 until(2,{left:true},()=>m.spark.x===lowerGap[1]);tick(2,{left:true,jump:true});
 until(2,{left:true},()=>m.spark.x===2220);mark('return');tick(2,{interact:true});hold(2,{},.34);mark('turn');
 until(2,{down:true},()=>m.build>.45);mark('body');until(2,{},()=>m.build>.84);mark('lowering');
 until(2,{},()=>!m.spark);mark('back');
 until(2,{left:true},()=>olaf.x<=1512);hold(2,{},.25);mark('question');hold(2,{},1.4);mark('rest');
 tick(2,{interact:true});hold(2,{},.6);mark('help');
 right(2,2640);right(1,2760);right(0,2020);
 for(let i=0;i<6;i++){
  const start=m.walk;
  until(0,{right:true},()=>m.walk>=start+8.8);
  mark('stride'+i);
 }
 right(0,2180);mark('walk');
 until(0,{right:true},()=>erik.x>=2700||m.phase==='dawn');
 until(0,{},()=>m.phase==='dawn');hold(0,{},2.5);mark('ascent');
 hold(0,{},1.5);mark('passing');hold(0,{},3);mark('world');hold(0,{},3);mark('answer');hold(0,{},4);mark('sleep');hold(0,{},4.2);mark('after');
 for(const [duration,name] of [[2,'wake'],[4.4,'trace'],[1.6,'crossing'],[3.4,'home'],[4,'hill'],[3,'light'],[3,'usual'],[2,'four'],[.3,'served'],[2.1,'inspect'],[2.05,'pause'],[2.15,'drink'],[1.65,'lowerCup'],[2.3,'tomorrow'],[1.4,'last'],[1.4,'finish']]){
  if(name==='wake'||name==='crossing')tick(0,{interact:true});
  hold(0,{},duration);mark(name);
 }
 return {state,commands,milestones};
}
