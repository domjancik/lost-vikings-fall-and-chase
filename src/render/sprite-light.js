import {retainRaster} from './native-upload.js';
import {profile} from './frame-profile.js';
import {nativeRotation} from '../levels/freight/rotor.js?v=orbit113';
// Opt-in native palette lighting. Load only the current room's normal maps.
const mode=typeof location==='undefined'?null:new URLSearchParams(location.search).get('relief');
export const trial=mode!==null;
export const lightRooms={nightshift:19,sewer:10,freight:7,clockwork:3,momentum:2,warden:5,chair:20,alehall:11,orbit:8,lode:9,observatory:17};
export const trialRoom=Object.hasOwn(lightRooms,mode)?mode:'nightshift';
let enabled=trial&&mode!=='0',loaded,request=0;
const MAX_NATIVE=384;
// A 16x16 native tile spans 32 world units. Round its half-diagonal up
// and leave a small rounding margin when rejecting a whole group.
const TILE_RADIUS=23,MIN_LIGHT=.15,CULL_LIMIT=MIN_LIGHT-1e-6;
let atlas,active,overlay,buffer,packed;
export const settings={strength:100,fill:22,heroes:200,heroFill:15};
let frames=new WeakMap();
let gpu;
export const gpuStatus={backend:'canvas',hits:0,batches:0};
const flag=trial&&new URLSearchParams(location.search).get('gpu');
// Unrestricted comparison is limited to the local regression harness.
const probe=flag==='probe'&&location.hostname==='localhost';
const residentRequested=trial&&(flag==='resident'||new URLSearchParams(location.search).get('resident')==='1');
const autoKey=room=>'fall-auto-'+(residentRequested?'resident-':'')+room;
const verified=new Set(['momentum','warden','orbit','observatory','freight','clockwork']);
const choices=new Map(),temporary=new Map();
const modes=['auto','canvas','webgpu'],storageKey='fall-renderer-mode';
let initializing,preference='auto',resident=false;
if(trial)try{
 const saved=localStorage.getItem(storageKey);
 if(modes.includes(saved))preference=saved;
 for(const room of verified){
  const choice=sessionStorage.getItem(autoKey(room));
  if(choice!==null)choices.set(room,choice==='gpu');
 }
}catch{}
if(flag==='1'||probe||flag==='resident')preference='webgpu';
const allowed=room=>trial&&(probe||verified.has(room));
const selected=room=>allowed(room)&&(temporary.get(room)??(preference==='webgpu'||preference==='auto'&&!!choices.get(room)));
function syncMode(){
 gpuStatus.eligible=allowed(loaded);
 gpuStatus.selected=selected(loaded);
 if(!gpuStatus.selected)gpuStatus.active=false;
}
export function rendererMode(){return preference}
export function setRendererMode(mode){
 if(!modes.includes(mode))throw Error('Invalid renderer');
 preference=mode;
 if(trial)try{
  localStorage.setItem(storageKey,mode);
  const url=new URL(location.href);
  if(['1','resident'].includes(url.searchParams.get('gpu'))){
   url.searchParams.set('gpu','bench');history.replaceState(null,'',url);
  }
 }catch{}
 syncMode();
 if(gpuStatus.selected)prepareGPU().catch(()=>{});
 else gpu?.release();
}
export function chooseGPU(on,room=loaded){
 if(on===null)temporary.delete(room);else temporary.set(room,on);
 syncMode();
}
export function finishGPU(on,room){
 temporary.delete(room);
 if(typeof on==='boolean'&&verified.has(room)){
  choices.set(room,on);
  try{sessionStorage.setItem(autoKey(room),on?'gpu':'canvas')}catch{}
 }
 syncMode();
 if(!gpuStatus.selected&&room===loaded)gpu?.release();
}
export async function prepareGPU(room=loaded){
 if(!allowed(room))throw Error('Canvas only in this room');
 if(!initializing)initializing=import('./light-gpu.js').then(async module=>{
  gpu=await module.openLightingGPU(gpuStatus,residentRequested);
  gpuStatus.backend='webgpu';
 }).catch(e=>{gpuStatus.error=String(e);console.warn(e)});
 await initializing;
 if(room!==loaded)throw Error('Room changed during test');
 if(gpuStatus.backend!=='webgpu')throw Error(gpuStatus.error||'WebGPU unavailable');
}
export function beginLighting(lights){
 gpuStatus.active=false;gpuStatus.resident=false;resident=false;
 if(!gpu||!atlas||!loaded||!selected(loaded)||gpuStatus.backend!=='webgpu')return;
 try{
  gpuStatus.resident=resident=residentRequested&&(loaded==='orbit'||loaded==='freight');
  if(profile)profile.measure('lightPrep',()=>gpu.begin(atlas,lights,settings,resident));
  else gpu.begin(atlas,lights,settings,resident);
  gpuStatus.active=!!lights?.length;
 }catch(e){gpu.stop(e)}
}
export function lightingScene(ctx,room,draw,lights){
 const scene=c=>withLights(c,room,()=>draw(c),lights);
 if(!resident||!gpuStatus.active)return scene(ctx);
 return gpu.scene(ctx,scene);
}
export function setLighting(on){enabled=!!on}
export function lightingEnabled(){return enabled}
// The UI remembers the toggle even when the gain slider is at zero.
export function lightingActive(){return enabled&&settings.strength>0}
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
export function unloadLighting(){
 request++;
 gpuStatus.active=false;
 gpuStatus.room=null;
 gpu?.release();
 loaded=null;atlas=null;frames=new WeakMap();syncMode();
}
export async function selectLighting(room){
 unloadLighting();
 const id=request;
 try{
 const response=await fetch('assets/'+room+'/relief.bin');
 if(!response.ok)throw Error('Relief data unavailable');
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'));

 const next=unpack(new Uint8Array(await new Response(stream).arrayBuffer()));
 if(id!==request)return false;
 atlas=next;loaded=room;gpuStatus.room=room;syncMode();
 // Start asynchronously. Canvas lighting already works while the driver compiles.
 if(selected(room))prepareGPU(room).catch(()=>{});
 const canvas=document.createElement('canvas');canvas.width=canvas.height=MAX_NATIVE;
 overlay=canvas.getContext('2d');buffer=overlay.createImageData(MAX_NATIVE,MAX_NATIVE);
 packed=new Uint32Array(buffer.data.buffer);
 atlas.colors=atlas.palette.map(rgb=>new Uint32Array(new Uint8Array([...rgb,255]).buffer)[0]);
 return true;
 }catch(e){console.warn(e);return false}
}

