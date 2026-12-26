// Opt-in One More Thing lighting trial. Normals and tint ramps are prepared
// offline. No readback of the game canvas and no shadow or ambient multiply.
import {roof,plate,well,pivot,docked} from './campaign.js';

export const trial=typeof location!=='undefined'&&new URLSearchParams(location.search).has('relief');
let enabled=trial&&new URLSearchParams(location.search).get('relief')!=='0';
let atlas,active,overlay,buffer,packed;
const frames=new WeakMap();
export function setLighting(on){enabled=!!on}
export function lightingEnabled(){return enabled}
export function unpack(bytes){
 const header=bytes.indexOf(10);
 const {sheets,palette}=JSON.parse(new TextDecoder().decode(bytes.subarray(0,header)));
 let offset=header+1;
 for(const sheet of Object.values(sheets)){
  const end=offset+sheet.width*sheet.height*6;
  sheet.data=bytes.subarray(offset,end);
  offset=end;
 }
 if(offset!==bytes.length||palette.length!==128)throw Error('Bad relief data');
 return {sheets,palette};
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
export function sources({machine:m,time:t,items,heroes}){
 const lights=lamps.map(([x,y])=>[x,y-32,275,.94+.055*Math.sin(7*t+x),0]);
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
 if(m.live)for(const [x,y] of [[1190,1210],[1190,roof],[1550,roof],[plate,650]])lights.push([x,y,166,.79,2]);
 if(m.driving||docked(m))lights.push([plate,806,215,1,0]);
 if(docked(m))lights.push([pivot.x,pivot.y,198,.95,2]);
 if(m.feed===1)lights.push([well,1176,194,1,2]);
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
  const sheet=atlas.sheets[image.src.split('?')[0].split('/assets/').pop()];
  if(!sheet||image.naturalWidth!==sheet.width||image.naturalHeight!==sheet.height)return null;
  entry={sheet,cache:new Map()};frames.set(image,entry);
 }
 const key=((v*1024+u)*256+w)*256+h;
 if(entry.cache.has(key))return entry.cache.get(key);
 const {width,data}=entry.sheet,list=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=6*((v+y)*width+u+x);
  if(data[i]||data[i+1])list.push(x,y,data[i]-127.5,data[i+1]-127.5,i);
 }
 const result={list:new Float32Array(list),data};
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
  if(Math.hypot(sx-w,sy-h)<radius+r)nearby.push([sx-1,sy-1,1/(radius*radius),power/127.5,tint]);
 }
 if(!nearby.length)return;
 const frame=points(image,u,v,w,h);
 if(!frame)return;
 const {list,data}=frame;
 packed.fill(0,0,128*h);
 let changed=false;
 for(let i=0;i<list.length;i+=5){
  const a=list[i],b=list[i+1],nx=list[i+2],ny=list[i+3];
  let best=.16,tone=-1;
  for(let j=0;j<nearby.length;j++){
   const l=nearby[j],dx=l[0]-2*a,dy=l[1]-2*b,d2=dx*dx+dy*dy;
   const fall=1-d2*l[2],dot=nx*dx+ny*dy;
   if(fall<=0||dot<=0)continue;
   const strength=dot*l[3]*fall*fall/Math.sqrt(d2+900);
   if(strength>best){best=strength;tone=l[4]}
  }
  if(tone<0)continue;
  const color=data[list[i+4]+2+tone+(best>.46?1:0)];
  if(color===255)continue;
  packed[128*b+a]=atlas.colors[color];changed=true;
 }
 if(changed){
  overlay.putImageData(buffer,0,0,0,0,w,h);
  ctx.drawImage(overlay.canvas,0,0,w,h,x,y,dw,dh);
 }
}
