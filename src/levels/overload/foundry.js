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
 const dist=m.to-m.car;
 if(dist){
  m.speed=Math.min(245,m.speed+dt*380,Math.sqrt(760*Math.abs(dist)));
  m.car+=Math.sign(dist)*Math.min(Math.abs(dist),dt*m.speed);
 }else m.speed=0;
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
 const m=s.machine;
 for(const p of s.shots){
  if(p.kind==='arrow'&&m.cut&&!m.cleared&&segmentHit(p.prevX,p.prevY,p.x,p.y,{x:3610,y:1592,w:16,h:76})){
   m.cleared=true;p.life=0;
  }
 }
 if(!m.landed&&s.heroes.some(h=>at(h,4550,158,84)&&falling[h.id]>260))m.landed=true;
 for(const jet of jets(s))if(jet.h>0)for(const h of s.heroes){
  if(Math.abs(h.x-jet.x)<33&&h.y+43>jet.y-jet.h&&h.y-32<jet.y)damage(s,h);
 }
 // Bolts fly only along the open span. End stops absorb strays.
 m.reload=Math.max(0,m.reload-dt);
 if(m.car>1410&&m.car<2960&&m.reload<=0){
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

