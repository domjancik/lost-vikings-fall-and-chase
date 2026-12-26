// Opt-in One More Thing lighting trial. Normals and tint ramps are prepared
// offline. No readback of the game canvas and no shadow or ambient multiply.
import {snapPixel as q} from '../../render/pixel-grid.js';
import {roof,plate,well,pivot,docked,travel} from './campaign.js';

export const trial=typeof location!=='undefined'&&new URLSearchParams(location.search).has('relief');
let enabled=trial&&new URLSearchParams(location.search).get('relief')!=='0';
let atlas,active,overlay,buffer,packed;
export const settings={strength:200,fill:55,heroes:150,heroFill:55};
const frames=new WeakMap();
export function setLighting(on){enabled=!!on}
export function lightingEnabled(){return enabled}
export function sheetKey(src){
 return new URL(src).pathname.split('/assets/').pop();
}
export function unpack(bytes){
 const header=bytes.indexOf(10);
 const {sheets,palette,colors}=JSON.parse(new TextDecoder().decode(bytes.subarray(0,header)));
 let offset=header+1;
 for(const [key,sheet] of Object.entries(sheets)){
  // Classify the baked atlas once. The production hostname also starts with "vikings".
  sheet.hero=/^vikings\d+\//.test(key);
  const end=offset+sheet.width*sheet.height*6;
  sheet.data=bytes.subarray(offset,end);
  offset=end;
 }
 if(offset!==bytes.length||palette.length!==128)throw Error('Bad relief data');
 return {sheets,palette,ramps:Uint8Array.from(colors.flat())};
}
async function load(){
 const response=await fetch('assets/nightshift/relief.bin');
 if(!response.ok)throw Error('Relief data unavailable');
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
 atlas=unpack(new Uint8Array(await new Response(stream).arrayBuffer()));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 overlay=canvas.getContext('2d');buffer=overlay.createImageData(128,128);
 packed=new Uint32Array(buffer.data.buffer);
 atlas.colors=atlas.palette.map(rgb=>new Uint32Array(new Uint8Array([...rgb,255]).buffer)[0]);
 return true;
}
export const ready=trial?load().catch(e=>{console.warn(e);return false}):null;

export const lamps=[[110,1040],[1502,520],[2602,470],[3204,862]];
// Share the actual conductor paths, switch angles and pulse clock with drawing.
export const pulseStart=t=>t*152%62;
export function circuitPaths(m){
 const routed=m.turn===1||m.east;
 const swing=m.feed*m.feed*(3-2*m.feed);
 const angle=Math.PI/2*(1-m.turn*m.turn*(3-2*m.turn))-Math.sin(m.kick*Math.PI/.36)*.24;
 const {x,y,r}=pivot;
 const lines=[
  [754,1210,436,0,m.broken],[1190,1210,1210-roof,-Math.PI/2,m.live],
  [1190,roof,200,0,m.live],[1550,roof,218,0,m.live],[plate,roof,650-roof,Math.PI/2,m.live],
  [plate,650,196,0,m.live],[2476,650,304,0,routed],[well,790,420,Math.PI/2,routed&&m.feed===1],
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
 if(m.spark){
  const p=m.spark;
  lights.push([p.x,p.y,344,1.38*(1-(m.build||0)),0]);
  if(p.flight&&p.arc)for(const x of [p.arc.left,p.arc.right])lights.push([x,p.arc.y,185,1.1,2]);
 }
 if(m.driving||docked(m))lights.push([plate,806,215,1,0]);
 if(docked(m))lights.push([pivot.x,pivot.y,198,.95,2]);
 if(m.feed===1)lights.push([well,1176,194,1,2]);
 if(m.build)lights.push([well,1226-100*Math.min(1,m.build/.64),162,1,0]);
 if(m.door)lights.push([3078,1190,230,m.door,0]);
 return lights;
}

// Scope the inverse camera transform to this pass. Hero transition masks use
// their own offscreen camera. Nested draws must restore the outer pass.
export function withLights(ctx,s,draw){
 if(!enabled||!atlas||s.level.mechanic!=='nightshift')return draw();
 const previous=active;
 active={ctx,world:ctx.getTransform().inverse(),lights:sources(s)};
 try{return draw()}finally{active=previous}
}

function points(image,u,v,w,h){
 let entry=frames.get(image);
 if(!entry){
  const sheet=atlas.sheets[sheetKey(image.src)];
  if(!sheet||image.naturalWidth!==sheet.width||image.naturalHeight!==sheet.height)return null;
  entry={sheet,cache:new Map()};frames.set(image,entry);
 }
 const key=((v*1024+u)*256+w)*256+h;
 if(entry.cache.has(key))return entry.cache.get(key);
 const {width,data}=entry.sheet,tiles=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=6*((v+y)*width+u+x);
  if(!data[i+3])continue;
  const tile=(y>>4)*8+(x>>4);
  (tiles[tile]??=[]).push(x,y,data[i]-127.5,data[i+1]-127.5,data[i+2]-127.5,data[i+3],(data[i+4]+256*data[i+5])*8);
 }
 // Compact native 16px tiles so distant pulses never visit the inner loop.
 const blocks=[];
 tiles.forEach((list,i)=>blocks.push({x:(i%8)*32+16,y:(i>>3)*32+16,list:new Float32Array(list)}));
 const result={blocks,hero:entry.sheet.hero};
 entry.cache.set(key,result);
 return result;
}

