import {advance,steerSaucer,forms} from '../observatory/campaign.js';
import {prepareTravellers,labels} from '../echo/travellers.js';
import {grip} from '../echo/gardens.js';
import {changeForm} from '../../core/crew.js';
import {integrateMotion,finishClimb} from '../../core/movement.js';
import {planClimbs} from '../../core/ladder-context.js';

export const trial=typeof location!=='undefined'&&new URLSearchParams(location.search).get('overload')==='1';
const cast=['prince','dizzy'];
export const actions=[...labels(cast),forms[2]];
const floor=1100;
const level={name:'PATTERN OVERLOAD · GRAYBOX',mechanic:'overload',echo:1,
 subtitle:'Two loads. One lift. Keep the drain shut.',
 hint:'Hang from the drain handle, slide the lens under the shot, then tumble onto the brass tread. Watch where the second shot lands. Release the ladder from the dock.',
 worldWidth:2030,worldTop:180,worldBottom:1270,deathY:1400,
 floors:[{x:0,y:floor,w:2030}],platforms:[{x:270,y:800,w:310}],exit:{x:375,y:800,w:190}};
export function setup(s){
 s.level={...level,ladders:[]};s.items=[];s.enemies=[];s.shots=[];s.turret=s.crate=false;
 s.machine={lens:1080,count:0,travel:0,latch:false,locked:false,returning:[],misses:0,
  demo:0,spring:0,release:false,rope:0};
 for(const h of s.heroes)Object.assign(h,{x:304+h.id*66,form:-1,y:floor-44,ground:true,tool:0});
}
export const rim=m=>890+70*Math.min(m.travel,1.6);
export const deck=m=>floor-150*m.travel;
export const floors=s=>[...s.level.floors,...s.level.platforms,{x:580,w:300,y:deck(s.machine),support:'load'}];
const approach=(v,t,d)=>v+Math.max(-d,Math.min(d,t-v));
const round=()=>({x:640,y:360,vx:900,vy:0});
function fly(p,m,dt){
 advance(p,m,dt,(x,y)=>x>=m.lens-150&&x<m.lens+150&&y>=400&&y<=1060);
}
export function trajectory(m){
 const p=round(),path=[];
 while(p.y<floor){path.push([p.x,p.y]);fly(p,m,1/30)}
 return path;
}
function strike(m){
 if(m.shot||m.locked||m.spring>0||m.travel!==m.count)return;
 m.shot=round();m.spring=.22;
}
function spill(m){
 for(let i=0;i<m.count;i++)m.returning.push({x:1594+i*22,y:rim(m)+30,vy:0});
 m.count=0;
}
function feed(m,dt){
 const p=m.shot;
 if(p){
  const x=p.x,y=p.y;
  fly(p,m,dt);
  if(y<rim(m)&&p.y>=rim(m)){
   const hit=x+(p.x-x)*(rim(m)-y)/(p.y-y);
   if(Math.abs(hit-1605)<=24&&m.latch){m.count++;m.shot=null;m.lastMiss=null}
   else {m.misses++;m.lastMiss={x:hit,y:rim(m)}}
  }
  if(p.y>=floor-10){m.returning.push(p);m.shot=null}
 }
 for(const b of m.returning){
  if(b.y<floor+32){b.vy+=1250*dt;b.y=Math.min(floor+32,b.y+b.vy*dt)}
  else b.x-=420*dt;
 }
 m.returning=m.returning.filter(b=>b.x>640);
}
export function stepRoom(s,input,dt){
 const m=s.machine,[prince,,pilot]=s.heroes,a=s.heroes[s.active],vx=pilot.vx;
 s.time+=dt;
 const before=deck(m);
 if(!m.latch&&!m.locked&&m.count)spill(m);
 m.travel=approach(m.travel,m.locked?2:m.count,dt*1.12);
 if(m.travel===2&&!m.locked){
  m.locked=true;
  // The ratchet now bears the weight. Unhooking the drain returns both rounds.
 }
 if(m.locked&&!m.latch&&m.count)spill(m);
 m.spring=Math.max(0,m.spring-dt);
 if(m.demo<1){
  m.demo=Math.min(1,m.demo+dt*.64);
  if(m.demo===1)strike(m);
 }
 if(m.locked&&input.interact&&Math.abs(a.x-620)<72&&Math.abs(a.y+44-800)<8)m.release=true;
 if(m.release)m.rope=Math.min(1,m.rope+dt*1.4);
 s.level.ladders=m.rope?[{x:534,top:800,bottom:800+300*m.rope}]:[];
 for(const h of s.heroes)if(h.support==='load')h.y+=deck(m)-before;
 prepareTravellers(s,input,dt,cast);
 const climbs=planClimbs(s,input,dt);
 if(prince.hanging)prince.moveX=0;
 const riding=pilot.form===2;
 if(riding)steerSaucer(pilot,vx,a===pilot?Number(!!input.right)-Number(!!input.left):0,dt);
 const falling=s.heroes.map(h=>h.vy);
 integrateMotion(s,floors(s),[],dt);
 for(const {h,x,y} of climbs)finishClimb(s,h,x,y,input);
 grip(prince,m,a===prince?input:{},dt,1710,rim(m),false);
 if(riding){
  pilot.x=Math.min(1384,pilot.x);
  if(pilot.x===1384)pilot.vx=0;
  if(a===pilot&&input.jump)pilot.lowering=true;
  if(pilot.lowering)pilot.y=Math.min(floor-44,pilot.y+180*dt);
 }
 if(pilot.x<1000||pilot.x>=1440)pilot.lowering=false;
 for(const h of s.heroes){
  const zone=h.id===2?h.x>=1000&&h.x<1440&&!h.lowering:h.id===0?h.x>1480&&h.x<1930:h.x>564&&h.x<930;
  if(h.id===2&&zone&&!riding)h.y=1028;
  changeForm(s,h,zone?h.id:-1);
  if(h.support==='load'&&Math.abs(h.x-730)<64&&falling[h.id]>310)strike(m);
 }
 const carrying=pilot.form===2&&Math.abs(pilot.x-m.lens)<76;
 m.lens=approach(m.lens,carrying?Math.max(1080,pilot.x):1080,dt*(carrying?320:150));
 feed(m,dt);
 s.power=m.rope===1;
 s.won=s.power&&s.heroes.every(h=>h.ground&&Math.abs(h.x-375)<95&&Math.abs(h.y+44-800)<3);
}
