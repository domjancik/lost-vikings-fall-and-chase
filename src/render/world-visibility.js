import {WORLD_PIXEL} from './pixel-grid.js';

// Capture once before any local translations or rotations. The actual target
// can be a native-resolution surface, an inset or a full-level preview.
export function worldVisibility(ctx){
 const t=ctx.getTransform?.();
 if(!t||t.b||t.c||!(t.a>0&&t.d>0))return ()=>true;
 // Cover rounding of both origin and extent to the native grid.
 const left=-t.e/t.a-WORLD_PIXEL,top=-t.f/t.d-WORLD_PIXEL;
 const right=(ctx.canvas.width-t.e)/t.a+WORLD_PIXEL;
 const bottom=(ctx.canvas.height-t.f)/t.d+WORLD_PIXEL;
 return (x,y,w,h)=>x<right&&y<bottom&&x+w>left&&y+h>top;
}