export function litSprite(ctx,image,u,v,w,h,x,y,dw,dh){
 ctx.drawImage(image,u,v,w,h,x,y,dw,dh);
 if(!active||active.ctx!==ctx||ctx.globalAlpha!==1||w>128||h>128||!Number.isInteger(h)||dw!==2*w||dh!==2*h)return;
 const transform=ctx.getTransform();
 const cx=x+w,cy=y+h,r=Math.hypot(w,h);
 const px=transform.a*cx+transform.c*cy+transform.e,py=transform.b*cx+transform.d*cy+transform.f;
 if(px< -r||py< -r||px>ctx.canvas.width+r||py>ctx.canvas.height+r)return;
 const m=active.world.multiply(transform);
 const nearby=[];
 for(const [lx,ly,radius,power,tint] of active.lights){
  // Only rigid world transforms here. Transpose also handles a mirrored walk.
  const dx=lx-m.e,dy=ly-m.f;
  const sx=dx*m.a+dy*m.b-x,sy=dx*m.c+dy*m.d-y;
  const gapX=Math.max(0,Math.abs(sx-w)-w),gapY=Math.max(0,Math.abs(sy-h)-h);
  if(gapX*gapX+gapY*gapY<radius*radius)nearby.push([sx-1,sy-1,1/(radius*radius),power/127.5,tint,radius]);
 }
 if(!nearby.length)return;
 const frame=points(image,u,v,w,h);
 if(!frame)return;
 const {blocks,hero}=frame;
 const gain=settings.strength*.01*(hero?settings.heroes*.01:1);
 if(!gain)return;
 const fill=(hero?settings.heroFill:settings.fill)*.01;
 packed.fill(0,0,128*h);
 let changed=false;
 const lights=[];
 for(const {x:tx,y:ty,list} of blocks){
  lights.length=0;
  for(const light of nearby){
   const dx=light[0]+1-tx,dy=light[1]+1-ty;
   if(dx*dx+dy*dy<(light[5]+23)**2)lights.push(light);
  }
  if(!lights.length)continue;
  for(let i=0;i<list.length;i+=7){
   const a=list[i],b=list[i+1],nx=list[i+2],ny=list[i+3];
   const zone=list[i+5];
   const weight=zone===1?1:zone===2?Math.min(1,1.7*fill):fill;
   if(!weight)continue;
   const front=list[i+4]*55*fill;
   let best=.15,tone=-1;
   for(let j=0;j<lights.length;j++){
    const l=lights[j],dx=l[0]-2*a,dy=l[1]-2*b,d2=dx*dx+dy*dy;
    const fall=1-d2*l[2],dot=nx*dx+ny*dy+front;
    if(fall<=0||dot<=0)continue;
    const strength=gain*weight*dot*l[3]*fall*fall/Math.sqrt(d2+3025);
    if(strength>best){best=strength;tone=l[4]}
   }
   if(tone<0)continue;
   const color=atlas.ramps[list[i+6]+tone*2+(best<.42?0:best<.82?1:best<1.4?2:3)];
   if(color===255)continue;
   packed[128*b+a]=atlas.colors[color];changed=true;
  }
 }
 if(changed){
  overlay.putImageData(buffer,0,0,0,0,w,h);
  ctx.drawImage(overlay.canvas,0,0,w,h,x,y,dw,dh);
 }
}