// Scope the inverse camera transform to this pass. Hero transition masks use
// their own offscreen camera. Nested draws must restore the outer pass.
export function withLights(ctx,room,draw,lights){
 if(!enabled||!atlas||room!==loaded||!lights?.length||!settings.strength)return draw();
 const previous=active;
 active={ctx,world:ctx.getTransform().inverse(),lights};
 try{return draw()}finally{active=previous}
}

// A native assembly can be the input of a second operation (e.g. rotation).
// Reuse the same crop list for its normal map, lazily and per room palette.
const assemblies=new WeakMap();
export function registerAssembly(frame,image,crops){
 assemblies.set(frame,{image,crops});
 return frame;
}
function assembledSheet(frame,{image,crops}){
 const source=atlas.sheets[sheetKey(image.src)];
 if(!source)return null;
 const {width,height}=frame,data=new Uint8Array(width*height*6);
 for(const [u,v,w,h,x,y] of crops){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const from=((v+j)*source.width+u+i)*6;
   if(source.data[from+3])data.set(source.data.subarray(from,from+6),((y+j)*width+x+i)*6);
  }
 }
 return {data,width,height};
}
export function withoutLights(draw){
 const pass=active;active=null;
 try{return draw()}finally{active=pass}
}
function points(image,u,v,w,h){
 let entry=frames.get(image);
 if(!entry){
  const assembly=assemblies.get(image);
  const sheet=assembly?assembledSheet(image,assembly):atlas.sheets[sheetKey(image.src)];
  if(!sheet||image.width!==sheet.width||image.height!==sheet.height)return null;
  entry={sheet,cache:new Map()};frames.set(image,entry);
 }
 const key=((v*1024+u)*512+w)*512+h;
 if(entry.cache.has(key))return entry.cache.get(key);
 const {width,data}=entry.sheet,tiles=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=6*((v+y)*width+u+x);
  if(!data[i+3])continue;
  const zone=data[i+3],tile=((y>>4)*32+(x>>4))*3+zone-1;
  const nx=data[i]-127.5,ny=data[i+1]-127.5,nz=data[i+2]-127.5;
  const block=tiles[tile]??={x:(x&~15)*2+16,y:(y&~15)*2+16,zone,list:[],side:0,front:0};
  block.side=Math.max(block.side,nx*nx+ny*ny);
  block.front=Math.max(block.front,nz*nz);
  block.list.push(x,y,nx,ny,nz,(data[i+4]+256*data[i+5])*8);
 }
 // Compact native 16px tiles so distant pulses never visit the inner loop.
 const blocks=[];
 tiles.forEach(block=>{block.list=new Float32Array(block.list);blocks.push(block)});
 const result={blocks,hero:entry.sheet.hero};
 entry.cache.set(key,result);
 return result;
}

