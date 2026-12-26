import {litSprite,litRaster} from '../../render/sprite-light.js';
import {loadImage} from '../../render/image-loader.js';
import {orbitRaster,orbitPhase} from '../orbit/raster.js';

const mounts={
 valve:{origin:[986,512],pivot:[32,34],axis:[1050,580],width:64},
 winch:{origin:[1776,512],pivot:[22,30],axis:[1820,572],width:80},
};
export function sewerWheelMount(kind){return mounts[kind];}
const images=new Map();
function layers(kind){
 if(!images.has(kind))images.set(kind,['fixed','rotor','axle'].map(layer=>{
  const image=loadImage(`assets/sewer141/${kind}-${layer}.png`);return image;
 }));
 return images.get(kind);
}
export function drawSewerWheel(c,kind,pose){
 const m=sewerWheelMount(kind),[fixed,rotor,axle]=layers(kind);
 const ready=[fixed,rotor,axle].every(i=>i.complete&&i.naturalWidth>0);
 if(ready){
  litSprite(c,fixed,...m.origin,m.width*2,128);
  const frame=orbitRaster(rotor,pose*Math.PI*1.5,{size:80,pivotX:m.pivot[0],pivotY:m.pivot[1]});
  if(frame)litRaster(c,frame,rotor,m.axis[0]-80,m.axis[1]-80,40,40,...m.pivot,orbitPhase(pose*Math.PI*1.5));
  // The shaft cap and its directional glint stay fixed above the turning spokes.
  litSprite(c,axle,...m.origin,m.width*2,128);
 }
 return{kind:kind==='valve'?'valve':'inspection-winch',x:m.axis[0],y:m.axis[1],axis:m.axis,pivot:m.pivot,origin:m.origin,base:640,sole:640,sourceSole:64,pose,ready};
}
