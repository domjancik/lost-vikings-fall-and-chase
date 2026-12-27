import {profile} from './frame-profile.js';
import {snapPixel as q,animationTime} from './pixel-grid.js';

// In world units. Clip the sampling rectangle, not the wave's origin, as
// the camera pans. A crest moves up the plume and dies away at its tip.
export function heatGeometry(bounds,view,time,phase=0,strength=1){
 const x=Math.ceil(Math.max(bounds.x,view.x)/2)*2,y=Math.ceil(Math.max(bounds.y,view.y)/2)*2;
 const right=Math.floor(Math.min(bounds.x+bounds.w,view.x+view.width)/2)*2;
 const bottom=Math.floor(Math.min(bounds.y+bounds.h,view.y+view.height)/2)*2;
 if(right<=x+2||bottom<=y)return null;
 const t=animationTime(time),strips=[];
 for(let sy=y;sy<bottom;sy+=2){
  const rise=(bounds.y+bounds.h-sy-2)/bounds.h;
  const wave=rise*Math.max(5,bounds.h*.16)-t*6+phase;
  const bend=Math.sin(wave)+.34*Math.sin(wave*1.93+t*2+phase);
  const offset=q(bend*2*strength*Math.sin(Math.PI*rise)**.65);
  if(!offset||Math.abs(offset)>=right-x)continue;
  const last=strips.at(-1);
  if(last&&last.offset===offset&&last.y+last.h===sy)last.h+=2;
  else strips.push({y:sy,h:2,offset});
 }
 return {region:{x,y,w:right-x,h:bottom-y},strips};
}

const buffers=new WeakMap();
// Call on the emitting layer, before the next depth pass. Only copy the
// visible native patch. Reuse storage across differently sized sources.
export function drawHeat(c,time,x,base,width,height,phase,strength){
 return profile?profile.measure('distortion',()=>renderEffect(c,time,x,base,width,height,phase,strength)):renderEffect(c,time,x,base,width,height,phase,strength);
}
function renderEffect(c,time,x,base,width,height,phase=0,strength=1){
 const t=c.getTransform?.();
 if(!t||t.a<=0||t.d<=0||t.b||t.c||strength<=0)return null;
 const view={x:-t.e/t.a,y:-t.f/t.d,width:c.canvas.width/t.a,height:c.canvas.height/t.d};
 const bounds={x:q(x-width/2),y:q(base-height),w:q(width),h:q(height)};
 const heat=heatGeometry(bounds,view,time,phase,strength);
 if(!heat?.strips.length)return heat;
 const {region:r,strips}=heat,w=r.w/2,h=r.h/2;
 if(c.refract?.(strips.map(({y,h,offset})=>({x:r.x+Math.max(0,-offset),sourceX:r.x+Math.max(0,offset),y,h,w:r.w-Math.abs(offset)}))))
  return {...heat,copiedPixels:w*h,drawnStrips:strips.length};
 let buffer=buffers.get(c.canvas);
 if(!buffer){
  buffer=document.createElement('canvas');
  buffer.width=w;buffer.height=h;
  buffers.set(c.canvas,buffer);
 }
 if(buffer.width<w)buffer.width=w;
 if(buffer.height<h)buffer.height=h;
 const b=buffer.getContext('2d');
 b.imageSmoothingEnabled=false;
 b.clearRect(0,0,w,h);
 b.drawImage(c.canvas,r.x*t.a+t.e,r.y*t.d+t.f,r.w*t.a,r.h*t.d,0,0,w,h);
 c.save();c.imageSmoothingEnabled=false;
 for(const strip of strips){
  const width=r.w-Math.abs(strip.offset);
  c.drawImage(buffer,Math.max(0,strip.offset)/2,(strip.y-r.y)/2,width/2,strip.h/2,
   r.x+Math.max(0,-strip.offset),strip.y,width,strip.h);
 }
 c.restore();
 return {...heat,copiedPixels:w*h,drawnStrips:strips.length};
}
