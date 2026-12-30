export const materials=(`
07080f 0d0f18 111521 181c29 202634 2c3240 394251 304048
100d15 1b141b 251d21 31272b 283840 59484a 74605b 384850
1d100f 351d16 502e1d 6d4327 895932 ad7848 d39c63 efc38e
2b1811 49291a 673b20 90512a b66630 d78744 f5ad5b ffda92
392515 573b20 795628 9f7535 c69443 eab754 ffd877 fff2ad
260f17 481b20 732621 9b3424 c74a25 ef6324 ff942f ffc448
141a24 202c38 324456 485d6d 637f8e 88a6af b6cdd0 e0eeee
151326 292338 403448 5d4a60 806779 a28a92 c8b2ad eadbd0
0a2028 133a47 175966 227c89 32a1ae 58cad1 8ff2ed d9fffd
3d2926 60403a 8f5a48 f09058 d89270 f7ae84 ffcca1 ffe6c7
28221f 443c32 625848 817663 a4977f caba9c ebd7b4 fffce1
17202c 242f44 354462 4e6081 677ea4 879ec9 b3c5ea ffffff`).trim().split(/\s+/).map(s=>s.match(/../g).map(v=>parseInt(v,16)));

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

// Quantize the original translucent footprint against the floor underneath.
// Cache material shades by source RGB and effective coverage (including rim).
const shades=new Map();
function shade(r,g,b,amount){
 const key=(r<<16|g<<8|b)*32+amount;
 if(shades.has(key))return shades.get(key);
 const a=amount/32,red=r+(6-r)*a,green=g+(10-g)*a,blue=b+(17-b)*a;
 let best=Infinity,pixel=0x07080f;
 for(const [u,v,w] of materials){
  if(2*u+3*v+w>2*r+3*g+b)continue;
  const error=2*(red-u)**2+3*(green-v)**2+(blue-w)**2;
  if(error<best){best=error;pixel=u<<16|v<<8|w;}
 }
 if(shades.size>=16384)shades.clear();
 shades.set(key,pixel);
 return pixel;
}
export function drawContactShadow(c,{x,y,radius,opacity}){
 // The world surface is one native texel per two units. ImageData ignores
 // canvas transforms, so account for the camera before sampling the support.
 const {e,f}=c.getTransform(),r=Math.round(radius/2);
 const left=Math.round(Math.round(x/2)+e)-r,top=Math.round(Math.round((y-1)/2)+f)-2;
 if(left>=c.canvas.width||top>=c.canvas.height||left+2*r<=0||top+4<=0)return;
 const patch=c.getImageData(left,top,2*r,4),d=patch.data;
 for(let j=0;j<4;j++)for(let i=0;i<2*r;i++){
  const edge=r*Math.sqrt(1-((j-1.5)/2)**2);
  const coverage=Math.min(1,edge-Math.abs(i+.5-r)+.5);
  const amount=Math.round(32*opacity*coverage),k=4*(j*2*r+i);
  if(amount>0&&d[k+3]===255)put(d,k,shade(d[k],d[k+1],d[k+2],amount));
 }
 c.putImageData(patch,left,top);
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
