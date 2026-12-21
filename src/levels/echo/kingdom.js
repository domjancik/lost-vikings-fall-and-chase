import {integrateMotion} from '../../core/movement.js';
import {advanceHook} from './travellers.js';

export const width=2180,height=1480,low=1140,mid=780,high=390;
export const lockBasin={left:680,right:1730,bottom:height};
export function ferryDeck(s){
 const h=s.heroes[1];
 if(!s.machine.landed&&!afloat(h))return null;
 return {x:s.machine.landed?1570:2*Math.round(h.x/2)-80,y:2*Math.round(s.machine.surface/2),w:160,h:22};
}
export const banks=[
 {x:0,y:low,w:680},{x:358,y:mid,w:164},{x:514,y:high,w:166},
 {x:1730,y:mid,w:450},{x:1730,y:high,w:450}
];
export const rings=[{x:440,y:mid},{x:610,y:high}];
export const borders=Array.from({length:height/2+1},(_,i)=>[2*i,164+2*Math.round(5*Math.sin(i*.06)),1990+2*Math.round(5*Math.cos(i*.07))]);
export const kingdom={worldWidth:width,worldBottom:height,deathY:height+100,
 floors:banks,platforms:[],exit:{x:2080,y:high,w:180}};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const approach=(x,y,d)=>x+clamp(y-x,-d,d);
export const afloat=h=>h.x>=760&&h.x<=1650;
export const onClay=h=>h.x>=1750&&h.x<=1840&&h.ground&&h.y===mid-44;
export function lockFocus(s,focus){
 if(s.level.echo!==0||s.active!==0||!s.heroes[0].hauling)return focus;
 const age=s.time-s.machine.showGate;
 if(!(age<2.45))return focus;
 const mix=Math.sin(Math.min(1,age/.75,(2.45-age)/.75)*Math.PI/2)**2;
 return {...focus,y:focus.y+(950-focus.y)*mix,prevY:undefined,vy:0};
}
export function locks(s,a,input,dt){
 const m=s.machine,[link,sub,digger]=s.heroes;
 const atCrank=link.ground&&link.y===high-44&&Math.abs(link.x-610)<74;
 if(!atCrank)link.hauling=false;
 if(link.form===0){
  if(link.hook&&!link.hook.target){
   link.hook.target=rings.find(r=>Math.abs(link.x-r.x)<310&&link.y>r.y&&link.y-r.y<404);
   if(!link.hook.target)link.hook=null;
   else link.face=Math.sign(link.hook.target.x-link.x)||1;
  }
  if(a===link&&input.action&&atCrank){
   link.hauling=!link.hauling;
   if(link.hauling)m.showGate=s.time;
  }
 }
 m.hook=approach(m.hook,link.hauling?1:0,dt*1.4);
 if(m.draining)m.drain=approach(m.drain,1,dt*.83);
 const breached=m.drain===1;
 m.surface=approach(m.surface,breached?high:low-(low-mid)*m.hook,dt*(breached?86:96));
 m.gate=clamp((mid-m.surface)/(mid-high),0,1);
 const oldX=sub.x;
 if(afloat(sub)){
  if(a===sub&&(input.action||input.left||input.right))m.moored=false;
  if(a===sub&&(input.jump||input.sword))m.moored=true;
  if(!input.right||a!==sub)m.boarding=false;
  if(m.moored||m.boarding)sub.vx=sub.moveX=0;
  sub.x=clamp(sub.x+sub.moveX,760,1650);
  sub.moveX=0;
  for(const h of [link,digger])if(h.support==='ferry'&&h.vy>=0){
   h.x+=sub.x-oldX;h.y=m.surface-44;
  }
 }
 const sailing=afloat(sub);
 const deck={x:sub.x-80,w:160,y:m.surface,support:'ferry'};
 const surfaces=sailing?[deck,...banks]:banks;
 integrateMotion(s,surfaces,[{x:1730,w:450,top:mid,on:true},{x:1840,w:340,top:high,bottom:mid,on:true}],dt);
 if(sailing){
  sub.x=clamp(sub.x,760,1650);sub.y=m.surface+30;sub.vy=0;sub.ground=true;sub.support='hull';
  if(sub.x===1650&&m.gate===1&&a===sub&&input.right&&!m.moored){
   sub.x=1652;m.landed=true;
   for(const h of [link,digger])if(h.support==='ferry')h.support='dock';
  }
 }else if(oldX<760&&sub.x>=760){m.boarding=true;sub.x=760;sub.vx=0;sub.y=m.surface+24}
 else if(oldX>1650&&sub.x<=1650){m.landed=false;sub.x=1650;sub.y=m.surface+24}
 for(const h of s.heroes){
  if(h===sub){
   if(!afloat(h)&&h.x>680&&h.x<1730){
    const f=h.x<760?(h.x-680)/80:(1730-h.x)/80;
    h.y=(h.x<760?low:high)-44+f*(m.surface+74-(h.x<760?low:high));h.ground=true;h.vy=0;
   }
   continue;
  }
  if(h===link&&link.hook){const r=link.hook.target;advanceHook(h,r.x,r.y-44,dt);continue}
  if(h.x>=1730&&h.y+44>m.surface&&m.drain===1){
   h.y=m.surface-44;h.ground=true;h.vy=0;
  }
  if(h.x>680&&h.x<1730&&h.y+44>=m.surface){
   const aboard=afloat(sub)&&Math.abs(h.x-sub.x)<=94;
   const docked=m.landed&&h.x>=1556;
   if(aboard||docked){
    h.y=m.surface-44;h.vy=0;h.ground=true;h.support=aboard?'ferry':'dock';
   }else{
    // The current carries swimmers left. A passing deck scoops them up.
    h.x=Math.max(680,h.prevX-dt*176);h.vx=0;h.vy=0;h.ground=false;
    h.y=approach(h.y,m.surface-22,dt*220);h.support='current';
    if(h.x===680){h.x=678;h.y=(m.gate===1?high:low)-44;h.ground=true;h.support=null}
   }
  }
 }
 if(m.draining&&!breached)digger.tool=.56-s.time%.56;
}
