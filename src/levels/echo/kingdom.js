import {integrateMotion} from '../../core/movement.js';
import {advanceHook} from './travellers.js';

export const width=2180,height=1480,low=1140,mid=780,high=390;
export const lockBasin={left:680,right:1730,bottom:height-48};
export function ferryDeck(s){
 return {x:2*Math.round(s.machine.ferry/2)-80,y:2*Math.round(s.machine.surface/2),w:160,h:48};
}
export const banks=[
 {x:0,y:low,w:680},{x:358,y:mid,w:164},{x:514,y:high,w:166},
 {x:1730,y:mid,w:450},{x:1730,y:high,w:450}
];
export const rings=[{x:440,y:mid},{x:610,y:high}];
// The upper climbing eye doubles as the handle on the sluice cable.
export function hookTarget(h){
 if(h.form!==0||!h.ground)return;
 if(h.y===high-44&&Math.abs(h.x-rings[1].x)<=96)return rings[1];
 return rings.find(r=>Math.abs(h.x-r.x)<310&&h.y>r.y&&h.y-r.y<404);
}
export function landings(m){
 return [{x:584,y:m.surface,w:96,support:'west'},
         {x:1730,y:Math.min(mid,m.surface),w:110,support:'east'}];
}
export const borders=Array.from({length:height/2+1},(_,i)=>[2*i,164+2*Math.round(5*Math.sin(i*.06)),1990+2*Math.round(5*Math.cos(i*.07))]);
export const kingdom={worldWidth:width,worldBottom:height,deathY:height+100,
 floors:banks,platforms:[],exit:{x:2080,y:high,w:180}};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const approach=(x,y,d)=>x+clamp(y-x,-d,d);
export const onClay=h=>h.x>=1750&&h.x<=1840&&h.ground&&h.y===mid-44;
export function lockFocus(s,focus){
 if(s.level.echo!==0||s.active!==0||!s.heroes[0].hauling)return focus;
 const age=s.time-s.machine.showGate;
 if(!(age<2.45))return focus;
 const mix=Math.sin(Math.min(1,age/.75,(2.45-age)/.75)*Math.PI/2)**2;
 return {...focus,y:focus.y+(950-focus.y)*mix,prevY:undefined,vy:0};
}
export function locks(s,a,input,dt){
 const m=s.machine,[link,runner,digger]=s.heroes;
 const target=hookTarget(link),atCrank=target===rings[1]&&link.y===high-44;
 if(!atCrank)link.hauling=false;
 if(link.hook&&!link.hook.target){
  if(target)link.face=Math.sign(target.x-link.x)||1;
  if(atCrank){
   link.hauling=!link.hauling;
   if(link.hauling)m.showGate=s.time;
  }
  if(atCrank||!target)link.hook=null;
  else link.hook.target=target;
 }
 m.hook=approach(m.hook,link.hauling?1:0,dt*1.4);
 if(m.draining)m.drain=approach(m.drain,1,dt*.83);
 const breached=m.drain===1;
 m.surface=approach(m.surface,breached?high:low-(low-mid)*m.hook,dt*(breached?86:96));
 m.gate=clamp((mid-m.surface)/(mid-high),0,1);
 // The roller takes the curled rider's displacement. Walking and braking
 // leave the vessel stationary and let riders cross the deck independently.
 const start=m.ferry;
 // Preserve contact at the exact end rollers across floating-point steps.
 m.engaged=runner.support==='ferry'&&runner.ground&&!!runner.roll&&Math.abs(runner.x-start)<=80+1e-7;
 m.clutch=approach(m.clutch||0,m.engaged?1:0,dt*8);
 if(m.engaged){
  if(a===runner&&!runner.chargeSpin)m.ferry=clamp(start+runner.moveX*.86,760,1650);
  runner.moveX=0;
 }else if(runner.support==='current'||runner.x<=680&&start>760){
  // The spring line recalls an abandoned ferry to the near quay.
  m.ferry=approach(start,760,dt*165);
 }
 const deck={x:m.ferry-80,w:160,y:m.surface,support:'ferry'},[west,east]=landings(m);
 for(const h of s.heroes)if(h.vy>=0){
  if(h.support==='ferry'){h.x+=m.ferry-start;h.y=m.surface-44}
  if(h.support==='west')h.y=west.y-44;
  if(h.support==='east')h.y=east.y-44;
 }
 integrateMotion(s,[...banks,west,east,deck],[
  {x:west.x,w:west.w-16,top:west.y,on:west.y<low},
  {x:east.x,w:east.w,top:east.y,on:true},
  {x:1840,w:340,top:high,on:true}
 ],dt);
 for(const h of s.heroes){
  if(h===link&&link.hook){const r=link.hook.target;advanceHook(h,r.x,r.y-44,dt);continue}
  if(h.support==='ferry'&&h.x<680)h.support='west';
  if(h.support==='ferry'&&h.x>1730)h.support='east';
  if(h.x>=680&&h.x<=1730&&h.y+44>=m.surface){
   if(Math.abs(h.x-m.ferry)<=94){
    h.y=m.surface-44;h.vy=0;h.ground=true;h.support='ferry';
   }else{
    // The current carries swimmers left. A passing deck scoops them up.
    h.x=Math.max(680,h.prevX-dt*176);h.vx=0;h.vy=0;h.ground=false;
    h.y=approach(h.y,m.surface-22,dt*220);h.support='current';
    if(h.x===680){h.x=678;h.y=west.y-44;h.ground=true;h.support='west'}
   }
  }
 }
 if(m.draining&&!breached)digger.tool=.56-s.time%.56;
}
