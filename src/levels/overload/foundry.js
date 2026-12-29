import {damage} from '../../core/health.js';
import {shieldHit,segmentHit} from '../../core/projectile-collision.js';

export const shop=[
 {x:2150,y:1020,w:150},{x:2380,y:940,w:150},{x:2610,y:860,w:150},
 {x:2840,y:780,w:170},{x:1940,y:1390,w:950},{x:2890,y:1700,w:900},
 {x:3500,y:374,w:400},{x:3780,y:580,w:1320},
 {x:4000,y:290,w:154},{x:4450,y:158,w:650}
];
export const divider=m=>({x:2850,w:40,top:816+340*m.chain,bottom:1900,on:true});
export const pitWall={x:3720,w:60,top:580,bottom:1920,on:true};
// The drum sits to the left of the rear bogie. Its right tangent runs
// down to a clutch just outside the deck so a rider can shoot back at it.
export const tieX=-8,treadX=148,printTime=2.4,repairTime=3;
const clamp=v=>Math.max(0,Math.min(1,v));
export function winchDrop(w){
 if(w.phase==='printing')return clamp((w.age-1.2)/(printTime-1.2));
 if(w.phase==='pull')return 1;
 if(w.phase==='loose')return w.age<.4?w.cut*clamp(1-w.age/.4):clamp((w.age-.95)/(repairTime-.95));
 if(w.phase==='dock')return clamp(1-w.age/.4);
 if(w.phase==='release')return w.cut*clamp(1-w.age/.4);
 return 0;
}
export function shoeTravel(w){
 if(w.phase==='release')return 1;
 if(w.phase!=='loose')return 0;
 const f=clamp(Math.min(w.age/.2,(repairTime-w.age)/.2));
 return f*f*(3-2*f);
}
export function startWorks(){
 return {cleared:false,chain:0,car:1296,to:1296,speed:0,bolts:[],reload:0,blocks:0,
  hatch:0,landed:false,crank:0,station:0};
}
export function worksFloors(m){
 return [
  {x:3020,y:1700-600*m.chain,w:200,support:'return'},
  {x:m.car,y:374,w:320,support:'train'},
  {x:4230,y:222+38*Math.cos(m.crank),w:144,support:'cam'},
  ...(m.chain?[{x:2030,y:1100,w:990*m.chain,support:'grate'}]:[])
 ];
}
export function access(m){
 const list=[{x:3830,top:374,bottom:580},{x:1990,top:1100,bottom:1390},{x:3008,top:780,bottom:1700}];
 if(m.chain)list.push({x:3080,top:1700-600*m.chain,bottom:1700});
 if(m.wind===390)list.push({x:872,top:374,bottom:410});
 if(m.hatch)list.push({x:4540,top:158,bottom:158+422*m.hatch});
 return list;
}
export function jets(s){
 const m=s.machine;
 return [[2340,990,0],[2800,826,1.9],[3340,1700,.6],[3944,358,.4],[4410,256,2.1]].map(([x,y,delay],i)=>{
  const phase=(s.time+delay)%4.2,off=i<3?m.cleared:!!m.landed;
  const high=phase<1.22?Math.min(1,phase*8,(1.22-phase)*8):0;
  return {x,y,h:off?0:Math.round(high*244),warning:!off&&phase>3.34};
 });
}
const at=(h,x,y,r)=>Math.abs(h.x-x)<r&&Math.abs(h.y+44-y)<12;
export function controls(s){
 const m=s.machine;
 if(m.wind!==390)return [];
 return [1296,3180].map((x,i)=>({x:x+(i?370:-48),y:330,radius:65,title:'CALL CAR',to:x}))
  .concat({x:m.car+160,y:330,radius:135,title:'SEND CAR',to:m.car<2200?3180:1296});
}
function moveCar(m,dt){
 m.lastCar=m.car;
 if(m.to===3180&&!m.ejected&&!m.winch&&m.car>=1520)m.winch={phase:'printing',age:0};
 const w=m.winch;
 if(w){
  w.age+=dt;
  if((w.phase==='printing'&&w.age>=printTime)||(w.phase==='loose'&&w.age>=repairTime)){
   w.phase='pull';w.age=0;m.sound={name:'chain',x:m.car+tieX};
  }
  if(w.phase==='pull'||w.phase==='loose'){
   // The seized bogie brakes the tram. Releasing the cord stops the
   // reverse drive, but the brake stays on until its shoe is ejected.
   const target=w.phase==='pull'?-86:0;
   m.speed+=Math.max(-640*dt,Math.min(640*dt,target-m.speed));
   m.car+=m.speed*dt;
   // Shed the extra gear before reaching the west stop. The tram coasts
   // the remaining distance under its normal braking limit.
   if(m.car<=1470&&w.phase==='pull'){
    m.to=1296;w.phase='dock';w.age=0;
   }
   return;
  }
  if(w.phase==='dock'||w.phase==='release'){
   if(w.age>=1.3)m.winch=null;
   if(w.phase==='release'&&w.age<.22)return;
  }
 }
 const dist=m.to-m.car;
 if(dist){
  const speed=Math.min(!m.ejected&&m.to===1296?86:245,Math.abs(m.speed)+dt*380,Math.sqrt(760*Math.abs(dist)));
  m.speed=Math.sign(dist)*speed;
  m.car+=Math.sign(dist)*Math.min(Math.abs(dist),dt*speed);
 }else m.speed=0;
}
export function moveWorks(s,input,dt){
 const m=s.machine,old=worksFloors(m),a=s.heroes[s.active];
 if(input.interact&&m.car===m.to){
  const op=controls(s).find(o=>at(a,o.x,374,o.radius));
  if(op)m.to=op.to;
 }
 // A falling counterweight pulls the lower rescue platform and its walking grate.
 if(m.cleared&&(m.chain||s.heroes.some(h=>h.support==="return")))m.chain=Math.min(1,m.chain+dt*.34);
 if(m.landed)m.hatch=Math.min(1,m.hatch+dt*.64);
 m.crank+=dt*1.75;
 moveCar(m,dt);
 if(m.chain===1)m.station=Math.max(m.station,1);
 if(m.wind===390)m.station=Math.max(m.station,2);
 if(m.car===3180&&s.heroes.every(h=>h.x>=3180&&h.y<=330&&h.ground))m.station=3;
 const next=worksFloors(m);
 for(const h of s.heroes){
  const ride=h.support===2?s.heroes[2].support:h.support;
  const i=old.findIndex(p=>p.support===ride);
  if(i<0||h.climbing)continue;
  h.x+=next[i].x-old[i].x;h.y+=next[i].y-old[i].y;
 }
}
export function hazards(s,dt,falling){
 const m=s.machine,w=m.winch;
 for(const p of s.shots){
  if(p.kind==='arrow'&&p.life>0&&w&&(w.phase==='pull'||w.phase==='printing'||w.phase==='loose'&&w.age>.95)){
   // Sweep in the moving deck frame. Only printed cord can catch a shot.
   const drop=winchDrop(w);
   if(drop>0&&segmentHit(p.prevX-m.lastCar,p.prevY,p.x-m.car,p.y,
     {x:tieX-6,y:162,w:12,h:194*drop})){
    p.life=0;w.cut=drop;w.phase='loose';w.age=0;m.sound={name:'hallRope',x:m.car+tieX};
   }
  }
  if(p.kind==='arrow'&&m.cut&&!m.cleared&&segmentHit(p.prevX,p.prevY,p.x,p.y,{x:3498,y:1592,w:16,h:76})){
   m.cleared=true;p.life=0;
  }
 }
 const impact=(x,y,r)=>s.heroes.some(h=>at(h,x,y,r)&&h.ground&&falling[h.id]>260);
 if(w?.phase==='loose'&&shoeTravel(w)===1&&impact(m.car+treadX,374,48)){
  w.cut=winchDrop(w);w.phase='release';w.age=0;m.ejected=true;
  m.sound={name:'impact',x:m.car+treadX};
 }
 if(!m.landed&&impact(4550,158,84))m.landed=true;
 for(const jet of jets(s))if(jet.h>0)for(const h of s.heroes){
  if(Math.abs(h.x-jet.x)<33&&h.y+43>jet.y-jet.h&&h.y-32<jet.y)damage(s,h);
 }
 // Bolts fly only along the open span. End stops absorb strays.
 m.reload=Math.max(0,m.reload-dt);
 if(m.car>1410&&m.car<2960&&m.reload<=0&&(m.ejected||m.to===3180)&&!(w?.phase==='pull'&&w.age>2)){
  m.bolts.push({x:3360,y:332});m.reload=1.3;
 }
 m.bolts=m.bolts.filter(p=>{
  const from=p.x;p.x-=dt*560;
  if(p.x<1580)return false;
  if(shieldHit(s.heroes[2],p,from,p.y)){m.blocks++;m.flash=s.time;return false}
  const hit=s.heroes.filter(h=>Math.abs(h.y+10-p.y)<40&&h.x>=p.x-15&&h.x<=from+15)
   .sort((a,b)=>b.x-a.x)[0];
  if(hit)damage(s,hit);
  return !hit;
 });
}

