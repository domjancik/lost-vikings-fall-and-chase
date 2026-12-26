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
  for(let i=0;i<20*hz;i++){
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
 const climb=(id,y)=>until(()=>s.heroes[id].y<=y-44,id,{up:true});
 move(2,162);tick(2,{jump:true});move(0,170);
 tick(0,{jump:true});tick(0,{},hz);tick(0,{jump:true});tick(0,{},2*hz);
 move(1,466);climb(1,924);tick(1,{right:true},3);tick(1,{action:true});tick(1,{},hz);
 if(!m.cut)throw Error('feed '+JSON.stringify(s.heroes.map(h=>[h.x,h.y,h.support,h.face])));
 tick(2,{action:true});move(0,350);tick(0,{},hz);
 hold();move(2,1040);until(()=>s.heroes[2].field==='space',2,{up:true});move(2,1200);move(1,730);hit();
 if(m.count!==1)throw Error('first '+JSON.stringify([m,s.heroes.map(h=>[h.x,h.y,h.support,h.form])]));
 if(reset){tick(0,{down:true},hz*2);if(m.count||m.travel)throw Error('reset');hold();hit()}
 hit();if(m.count!==1)throw Error('same aim scored twice');
 move(2,1382);hit();until(()=>m.locked,1,{});
 move(1,620);tick(1,{},hz);
 tick(0,{down:true},hz);tick(2,{jump:true},hz);
 move(2,534);climb(2,800);move(2,762);
 move(0,1040);until(()=>s.heroes[0].field==='space',0,{up:true});tick(0,{altHeld:true},Math.round(hz*.55));
 until(()=>s.heroes[0].ground&&s.heroes[0].y===330,0,{});
 move(0,1082);tick(0,{jump:true});until(()=>m.upper.latch,0,{});
 until(()=>m.wind===210,1,{});
 if(reset){
  tick(0,{down:true},hz*3);if(m.wind!==0)throw Error('hoist reset');
  tick(0,{jump:true});until(()=>m.upper.latch,0,{});until(()=>m.wind===210,1,{});
 }
 move(2,610);tick(2,{jump:true});
 move(1,710);tick(1,{sword:true});move(1,610);
 tick(1,{},hz);
 if(s.heroes[1].support!==2)throw Error('shield '+JSON.stringify(s.heroes.map(h=>[h.x,h.y,h.form,h.support,h.face,h.shieldUp])));
 tick(1,{left:true},2);tick(1,{action:true});until(()=>s.power,1,{});
 move(1,375);move(2,390);tick(0,{down:true},hz);move(0,365);
 if(!s.won)throw Error('dock '+JSON.stringify(s.heroes.map(h=>[h.x,h.y,h.support])));
 return {s,commands};
}
