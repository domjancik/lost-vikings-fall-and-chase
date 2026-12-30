// Subsets of G's common material ramps. Dither coverage rather than blending
// over the sky. A transparent texel leaves the underlying scene untouched.
const ramps={
 cold:[0x227c89,0x32a1ae,0x58cad1,0x8ff2ed,0xd9fffd],
 warm:[0x895932,0xd78744,0xf5ad5b,0xffda92,0xfff2ad],
 red:[0x732621,0x9b3424,0xc74a25,0xef6324,0xff942f],
 violet:[0x403448,0x5d4a60,0x806779,0xa28a92,0xeadbd0],
 dark:[0x07080f,0x0d0f18,0x111521,0x181c29,0x202634,0x2c3240,0x394251,0x485d6d],
 bronze:[0x07080f,0x151326,0x251d21,0x31272b,0x502e1d,0x59484a,0x895932,0xad7848]
};
const order=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const threshold=(x,y)=>(order[(y&3)*4+(x&3)]+.5)/16;
// Keep the stipple anchored to the footprint as it travels. The middle row
// sits on the support, with tapered edges above and below the contact.
export function drawContactShadow(c,{x,y,radius,opacity}){
 const cx=Math.round(x/2),floor=Math.round(y/2),r=Math.round(radius/2);
 c.fillStyle='#07080f';
 for(let row=-1;row<=1;row++){
  const span=row===0?r:Math.floor(r*.72);
  for(let dx=-span;dx<=span;dx++){
   if(threshold(dx,row+2)<opacity)c.fillRect((cx+dx)*2,(floor+row)*2,2,2);
  }
 }
}
function put(d,i,p){
 d[i]=p>>16;d[i+1]=(p>>8)&255;d[i+2]=p&255;d[i+3]=255;
}
// The ladder sits in front of a narrow recess. Shade the castoffs once,
// keeping the recess behind the rails and leaving the open sky alone.
export function shadeCastoffs(g,ladderX,top){
 const {width:w,height:h}=g.canvas,pixels=g.getImageData(0,0,w,h),d=pixels.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,t=threshold(x,y);
  if(!d[i+3])continue;
  const r=d[i],b=d[i+2],l=.26*r+.61*d[i+1]+.13*b;
  const edge=Math.abs(x-ladderX);
  const recess=y<top?0:edge<12?1:edge<16?.66:edge<20?.33:0;
  const ramp=r>b*1.24&&recess<.5?ramps.bronze:ramps.dark;
  const value=(1.34+l/29)*(1-.15*y/h)*(1-recess*.76);
  put(d,i,ramp[Math.min(7,Math.floor(value+(t-.5)*.52))]);
 }
 g.putImageData(pixels,0,0);
}
const stamps=new Map();
function stamp(radius,kind,power){
 const key=kind+':'+radius+':'+power;
 if(stamps.has(key))return stamps.get(key);
 const canvas=document.createElement('canvas'),size=radius*2;
 canvas.width=canvas.height=size;
 const g=canvas.getContext('2d'),pixels=g.createImageData(size,size);
 for(let y=-radius;y<radius;y++)for(let x=-radius;x<radius;x++){
  const d=Math.hypot(x+.5,y+.5)/radius;
  if(d>=1)continue;
  const t=threshold(x,y),v=1-d;
  const coverage=kind==='warm'?Math.min(.15,Math.max(0,d-.30))*v*power/6:v*v*power/16;
  if(t>=coverage)continue;
  const step=Math.min(4,Math.floor(1+v*3+t));
  put(pixels.data,4*((y+radius)*size+x+radius),ramps[kind][step]);
 }
 g.putImageData(pixels,0,0);
 if(stamps.size>=128)stamps.delete(stamps.keys().next().value);
 stamps.set(key,canvas);
 return canvas;
}
export function paletteGlow(c,x,y,r,color){
 const rgba=color.startsWith('rgba');
 const rgb=rgba?0xff2626:parseInt(color.slice(1,7),16);
 const a=rgba?Number(color.split(',')[3].slice(0,-1)):color.length===9?parseInt(color.slice(7),16)/255:1;
 const power=Math.round(10*a*c.globalAlpha);
 if(!power||r<2)return;
 const red=rgb>>16,green=(rgb>>8)&255,blue=rgb&255;
 const kind=blue>red&&red>green?'violet':green>red||blue>red?'cold':green<85?'red':'warm';
 const radius=Math.max(2,Math.round(r*.42));
 const image=stamp(radius,kind,power);
 c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;c.imageSmoothingEnabled=false;
 c.drawImage(image,2*(Math.round(x/2)-radius),2*(Math.round(y/2)-radius),radius*4,radius*4);
 c.restore();
}
