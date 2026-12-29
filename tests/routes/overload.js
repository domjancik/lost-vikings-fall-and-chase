import {createState,step} from '../../src/core/engine.js';


export function runOverload(hz=120,reset=false){
 const s=createState(21,'cycle');
 const m=s.machine,commands=[],marks={};
 const mark=name=>marks[name]=commands.length;
 function tick(id,input={},n=1){
  for(let i=0;i<n;i++){
   s.active=id;step(s,input,1/hz);commands.push({id,...input});
  }
 }
 function until(condition,id,input){
  for(let i=0;i<35*hz;i++){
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
 function safe(id,offset){
  until(()=>{const t=(s.time+offset)%4.2;return t>1.28&&t<1.58},id,{});
 }
 function jump(id,edge,land,delay){
  move(id,edge-46);
  if(delay!=null)safe(id,delay);
  until(()=>s.heroes[id].x>=edge,id,{right:true});
  tick(id,{right:true,...(id===1?{sword:true}:{jump:true})});
  move(id,land);
  tick(id,{},Math.ceil(hz*.36));
 }
 mark('feed');
 jump(1,2018,2220);
 mark('kilns');
 jump(1,2284,2450,0);
 jump(1,2515,2680);
 jump(1,2744,2940,1.9);
 if(s.heroes[1].y!==736)throw Error('ridge '+s.heroes[1].y);
 mark('ridge');
 move(1,3120);until(()=>s.heroes[1].y===1656,1,{});
 mark('pit');
 safe(1,.6);move(1,3430);tick(1,{action:true});until(()=>m.cleared,1,{});
 mark('drain');
 move(1,3110);until(()=>m.chain===1,1,{});move(1,1750);
 mark('return');
 hold();move(2,1040);until(()=>s.heroes[2].field==='space',2,{up:true});move(2,1200);move(1,730);mark("aim");hit();mark("caught");
 if(m.count!==1)throw Error('first '+JSON.stringify([m,s.heroes.map(h=>[h.x,h.y,h.support,h.form])]));
 if(reset){tick(0,{down:true},hz*2);if(m.count||m.travel)throw Error('reset');hold();hit()}
 hit();if(m.count!==1)throw Error('same aim scored twice');
 move(2,1382);hit();until(()=>m.locked,1,{});
 move(1,620);tick(1,{},hz);
 tick(0,{down:true},hz);tick(2,{jump:true},hz);
 move(2,534);climb(2,800);move(2,762);
 move(0,1040);until(()=>s.heroes[0].field==='space',0,{up:true});tick(0,{altHeld:true},Math.round(hz*.55));
 until(()=>s.heroes[0].ground&&s.heroes[0].y===330,0,{});
 move(0,978);tick(0,{jump:true});until(()=>m.upper.latch,0,{});
 until(()=>m.wind===210,1,{});
 if(reset){
  tick(0,{down:true},hz*3);if(m.wind!==0)throw Error('hoist reset');
  tick(0,{jump:true});until(()=>m.upper.latch,0,{});until(()=>m.wind===210,1,{});
 }
 move(2,610);tick(2,{jump:true});
 move(1,710);tick(1,{sword:true});move(1,610);
 tick(1,{},hz);
 if(s.heroes[1].support!==2)throw Error('shield '+JSON.stringify(s.heroes.map(h=>[h.x,h.y,h.form,h.support,h.face,h.shieldUp])));
 tick(1,{left:true},2);tick(1,{action:true});until(()=>m.wind===390,1,{});mark("upper");
 tick(0,{down:true},hz);
 for(const id of [1,2]){
  move(id,872);climb(id,374);move(id,id===2?1540:1390);
 }
 move(0,1450);tick(0,{interact:true});
 until(()=>m.winch?.phase==='pull',1,{});mark('winch');
 tick(1,{left:true},Math.ceil(.06*hz));tick(1,{},Math.ceil(.62*hz));
 tick(1,{action:true});until(()=>m.winch?.phase==='loose',1,{});mark('cut');
 tick(0,{},Math.ceil(.65*hz));tick(0,{jump:true});
 until(()=>m.ejected,0,{});mark('ejected');
 until(()=>m.car>2300,0,{});mark('ride');
 until(()=>m.car===3180,0,{});mark('quay');
 move(0,3820);jump(0,3890,4080,.4);
 jump(0,4140,4300);mark('cam');
 jump(0,4360,4550,2.1);
 if(!m.landed)tick(0,{jump:true});
 until(()=>m.hatch===1,0,{});mark('escape');
 move(0,4850);
 for(const id of [1,2]){
  move(id,4540);climb(id,158);move(id,4810);
 }
 if(!s.won)throw Error('dock '+JSON.stringify(s.heroes.map(h=>[h.x,h.y,h.support])));
 return {s,commands,marks};
}
