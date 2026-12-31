import {shadeSprite,lightingActive,lightsNear} from './sprite-light.js';
import {terrainPlan,terrainMaterial} from './terrain-layout.js?v=terrain48';
import {loadImage} from './image-loader.js';
const image=loadImage('assets/terrain48/terrain.png?v=terrain48');
export const terrainReady=()=>image.complete&&!!image.naturalWidth;
const plans=new Map();
function layout(x,y,w,h){
 const key=[x,y,w,h].join(',');
 if(!plans.has(key)){
  if(plans.size>=128)plans.delete(plans.keys().next().value);
  plans.set(key,terrainPlan(x,y,w,h));
 }
 return plans.get(key);
}
export function drawTerrain(ctx,s,x,y,w,h){
 const plan=layout(x,y,w,h),row=terrainMaterial(s.round,s.campaign);
 const m=ctx.getTransform?.();
 const visible=m&&m.a>0&&m.d>0&&!m.b&&!m.c&&ctx.canvas?
  (u,v,width,height)=>u*m.a+m.e<=ctx.canvas.width+1&&(u+width)*m.a+m.e>=-1&&
    v*m.d+m.f<=ctx.canvas.height+1&&(v+height)*m.d+m.f>=-1:null;
 if(!visible||visible(x,y,w,h))paintTiles(ctx,plan,row,visible);
 return {ready:terrainReady(),row,...plan};
}

// Cache only geometry. The overlapping end caps must still be shaded in
// painter's order, and an atlas that finishes loading must appear immediately.
const surfaces=new WeakMap();
export function drawTerrainSurface(ctx,surface,height,row,visible){
 const {x,y,w}=surface;
 if(!visible(x,y,w,height))return;
 let entry=surfaces.get(surface);
 if(!entry||entry.x!==x||entry.y!==y||entry.w!==w||entry.height!==height){
  entry={x,y,w,height,plan:terrainPlan(x,y,w,height)};
  surfaces.set(surface,entry);
 }
 paintTiles(ctx,entry.plan,row,visible);
}

function paintTiles(ctx,plan,row,visible){
 const {x,y,w,h}=plan.clip;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 // A solid material mass remains while the atlas loads.
 ctx.fillStyle=['#393125','#192b36','#272b3a','#354037','#302a33','#23363d','#282a2c','#393126'][row];ctx.fillRect(x,y,w,h);
 if(image.complete&&image.naturalWidth)for(const t of plan.tiles){
  if(visible&&!visible(t.x,t.y,t.w,t.h))continue;
  ctx.globalAlpha=t.role==='infill'?.65:1;
  const u=t.column*32+t.sx,v=row*32+t.sy;
  ctx.drawImage(image,u,v,t.sw,t.sh,t.x,t.y,t.w,t.h);
  // Only the exposed tread catches light. The recessed web stays under the lip.
  if(t.role==='top'&&lightingActive())shadeSprite(ctx,image,u,v,t.sw,4,t.x,t.y,t.w,8);
 }
 ctx.restore();
}

// Fixed scenery caches keep their base colors. Relight only exposed tread
// pixels after the cache is blitted, with the same crop as live terrain.
export function lightCachedTread(ctx,s,x,y,w,h){
 if(!terrainReady()||!lightsNear(ctx,x+w/2,y,w/2+8))return;
 const plan=layout(x,y,w,h),row=terrainMaterial(s.round,s.campaign);
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,8);ctx.clip();
 for(const t of plan.tiles)if(t.role==='top')
  shadeSprite(ctx,image,t.column*32+t.sx,row*32+t.sy,t.sw,4,t.x,t.y,t.w,8);
 ctx.restore();
}
