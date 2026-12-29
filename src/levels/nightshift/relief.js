import {snapPixel as q} from '../../render/pixel-grid.js';
import {roof,plate,well,pivot,docked,travel} from './campaign.js';

export const lamps=[[110,1040],[1502,520],[2602,470],[3204,862]];
// Share the actual conductor paths, switch angles and pulse clock with drawing.
export const pulseStart=t=>t*152%62;
export function dropFraction(m){
 const d=Math.max(0,Math.min(1,((m.build||0)-.64)/.36));
 return m.delivered&&!m.spark?1-(m.resetLift||0):d*d*(3-2*d);
}
export function circuitPaths(m){
 const routed=m.turn===1||m.east;
 const swing=m.feed*m.feed*(3-2*m.feed);
 const angle=Math.PI/2*(1-m.turn*m.turn*(3-2*m.turn))-Math.sin(m.kick*Math.PI/.36)*.24;
 const {x,y,r}=pivot;
 // Pull the feed into the crown as the glass retracts. Both the pipe and
 // its travelling light use this endpoint, including the reverse stroke.
 const feedEnd=1210-q(112*dropFraction(m));
 const lines=[
  [754,1210,436,0,m.broken],[1190,1210,1210-roof,-Math.PI/2,m.live],
  [1190,roof,200,0,m.live],[1550,roof,218,0,m.live],[plate,roof,650-roof,Math.PI/2,m.live],
  [plate,650,196,0,m.live],[2476,650,304,0,routed],[well,790,feedEnd-790,Math.PI/2,routed&&m.feed===1],
  [2920,650,650,-Math.PI/2,m.feed===0],[well,650,140,swing*Math.PI/2,m.feed===0||m.feed===1]
 ];
 const contacts=[[2920,650,m.feed===0],[well,790,routed&&m.feed===1],
  ...[[1190,roof],[1390,roof],[1550,roof],[plate,roof],[plate,650],[1964,650],[2476,650],[well,650]]
   .map(([u,v])=>[u,v,u<2000?m.live:routed])];
 return {lines,contacts,arms:[[x,y,r,angle,m.turn===1],[x,y,r,angle+Math.PI,m.turn===1]],angle};
}
export function windows(m,t){
 return [660,690,726].map((x,i)=>{
  const lit=((m.inspection??t)+i*.78)%4.8;
  return {x,lit,warm:m.feed===1||lit<2.8};
 });
}
export function liftDots(m){
 const dots=[],offset=q((1-m.lift)*travel);
 if(m.driving)for(let v=690+q(offset%32);v<792+offset;v+=32)dots.push(v);
 return dots;
}
export function sources({machine:m,time:t,items,heroes}){
 const lights=lamps.map(([x,y])=>[x,y-32,340,1.04+.055*Math.sin(7*t+x),0]);
 const {lines,contacts,arms}=circuitPaths(m);
 for(const [x,y,len,angle,on] of [...lines,...arms]){
  if(!on)continue;
  const dx=Math.cos(angle),dy=Math.sin(angle);
  for(let u=pulseStart(t);u<len;u+=62){
   // Ease the glow at the clipped ends to avoid a flash on wraparound.
   const power=.8*Math.min(1,u/15,(len-u)/15);
   lights.push([x+dx*q(u),y+dy*q(u),110,power,2]);
  }
 }
 for(const [x,y,on] of contacts)if(on)lights.push([x,y,174,.81,2]);
 for(const {x,warm} of windows(m,t))lights.push([x,978,110,.68,warm?0:2]);
 if(m.broken)lights.push([1190,1210,175,.85,m.live?2:0]);
 else lights.push([1006,1210,163,.95,2]);
 for(const x of [690,760,828])lights.push([x,1278,96,.56,0]);
 if(m.driving)for(const v of liftDots(m))for(const dx of [-86,86])lights.push([plate+dx,v,112,.68,0]);
 if(docked(m))for(let u=1854;u<2200;u+=48)lights.push([u+q(t*140%48),740,98,.75,2]);
 // The blue light leaking through the transformation field catches passing armor.
 for(const x of [580,944])lights.push([x,1230,170,.58,2]);
 const phase=(m.inspection??t)*1.65;
 lights.push([704+28*Math.cos(phase),956+16*Math.sin(phase*2),210,1-.5*m.feed,0]);
 for(const item of items)lights.push([item.x,item.y+18,180,.95,0]);
 if(m.press>.58&&m.press<1)lights.push([442,1250,190,Math.sin(Math.PI*(m.press-.58)/.42),0]);
 if(m.preview||m.fuse)lights.push([heroes[2].x,1220,204,1,0]);
 sparkLights(lights,m);
 if(m.driving||docked(m))lights.push([plate,806,215,1,0]);
 if(docked(m))lights.push([pivot.x,pivot.y,198,.95,2]);
 if(m.feed===1)lights.push([well,1176,194,1,2]);
 if(m.build)lights.push([well,1226-100*Math.min(1,m.build/.64),162,1,0]);
 if(m.door)lights.push([3078,1190,230,m.door,0]);
 return lights;
}

export function sparkLights(lights,m){
 if(m.spark){
  const p=m.spark;
  lights.push([p.x,p.y,344,1.38*(1-(m.build||0)),0]);
  if(p.flight&&p.arc)for(const x of [p.arc.left,p.arc.right])lights.push([x,p.arc.y,185,1.1,2]);
 }
}
