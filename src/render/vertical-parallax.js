import {snapPixel} from './pixel-grid.js?v=arc46';

// World-space coordinates: subtracting the camera leaves only slow depth travel.
// Spend existing image overscan, preserving the art's scale and aspect ratio.
export function farSceneY(cameraY,viewHeight,imageHeight,worldTop=0,worldBottom=790){
 const overflow=Math.max(0,imageHeight-viewHeight),maxCamera=Math.max(worldTop,worldBottom-viewHeight);
 const travel=maxCamera-worldTop,speed=travel?Math.min(.18,overflow*.8/travel):.18;
 const screen=-overflow*.8+(maxCamera-cameraY)*speed;
 const y=snapPixel(cameraY+Math.max(-overflow,Math.min(0,screen)));
 return {y,verticalSpeed:speed};
}

// Whole puzzle backdrops extend beneath the foreground floor as the view descends.
export function backdropY(cameraY,anchorY,speed=.22){
 return snapPixel(anchorY+Math.max(0,cameraY)*(1-speed));
}

// Keep the authored camera motion while there is native overscan. Beyond
// that, pin the last pixel to the view. Only reflect the uncovered margin
// when the viewport itself is wider than the art.
export function coverAxis(origin,camera,view,span){
 const edge=camera+view-span;
 return snapPixel(Math.max(Math.min(camera,edge),Math.min(Math.max(camera,edge),origin)));
}
export function drawPanorama(c,camera,view,origin,span,paint){
 const left=coverAxis(origin,camera.x,view.width,span);
 for(let i=Math.floor((camera.x-left)/span);left+i*span<camera.x+view.width;i++){
  c.save();
  c.translate(left+i*span,0);
  if(i%2){c.translate(span,0);c.scale(-1,1)}
  paint();
  c.restore();
 }
}