// Native sources remain attached to cached art, never to a particular
// room's light list or palette. Cache hits reevaluate light at draw time.
const sources=new WeakMap(),surfaces=new WeakMap();
// A color-graded copy has the same texel coordinates as its original sheet.
export function registerSurface(copy,original){
 surfaces.set(copy,original);
 return copy;
}
export function lightsNear(ctx,x,y,r){
 if(active?.ctx!==ctx)return false;
 const m=active.world.multiply(ctx.getTransform()),p=m.transformPoint({x,y});
 return active.lights.some(([u,v,d])=>(p.x-u)**2+(p.y-v)**2<(d+r)**2);
}
export function withNativeLights(parent,g,x,y,degrees,pivot,draw){
 const pass=active;
 if(pass?.ctx!==parent)return draw();
 const world=pass.world.multiply(parent.getTransform()).translate(x,y)
   .rotate(degrees).scale(2).translate(-pivot,-pivot);
 active={ctx:g,world,lights:pass.lights};
 try{return draw()}finally{active=pass}
}

export function registerRotation(frame,image,cx,cy,px,py,degrees,crop,rgba){
 if(residentRequested)retainRaster(frame,rgba);
 if(trial&&rgba)rotationMasks.set(frame,rgba);
 sources.set(frame,{image,cx,cy,px,py,degrees,crop});
 return frame;
}
export function nativeComposite(width,height,compose){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const g=canvas.getContext('2d'),parts=[];
 g.imageSmoothingEnabled=false;
 compose((image,u,v,w,h,x,y,angle=0)=>{
  parts.push({image,u,v,w,h,x,y,angle});
  g.save();g.translate(x,y);g.rotate(angle);
  paintCrop(g,image,u,v,w,h,-w/2,-h/2,false);g.restore();
 });
 sources.set(canvas,{parts});
 return canvas;
}
// Resolve angled parts on their native grid before the camera samples them.
// Reuse one scratch surface per frame size, even across animation states.
const scratch=new Map();
function drawComposite(ctx,frame,parts,x,y){
 const {width,height}=frame,key=width+'x'+height;
 let g=scratch.get(key);
 if(!g){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;scratch.set(key,g);
 }
 g.clearRect(0,0,width,height);
 const paint=nativePartPainter(ctx,g,x,y,0,false,0,0,2*Math.hypot(width,height));
 try{
  for(const p of parts){
   g.setTransform(1,0,0,1,p.x,p.y);g.rotate(p.angle);
   paint(p.image,p.u,p.v,p.w,p.h,-p.w/2,-p.h/2);
  }
 }finally{g.resetTransform()}
 ctx.drawImage(g.canvas,x,y,width*2,height*2);
}
export function drawWorldSprite(ctx,image,u,v,w,h,x,y,dw,dh){
 if(active?.ctx===ctx&&arguments.length===6&&w===2*image.width&&h===2*image.height){
  const source=sources.get(image);
  if(source?.parts&&lightsNear(ctx,u+w/2,v+h/2,Math.hypot(w,h)/2))return drawComposite(ctx,image,source.parts,u,v);
  if(source?.image)return litRaster(ctx,image,source.image,u,v,source.cx,source.cy,source.px,source.py,source.degrees,source.crop);
 }
 if(arguments.length===6){
  ctx.drawImage(image,u,v,w,h);
  return shadeSprite(ctx,image,0,0,image.width,image.height,u,v,w,h);
 }
 ctx.drawImage(image,u,v,w,h,x,y,dw,dh);
 shadeSprite(ctx,image,u,v,w,h,x,y,dw,dh);
}
export function shadeSprite(ctx,image,u,v,w,h,x,y,dw,dh,output){
 if(profile)return profile.measure('shade',()=>shade(ctx,image,u,v,w,h,x,y,dw,dh,output));
 return shade(ctx,image,u,v,w,h,x,y,dw,dh,output);
}
function shade(ctx,image,u,v,w,h,x,y,dw,dh,output){
 image=surfaces.get(image)||image;
 if(!active||active.ctx!==ctx||ctx.globalAlpha!==1||(!image.src&&!assemblies.has(image))||w>MAX_NATIVE||h>MAX_NATIVE||!Number.isInteger(w)||!Number.isInteger(h)||dw!==2*w||dh!==2*h)return;
 const transform=ctx.getTransform();
 const cx=x+w,cy=y+h,r=Math.hypot(w,h);
 const px=transform.a*cx+transform.c*cy+transform.e,py=transform.b*cx+transform.d*cy+transform.f;
 if(px< -r||py< -r||px>ctx.canvas.width+r||py>ctx.canvas.height+r)return;
 const m=active.world.multiply(transform);
 // A prepared crop has already been culled against this exact light list.
 // On a miss leave the lazy CPU point construction behind the distance check.
 const fast=!resident&&gpuStatus.active&&!output&&m.a===1&&m.d===1&&!m.b&&!m.c;
 if(fast){
  const cached=frames.get(image)?.cache.get(((v*1024+u)*512+w)*512+h);
  if(cached)try{
   if(gpu.paint(ctx,cached,m,active.lights,x,y,w,h,true))return;
  }catch(e){gpu.stop(e)}
 }
 const nearby=[];
 for(const [lx,ly,radius,power,tint,cone] of active.lights){
  // Only rigid world transforms here. Transpose also handles a mirrored walk.
  const dx=lx-m.e,dy=ly-m.f;
  const sx=dx*m.a+dy*m.b-x,sy=dx*m.c+dy*m.d-y;
  const gapX=Math.max(0,Math.abs(sx-w)-w),gapY=Math.max(0,Math.abs(sy-h)-h);
  // Keep numeric fields separate from the optional beam object in the hot loop.
  if(gapX*gapX+gapY*gapY<radius*radius)nearby.push({
   x:sx-1,y:sy-1,falloff:1/(radius*radius),power:power/127.5,tint,reach:(radius+TILE_RADIUS)**2,cone
  });
 }
 if(!nearby.length)return;
 const frame=points(image,u,v,w,h);
 if(!frame)return;
 if(resident&&gpuStatus.active&&(!output||output.degrees!==undefined)){
  if(gpu.shade(ctx,frame,m,nearby,x,y,w,h,output))return;
 }
 if(fast&&gpuStatus.active){
  try{if(gpu.paint(ctx,frame,m,active.lights,x,y,w,h))return}
  catch(e){gpu.stop(e);gpuStatus.active=false}
 }
 const {blocks,hero}=frame;
 const gain=settings.strength*.01*(hero?settings.heroes*.01:1);
 if(!gain)return;
 const fill=(hero?settings.heroFill:settings.fill)*.01;
 for(let y=0;y<h;y++)packed.fill(0,y*MAX_NATIVE,y*MAX_NATIVE+w);
 let changed=false;
 const lights=[];
 for(const {x:tx,y:ty,list,zone,side,front:high} of blocks){
  const weight=zone===1?1:zone===2?Math.min(1,1.7*fill):fill;
  if(!weight)continue;
  // Cauchy-Schwarz bounds the normalized dot by the longest adjusted
  // normal. Even its best possible angle must clear the first palette step.
  const scale=gain*weight,limit=scale*Math.sqrt(side+high*fill*fill);
  lights.length=0;
  for(const light of nearby){
   const dx=light.x+1-tx,dy=light.y+1-ty;
   const d2=dx*dx+dy*dy;
   if(d2>=light.reach||limit*light.power<CULL_LIMIT)continue;
   const nearest=Math.max(0,Math.sqrt(d2)-TILE_RADIUS);
   const fall=1-nearest*nearest*light.falloff;
   if(limit*light.power*fall*fall>=CULL_LIMIT)lights.push(light);
  }
  if(!lights.length)continue;
  for(let i=0;i<list.length;i+=6){
   const a=list[i],b=list[i+1],nx=list[i+2],ny=list[i+3];
   const front=list[i+4]*55*fill;
   let best=MIN_LIGHT,tone=-1;
   for(let j=0;j<lights.length;j++){
    const l=lights[j],dx=l.x-2*a,dy=l.y-2*b,d2=dx*dx+dy*dy;
    const fall=1-d2*l.falloff,dot=nx*dx+ny*dy+front;
    if(fall<=0||dot<=0)continue;
    if(l.cone){
     const beam=l.cone,rx=-dx*m.a-dy*m.c,ry=-dx*m.b-dy*m.d;
     if(rx*beam.face<0||Math.abs(ry-rx*(beam.aimSlope||0))>Math.abs(rx)*.36+14)continue;
    }
    const strength=scale*dot*l.power*fall*fall/Math.sqrt(d2+3025);
    if(strength>best){best=strength;tone=l.tint}
   }
   if(tone<0)continue;
   const color=atlas.ramps[list[i+5]+tone*2+(best<.42?0:best<.82?1:best<1.4?2:3)];
   if(color===255)continue;
   packed[MAX_NATIVE*b+a]=atlas.colors[color];changed=true;
  }
 }
 if(changed){
  if(output)return output(packed,MAX_NATIVE);
  overlay.putImageData(buffer,0,0,0,0,w,h);
  ctx.drawImage(overlay.canvas,0,0,w,h,x,y,dw,dh);
 }
}

