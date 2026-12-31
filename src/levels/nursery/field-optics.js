import {qualityTier} from '../../render/frame-budget.js';
import {printing} from '../../audio/materials.js';
import {fields,span} from './campaign.js';
import {snapPixel as q} from '../../render/pixel-grid.js';

// Sample offset in native pixels for a four-pixel strip of a transformation edge.
export function fieldShift(position,time){
 return q(Math.sin(Math.floor(position/8)*17+Math.floor(time*10))*5);
}

// Broken native scanlines, with the same palette and cadence as the vector fields.
let snapshot;
export function tearContour(c,t,rows){
 const m=c.getTransform(),{width,height}=c.canvas;
 const left=-m.e/m.a,top=-m.f/m.d;
 let copied=false;
 for(const [y,l,r] of rows){
  if(y<top||y>=top+height*2)continue;
  for(const x of [l,r]){
   if(x<left-28||x>left+width*2+28)continue;
   const seed=Math.imul((y>>2)+127*Math.floor(t*10)+(x===l?0:313),0x45d9f3b)>>>0;
   const d=fieldShift(seed>>>8,t);
   if(!d)continue;
   if(qualityTier===0&&!copied){
    if(!snapshot||snapshot.canvas.width!==width||snapshot.canvas.height!==height)snapshot=buffer(width,height);
    snapshot.globalCompositeOperation='copy';snapshot.drawImage(c.canvas,0,0);
    copied=true;
   }
   const u=Math.round((x-left)/2),v=Math.round((y-top)/2);
   if(copied)c.drawImage(snapshot.canvas,u-7+d,v,14,1,x-14,y,28,2);
   if(Math.abs(d)<4||(seed>>>24)>108)continue;
   const lip=x-2*d;
   c.fillStyle='#ffc5648c';c.fillRect(lip-2,y,6,2);
   c.fillStyle='#ffffca';c.fillRect(lip,y,2,2);
   if(d===4){c.fillStyle='#a0fdfa';c.fillRect(lip+6,y,4,2)}
  }
 }
}

// A narrow horizontal version of the field tear. Copy just the live
// twelve-pixel strip so later samples never refract their own output.
let printBuffer;
export function printFront(c,x,y,width,t){
 printing(c,x,y,.62);
 const m=c.getTransform(),left=q(x-width/2),top=q(y)-8;
 const a=Math.round(left*m.a+m.e),b=Math.round(top*m.d+m.f);
 const w=Math.ceil(width/2);
 if(w<=0||a+w<0||a>=c.canvas.width||b+8<0||b>=c.canvas.height)return;
 if(!printBuffer||printBuffer.canvas.width<w+8)printBuffer=buffer(Math.max(144,w+8),12);
 const g=printBuffer;
 g.clearRect(0,0,w+8,12);
 g.drawImage(c.canvas,a-4,b-2,w+8,12,0,0,w+8,12);
 const frame=Math.floor(t*18);
 for(let i=0;i<w;){
  const seed=Math.imul(i+frame*193+left,0x45d9f3b)>>>0;
  const len=Math.min(w-i,3+(seed>>>23)%10),u=left+2*i;
  const d=fieldShift(seed>>>10,t)*.5;
  for(const [row,h,shift] of [[0,2,1],[2,2,2],[4,2,-2],[6,2,-1]]){
   c.drawImage(g.canvas,4+i+(row===2||row===4?d:0),2+row+shift,len,h,u,top+2*row,2*len,2*h);
  }
  const lip=top+8+(seed%5===0?Math.max(-2,Math.min(4,2*d)):0);
  // Leave gaps in the reflection so the distorted artwork stays visible.
  if(seed%4){
   c.fillStyle=seed%5?'#fff5bd70':'#96fff87a';
   c.fillRect(u,lip,Math.min(12,2*len),2);
  }
  if(seed%7===0){c.fillStyle='#84faff8c';c.fillRect(u,lip-4,Math.min(4,2*len),2)}
  i+=len;
 }
}

// Static world-space contours. The field, its lens and each sprite wipe use
// the same scanlines, including the shallow curves at the top and bottom.
export const contours=fields.map(([,cy],i)=>{
 const rows=[];
 for(let y=cy-218;y<cy+218;y+=2)rows.push([y,...span(i,y+1).map(q)]);
 return rows;
});
function outline(i,pad){
 const [x,y]=fields[i],path=new Path2D();
 for(const [v,l,r] of contours[i]){
  const f=1+pad/300;
  const top=q(y+(v-y)*f),bottom=q(y+(v+2-y)*f);
  if(bottom>top)path.rect(q(x+(l-x)*f),top,q(x+(r-x)*f)-q(x+(l-x)*f),bottom-top);
 }
 return path;
}
const bands=[];
let scene;
function buffer(w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 return c;
}

