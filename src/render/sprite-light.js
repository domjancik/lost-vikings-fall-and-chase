// Opt-in native palette lighting. Load only the current room's normal maps.
const mode=typeof location==='undefined'?null:new URLSearchParams(location.search).get('relief');
export const trial=mode!==null;
export const lightRooms={nightshift:19,sewer:10,freight:7,clockwork:3};
export const trialRoom=Object.hasOwn(lightRooms,mode)?mode:'nightshift';
let enabled=trial&&mode!=='0',loaded,request=0;
let atlas,active,overlay,buffer,packed;
export const settings={strength:100,fill:22,heroes:200,heroFill:15};
let frames=new WeakMap();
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
export async function selectLighting(room){
 const id=++request;
 loaded=null;
 try{
 const response=await fetch('assets/'+room+'/relief.bin');
 if(!response.ok)throw Error('Relief data unavailable');
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
 const next=unpack(new Uint8Array(await new Response(stream).arrayBuffer()));
 if(id!==request)return false;
 atlas=next;frames=new WeakMap();loaded=room;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=224;
 overlay=canvas.getContext('2d');buffer=overlay.createImageData(224,224);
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
  const tile=(y>>4)*16+(x>>4);
  (tiles[tile]??=[]).push(x,y,data[i]-127.5,data[i+1]-127.5,data[i+2]-127.5,data[i+3],(data[i+4]+256*data[i+5])*8);
 }
 // Compact native 16px tiles so distant pulses never visit the inner loop.
 const blocks=[];
 tiles.forEach((list,i)=>blocks.push({x:(i%16)*32+16,y:(i>>4)*32+16,list:new Float32Array(list)}));
 const result={blocks,hero:entry.sheet.hero};
 entry.cache.set(key,result);
 return result;
}

export function litSprite(ctx,image,u,v,w,h,x,y,dw,dh){
 if(arguments.length===6){
  ctx.drawImage(image,u,v,w,h);
  return shadeSprite(ctx,image,0,0,image.naturalWidth,image.naturalHeight,u,v,w,h);
 }
 ctx.drawImage(image,u,v,w,h,x,y,dw,dh);
 shadeSprite(ctx,image,u,v,w,h,x,y,dw,dh);
}
export function shadeSprite(ctx,image,u,v,w,h,x,y,dw,dh){
 if(!active||active.ctx!==ctx||ctx.globalAlpha!==1||!image.src||w>224||h>224||!Number.isInteger(w)||!Number.isInteger(h)||dw!==2*w||dh!==2*h)return;
 const transform=ctx.getTransform();
 const cx=x+w,cy=y+h,r=Math.hypot(w,h);
 const px=transform.a*cx+transform.c*cy+transform.e,py=transform.b*cx+transform.d*cy+transform.f;
 if(px< -r||py< -r||px>ctx.canvas.width+r||py>ctx.canvas.height+r)return;
 const m=active.world.multiply(transform);
 const nearby=[];
 for(const [lx,ly,radius,power,tint,cone] of active.lights){
  // Only rigid world transforms here. Transpose also handles a mirrored walk.
  const dx=lx-m.e,dy=ly-m.f;
  const sx=dx*m.a+dy*m.b-x,sy=dx*m.c+dy*m.d-y;
  const gapX=Math.max(0,Math.abs(sx-w)-w),gapY=Math.max(0,Math.abs(sy-h)-h);
  if(gapX*gapX+gapY*gapY<radius*radius)nearby.push([sx-1,sy-1,1/(radius*radius),power/127.5,tint,radius,cone]);
 }
 if(!nearby.length)return;
 const frame=points(image,u,v,w,h);
 if(!frame)return;
 const {blocks,hero}=frame;
 const gain=settings.strength*.01*(hero?settings.heroes*.01:1);
 if(!gain)return;
 const fill=(hero?settings.heroFill:settings.fill)*.01;
 packed.fill(0,0,224*h);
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
    if(l[6]){
     const beam=l[6],rx=-dx*m.a-dy*m.c,ry=-dx*m.b-dy*m.d;
     if(rx*beam.face<0||Math.abs(ry-rx*(beam.aimSlope||0))>Math.abs(rx)*.36+14)continue;
    }
    const strength=gain*weight*dot*l[3]*fall*fall/Math.sqrt(d2+3025);
    if(strength>best){best=strength;tone=l[4]}
   }
   if(tone<0)continue;
   const color=atlas.ramps[list[i+6]+tone*2+(best<.42?0:best<.82?1:best<1.4?2:3)];
   if(color===255)continue;
   packed[224*b+a]=atlas.colors[color];changed=true;
  }
 }
 if(changed){
  overlay.putImageData(buffer,0,0,0,0,w,h);
  ctx.drawImage(overlay.canvas,0,0,w,h,x,y,dw,dh);
 }
}
