// Keep only CPU pixels already produced by the native rotation code.
// The caller must never change the frame or its pixel buffer after registration.
const data=new WeakMap(),keys=new WeakMap();
export const rasterKey=frame=>keys.get(frame);
export function retainRaster(frame,pixels,key){
 if(key)keys.set(frame,key);
 if(pixels)data.set(frame,pixels);
}
export function uploadPixels(frame){
 const pixels=data.get(frame);
 if(!pixels)return;
 // The atlas uses premultiplied RGBA. Preserve the browser's conversion for
 // fractional coverage and hidden colour under transparent texels.
 const words=new Uint32Array(pixels.buffer,pixels.byteOffset,pixels.length/4);
 for(let i=0;i<words.length;i++)if(words[i]&&words[i]>>>24!==255){
  data.delete(frame);return;
 }
 return pixels;
}
