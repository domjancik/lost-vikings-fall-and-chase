import {createState,step} from '../../src/core/engine.js';
import {setup} from '../../src/levels/overload/campaign.js';

export function runOverload(hz=120,reset=false){
 const s=createState(4,'cycle');setup(s);
 const m=s.machine,commands=[];
 function tick(id,input={},n=1){
  for(let i=0;i<n;i++){
   s.active=id;step(s,input,1/hz);commands.push({id,...input});
  }
 }
 function until(condition,id,input){
  for(let i=0;i<14*hz;i++){
   if(condition()||s.won)return;
   tick(id,typeof input==='function'?input():input);
  }
  throw Error(JSON.stringify([s.heroes.map(h=>[h.x,h.y,h.form,h.support,h.vy,h.climbing]),m]));
 }
 function move(id,x){
  const h=s.heroes[id];
  until(()=>Math.abs(h.x-x)<5&&Math.abs(h.vx)<18,id,()=>{
   const d=x-h.x-h.vx*Math.abs(h.vx)/(2*(h.form===2?1800:[2600,2300,2100][id]));
   return {right:d>3,left:d< -3};
  });
  tick(id,{},Math.ceil(hz*.18));
 }
 function hold(){move(0,1692);tick(0,{jump:true});until(()=>m.latch,0,{})}
 function hit(){tick(1,{sword:true});tick(1,{},Math.ceil(hz*2.9))}
 hold();move(2,1200);move(1,730);hit();
 if(m.count!==1)throw Error('first '+JSON.stringify([m,s.heroes.map(h=>[h.x,h.y,h.support,h.form])]));
 if(reset){tick(0,{down:true},hz*2);if(m.count||m.travel)throw Error('reset');hold();hit()}
 hit();if(m.count!==1)throw Error('same aim scored twice');
 move(2,1382);hit();until(()=>m.locked,1,{});
 move(1,620);tick(1,{interact:true});move(1,380);
 tick(0,{down:true},hz);tick(2,{jump:true},hz);
 for(const id of [0,2]){
  move(id,534);until(()=>s.heroes[id].y<=756,id,{up:true});move(id,375);
 }
 if(!s.won)throw Error('dock');
 return {s,commands};
}