// A composed actor has no atlas URL of its own. Shade its original crops
// inside the same clips and transforms that assemble its native animation.
let part;
export function nativePartPainter(parent,g,x,y,degrees,mirror,pivotX,pivotY,radius=160){
 const pass=active;
 const nearby=pass&&pass.ctx===parent&&settings.strength&&
    pass.lights.some(([u,v,r])=>(x-u)**2+(y-v)**2<(r+radius)**2);
 const world=nearby&&pass.world.multiply(parent.getTransform()).translate(x,y)
  .rotate(degrees).scale(mirror?-2:2,2).translate(-pivotX,-pivotY);
 const layer=nearby&&{ctx:g,world,lights:pass.lights};
 return (image,u,v,w,h,a,b)=>{
  let painted=false;
  if(layer){
   g.save();g.scale(.5,.5);active=layer;
   try{shadeSprite(g,image,u,v,w,h,a*2,b*2,w*2,h*2,()=>{painted=true})}
   finally{active=pass;g.restore()}
  }
  paintCrop(g,image,u,v,w,h,a,b,painted);
 };
}
function paintCrop(g,image,u,v,w,h,a,b,painted){
  if(!painted&&!trial)return g.drawImage(image,u,v,w,h,a,b,w,h);
  // Composite before applying the animated clip. Repeating the clip on
  // the overlay would change the coverage along the shell and leg edges.
  if(!part){
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=MAX_NATIVE;part=canvas.getContext('2d');
  }
  part.clearRect(0,0,w,h);
  part.drawImage(image,u,v,w,h,0,0,w,h);
  if(painted){
   overlay.putImageData(buffer,0,0,0,0,w,h);
   part.drawImage(overlay.canvas,0,0,w,h,0,0,w,h);
  }
  g.drawImage(part.canvas,0,0,w,h,a,b,w,h);
}