// Sample the live scene once, before luminous edges, solids and actors.
// Both sides of the lip compress toward the contour. Always sample from
// the original pixels, so adjacent bands cannot feed back into one another.
export function refractBorders(c,visible,t){
 if(qualityTier||!visible.length)return;
 const {width,height}=c.canvas,m=c.getTransform();
 if(!scene||scene.canvas.width!==width||scene.canvas.height!==height)scene=buffer(width,height);
 scene.globalCompositeOperation='copy';scene.drawImage(c.canvas,0,0);
 const left=-m.e/m.a,top=-m.f/m.d;
 for(const i of visible){
  const [x,y]=fields[i];
  if(!bands[i]){
   const paths=[-26,-16,-8,0,8,16,26].map(d=>outline(i,d));
   bands[i]=paths.slice(1).map((path,j)=>{
    const ring=new Path2D(paths[j]);ring.addPath(path);return ring;
   });
  }
  const pulse=Math.round(Math.sin(t*3+i*1.7));
  for(let j=0;j<6;j++){
   const displacement=[2,6,10,-10,-6,-2][j]+(j===2?2*pulse:j===3?-2*pulse:0);
   const k=1+displacement/300;
   c.save();c.clip(bands[i][j],'evenodd');
   c.drawImage(scene.canvas,q(x+(left-x)*k),q(y+(top-y)*k),q(width/m.a*k),q(height/m.d*k));
   c.restore();
  }
 }
}

// Isolate a sprite in a native raster. The distortion follows the sprite's
// own alpha, so a crossing never tears a neighbouring character or ladder.
let layer,fringe;
const size=96;
export function crossing(c,x,y,w,h,draw,alternate){
 x=q(x);y=q(y);
 const i=(x<1000?0:2)+(y<710?0:1),[cx,cy,color]=fields[i];
 const radius=Math.max(w,h)/2;
 if(Math.abs(x-cx)>390+radius||Math.abs(y-cy)>218+radius)return draw(c);
 return crossContour(c,x,y,w,h,draw,alternate,contours[i],color);
}
export function crossContour(c,x,y,w,h,draw,alternate,rows,color,flat=false){
 x=q(x);y=q(y);
 const left=x-size,top=y-size,radius=Math.max(w,h)/2;
 let distance=Infinity;
 if(flat&&x>=rows[0][1]&&x<rows[0][2]){
  distance=Math.min(Math.abs(y-rows[0][0]),Math.abs(y-rows.at(-1)[0]-2))/(h/2);
 }
 const index=(y-rows[0][0])/2;
 for(let k=Math.max(0,Math.floor(index-radius/2));k<=Math.min(rows.length-1,index+radius/2);k++){
  const [v,l,r]=rows[k];
  const dx=Math.min(Math.abs(x-l),Math.abs(x-r));
  distance=Math.min(distance,Math.max(dx/(w/2),Math.abs(y-v)/(h/2)));
 }
 const center=rows[index];
 const inside=center&&x>=center[1]&&x<center[2];
 if(distance>=1)return (inside&&alternate?alternate:draw)(c);
 layer??=buffer(size,size);fringe??=buffer(size,size);
 layer.clearRect(0,0,size,size);
 layer.save();layer.setTransform(.5,0,0,.5,-left/2,-top/2);
 const strength=1-distance,phase=Math.floor(x/6)+Math.floor(y/6);
 if(alternate){
  const mask=new Path2D();
  for(let k=Math.max(0,index-size/2);k<Math.min(rows.length,index+size/2);k++){
   const [v,l,r]=rows[k];
   const shift=q((2+8*strength)*Math.sin(phase+Math.floor(v/4)*13));
   mask.rect(l+shift,v,r-l,2);
  }
  const outside=new Path2D(mask);outside.rect(left,top,size*2,size*2);
  layer.save();layer.clip(outside,'evenodd');draw(layer);layer.restore();
  layer.save();layer.clip(mask);alternate(layer);layer.restore();
 }else draw(layer);
 layer.restore();
 fringe.globalCompositeOperation='copy';fringe.drawImage(layer.canvas,0,0);
 fringe.globalCompositeOperation='source-atop';
 fringe.fillStyle=color;fringe.fillRect(0,0,size,size/2);
 fringe.fillStyle='#70efff';fringe.fillRect(0,size/2,size,size/2);
 c.save();
 const opacity=c.globalAlpha;
 for(let row=0;row<size;){
  const noise=Math.sin(phase*1.73+row*34.13);
  const count=Math.min(size-row,1+Math.floor((1+Math.cos(row*19)) * 1.6));
  const dx=q(strength*Math.min(20,w*.38)*noise**5);
  const dest=top+row*2;
  if(dx){
   c.globalAlpha=opacity*strength*.85;
   c.drawImage(fringe.canvas,0,row,size,count,left-dx,dest,size*2,count*2);
   c.globalAlpha=opacity;
  }
  c.drawImage(layer.canvas,0,row,size,count,left+dx,dest,size*2,count*2);
  row+=count;
 }
 c.restore();
}
