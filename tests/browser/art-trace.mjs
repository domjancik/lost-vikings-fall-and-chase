// Install before navigation. Measure source pixels against the raster the
// canvas actually receives, including nested scaling and rotation.
export async function traceArtwork(page,prefix){
 await page.addInitScript(prefix=>{
  const original=CanvasRenderingContext2D.prototype.drawImage;
  const records=new Map();
  window.readArtDraws=()=>[...records.values()];
  window.resetArtDraws=()=>records.clear();
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(image.src?.includes(prefix)&&image.naturalWidth){
    const crop=args.length===8?args.slice(0,4):[0,0,image.naturalWidth,image.naturalHeight];
    const [w,h]=args.length===2?crop.slice(2):args.slice(-2);
    const m=this.getTransform();
    const dest=[Math.abs(w)*Math.hypot(m.a,m.b),Math.abs(h)*Math.hypot(m.c,m.d)].map(n=>+n.toFixed(3));
    const row={asset:new URL(image.src).pathname.slice(1),crop,dest,smoothing:this.imageSmoothingEnabled};
    records.set(JSON.stringify(row),row);
   }
   return original.call(this,image,...args);
  };
 },prefix);
}