// Cache source texel indices alongside each immutable rotated frame.
// The lighting changes independently of the cached pose. Clip to the
// actual alpha mask, including occlusion by fixed fan housings.
const samples=new WeakMap(),rotationMasks=new WeakMap();
let rasterBuffer,rasterPixels;
function litRaster(ctx,frame,image,x,y,cx,cy,px,py,degrees,crop){
 const {width,height}=frame;
 ctx.drawImage(frame,x,y,width*2,height*2);
 if(!active||active.ctx!==ctx||!settings.strength)return;
 const [u,v,w,h]=crop||[0,0,image.naturalWidth,image.naturalHeight];
 let painted=false;
 ctx.save();
 ctx.translate(x+2*cx,y+2*cy);ctx.rotate(degrees*Math.PI/180);
 try{
  const apply=(colors,stride)=>{
   let map=samples.get(frame);
   if(!map){
    const sample=nativeRotation(width,height,cx,cy,degrees/5);
    // Both rotation producers already own the post-mask pixels. Preserve
    // occlusion without synchronizing the canvas back to the CPU.
    const mask=rotationMasks.get(frame)??frame.getContext('2d').getImageData(0,0,width,height).data;
    rotationMasks.delete(frame);
    const pairs=[];
    let left=width,top=height,right=-1,bottom=-1;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
     if(mask[(y*width+x)*4+3]!==255)continue;
     const source=sample(x,y);
     if(source<0)continue;
     const sx=source%width-cx+px,sy=Math.floor(source/width)-cy+py;
     if(sx<0||sx>=w||sy<0||sy>=h)continue;
     pairs.push(y*stride+x,sy*stride+sx);
     left=Math.min(left,x);right=Math.max(right,x);
     top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    map={pairs:Uint32Array.from(pairs),left,top,right,bottom};
    samples.set(frame,map);
   }
   if(!rasterBuffer){
    rasterBuffer=overlay.createImageData(MAX_NATIVE,MAX_NATIVE);
    rasterPixels=new Uint32Array(rasterBuffer.data.buffer);
   }
   const {pairs,left,top,right,bottom}=map;
   if(!pairs.length)return;
   for(let y=top;y<=bottom;y++)rasterPixels.fill(0,y*stride+left,y*stride+right+1);
   for(let i=0;i<pairs.length;i+=2)rasterPixels[pairs[i]]=colors[pairs[i+1]];
   overlay.putImageData(rasterBuffer,0,0,left,top,right-left+1,bottom-top+1);
   painted=true;
  };
  if(resident)Object.assign(apply,{cx,cy,px,py,degrees,width,height,x,y});
  shadeSprite(ctx,image,u,v,w,h,-2*px,-2*py,w*2,h*2,apply);
 }finally{ctx.restore()}
 if(painted){
  const {left,top,right,bottom}=samples.get(frame);
  const w=right-left+1,h=bottom-top+1;
  ctx.drawImage(overlay.canvas,left,top,w,h,x+2*left,y+2*top,w*2,h*2);
 }
}
