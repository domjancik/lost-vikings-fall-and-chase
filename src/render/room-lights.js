import {laserPhase} from '../levels/momentum/campaign.js';
import {wardenGeometry} from '../levels/warden/campaign.js';
import {laserTrace,wardenWaveOpacity} from '../levels/warden/combat.js';
import {globeBottom} from '../levels/pub/campaign.js';
import {patrolPositions} from '../levels/chair/volley.js';
import {dockY} from '../levels/chair/campaign.js';
import {region} from '../levels/observatory/campaign.js';
import {magneticSoles} from '../levels/orbit/hero-indicator.js';
import {sources,sparkLights} from '../levels/nightshift/relief.js';
import {sewerLights} from '../levels/sewer/light.js?v=sewer136';
import {burnerPlacement,freightBurners} from '../levels/freight/hardware-layout.js?v=orbit113';
import {projectilePose} from './environment-animation.js?v=arc46';
import {snapPixel as q} from './pixel-grid.js';

// World x/y, radius, intensity, palette ramp (0 amber, 2 cold), optional beam.
// Parallax transforms are for drawing scenery only. Foreground emitters have no camera input.
export function clockPlanes(camera,view){
 const tiles=[];
 for(let x=q(camera.x*.8)-1536;x<camera.x+view.width;x+=1536)tiles.push([x,q(camera.y*.6)]);
 return tiles;
}
export function clockLights(s){
 return s.machine.exitLatched?[[3090,476,236,1.2,2]]:[];
}
export const freightMiddle=camera=>[q(camera.x*.35),q(56+camera.y*.04)];
export function freightLights(s,alpha){
 const g=s.machine,lights=[];
 if(g.tender?.work>0)lights.push([g.tender.x,g.tender.y+50,146,.86,0]);
 for(const {x,warn,fire} of freightBurners(g)){
  if(warn||fire)lights.push([...burnerPlacement(x,360).port,192,fire?1.24:.65,0]);
 }
 for(const e of g.inspectors)if(e.hp>0&&(e.phase==='aim'||e.phase==='fire'))
  lights.push([e.x+e.direction*28,e.floor-24,138,e.phase==='fire'?1.16:.65,0]);
 // Closing the gas valve doesn't extinguish shots already in flight.
 projectileLights(s,lights,alpha);
 if(g.cellInstalled)lights.push([1580,592,158,.94,2]);
 if(s.power)lights.push([3120,304,238,1.2,2]);
 return lights;
}
export function roomLights(s,alpha){
 const g=s.machine;
 switch(s.level.mechanic){
  case 'momentum':return momentumLights(s);
  case 'warden':return wardenLights(s);
  case 'chair':return chairLights(s,alpha);
  case 'alehall':return [[1166,704,284,1.52+.09*Math.sin(s.time*9),0],
   [1850,692,144,.94+.06*Math.sin(s.time*12),0],[2120,globeBottom(s)-28,138,1.16,2]];
  case 'orbit':case 'lode':return magnetLights(s,alpha);
  case 'observatory':{
   const lights=[[g.lens,1340-12*g.seat,184,.8+.55*g.seat,2]];
   for(const p of g.shots)if(region(g,p.x,p.y)<0)lights.push([p.x,p.y,184,1.55,0]);
   if(g.gate)lights.push([1590,214,128,g.gate,0]);
   return lights;
  }
  case 'nightshift':return sources(s);
  case 'sewer':return sewerLights(s).map(l=>[l.x,l.y,l.radius,l.intensity??1,l.id==='creation'?2:0,l.focused?l:null]);
  case 'clockwork':return clockLights(s);
  case 'freight':return freightLights(s,alpha);
  default:return null;
 }
}

function projectileLights(s,lights,alpha){
 for(const p of s.shots){
  if(p.dead||!['fire','bolt'].includes(p.kind))continue;
  const {x,y}=projectilePose(p,alpha);
  lights.push(p.kind==='fire'?[x,y,246,1.85,0]:[x,y,182,1.48,0]);
 }
}
function beam(lights,a,b){
 const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/90));
 for(let i=0;i<=count;i++)lights.push([a.x+(b.x-a.x)*i/count,a.y+(b.y-a.y)*i/count,148,1.25,0]);
}
function momentumLights(s){
 const g=s.machine,lights=[];
 projectileLights(s,lights,1);
 if(g.safety)lights.push([3260,454,218,1.2,2]);
 else if(g.highReached){
  const phase=laserPhase(g.clock);
  if(phase==='live')beam(lights,{x:2160,y:242},{x:2160,y:508});
  if(phase==='charge')lights.push([2160,242,156,.85,0]);
  if(g.fireClock>=2.2){
   const t=g.fireClock%2.8;
   if(t>2.2||t<.4)lights.push([2428,454,202,t<.4?1.5:.75,0]);
  }
 }
 return lights;
}
function wardenLights(s){
 const g=s.machine,l=g.laser,lights=[];
 if(g.disabled)return [[2800,446,224,1.18,2]];
 const p=wardenGeometry(s);
 if(l?.target&&l.phase!=='cooldown'){
  lights.push([p.emitter.x,p.emitter.y,252,l.phase==='track'?.64:l.phase==='lock'?1.2:1.85,0]);
  if(l.phase==='fire')beam(lights,p.emitter,laserTrace(s,p.emitter,l.target));
 }
 for(const wave of g.waves||[])lights.push([wave.x,922,174,1.4*wardenWaveOpacity(wave.age),0]);
 return lights;
}
function magnetLights(s,alpha){
 const g=s.machine,orbit=s.level.mechanic==='orbit',lights=[];
 for(const h of s.heroes)if(h.boots&&!h.dead){
  const [a,b]=magneticSoles(h);
  lights.push([(a.x+b.x)/2,(a.y+b.y)/2,118,h.magnet?1.18:.69,2]);
 }
 if(orbit){
  for(const [i,x,y] of [[0,1120,674],[1,2540,444]]){
   if(i?g.hookDocked:g.sequence===3)continue;
   for(const d of [-1,1])lights.push([x+d*(i?254:234),y,210,1.1,2]);
  }
 }else{
  const e=g.sentry;
  if(e.hp&&e.warning>0)lights.push([e.x,608,148,1.25,0]);
  projectileLights(s,lights,alpha);
 }
 for(const p of [...g.plates,...g.roofs||[]]){
  if(orbit?p.phase==='ground':p.id===0)continue;
  for(const d of [-1,1]){
   const u=d*(p.w/2-24);
   lights.push([p.x+u*Math.cos(p.angle),p.y+u*Math.sin(p.angle),154,.9,2]);
  }
 }
 if(s.power)lights.push(orbit?[3440,244,220,1.2,2]:[2480,264,220,1.2,2]);
 return lights;
}
function chairLights(s,alpha){
 const m=s.machine,lights=[],t=s.time%28;
 if(m.phase==='dawn')return lights;
 const cold=m.phase==='welcome'&&t>=6&&t<11;
 lights.push([300,1238,224,1.22+.08*Math.sin(s.time*10),cold?2:0]);
 if(m.releaseTime==null)for(const p of patrolPositions(s,dockY))lights.push([p.x,p.y,146,1.02,0]);
 sparkLights(lights,m);
 projectileLights(s,lights,alpha);
 return lights;
}
