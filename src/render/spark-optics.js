import {snapPixel as q,animationTime} from './pixel-grid.js';

const tau=2*Math.PI;
const buffers=new WeakMap();
const pixel=(c,x,y,color,size=1)=>{
 c.fillStyle=color;c.fillRect(q(x),q(y),size*2,size*2);
};
function halo(c,x,y,r,inner,rim){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,inner);g.addColorStop(.52,rim);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
// Like the freight draft and Warden shocks, sample only the affected native
// rectangle. Split each scanline about the optical axis for radial displacement.
export function refractSpark(c,x,y,time,flight=false){
 const m=c.getTransform(),cx=Math.round(x*m.a+m.e),cy=Math.round(y*m.d+m.f);
 const r=flight?40:34,w=c.canvas.width,h=c.canvas.height;
 if(cx+r<=0||cy+r<=0||cx-r>=w||cy-r>=h)return 0;
 let b=buffers.get(c.canvas);
 if(!b){b=document.createElement('canvas');b.width=b.height=80;buffers.set(c.canvas,b)}
 const g=b.getContext('2d');g.imageSmoothingEnabled=false;
 g.clearRect(0,0,2*r,2*r);g.drawImage(c.canvas,cx-r,cy-r,2*r,2*r,0,0,2*r,2*r);
 c.save();c.resetTransform();c.imageSmoothingEnabled=false;
 const phase=time*7;
 let count=0;
 for(let j=-r;j<r;j+=2){
  const v=j/r,span=Math.floor(Math.sqrt(1-v*v)*r);
  if(span<5)continue;
  const dy=Math.round(v*(1-Math.abs(v))*7);
  for(const side of [-1,1]){
   const dx=side*Math.round((1-v*v)*(2+1.2*Math.sin(j*.21-phase)));
   const u=side<0?-span:0;
   if(!dx&&!dy)continue;
   c.drawImage(b,r+u-dx,r+j-dy,span,2,cx+u,cy+j,span,2);count++;
  }
 }
 c.restore();return count;
}
export function lineCharge(p,x,y,length,angle){
 if(!p)return null;
 const dx=p.x-x,dy=p.y-y,a=Math.cos(angle),b=Math.sin(angle);
 const u=dx*a+dy*b,d=Math.hypot(dx*b-dy*a,Math.max(0,-u,u-length));
 if(d>=64)return null;
 return {u,power:(1-d/64)**2};
}
// Called in the local frame of the live bar, before drawing its end caps.
export function illuminatePipe(c,p,x,y,length,angle,t){
 const charge=lineCharge(p,x,y,length,angle);
 if(!charge)return;
 const {u,power}=charge,phase=animationTime(t)*7;
 const alpha=c.globalAlpha;c.save();c.globalAlpha*=power;c.globalCompositeOperation='lighter';
 const start=Math.max(0,q(u-174)),end=Math.min(length,q(u+174));
 const g=c.createLinearGradient(u-174,0,u+174,0);
 for(const [v,col] of [[0,'#ff480000'],[.25,'#ff71008a'],[.5,'#ffdd63'],[.75,'#ff71008a'],[1,'#ff480000']])g.addColorStop(v,col);
 c.fillStyle=g;c.fillRect(start,-15,end-start,30);
 c.globalCompositeOperation='source-over';
 for(let i=start;i<end;i+=4){
  const d=Math.abs(u-i);
  c.globalAlpha=alpha*power*Math.max(0,1-d/162);
  c.fillStyle='#ff8d1b';c.fillRect(i,-6,Math.min(4,end-i),12);
  const r=2+q(2+2*Math.cos(d*.09-phase));
  c.fillStyle='#fffaad';c.fillRect(i,-r,Math.min(4,end-i),2*r);
 }
 c.restore();
}
export function lightSocket(c,p,x,y){
 if(!p)return;
 const d=Math.hypot(p.x-x,p.y-y);
 if(d>114)return;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=1-d/114;
 halo(c,x,y,60,'#ffbc42ce','#ff6c0038');c.restore();
}
// All contours use native pixel spans. A spoke changes its reach without
// rescaling the core, and a single phase drives both halves of the loop.
function nucleus(c,x,y,t){
 const phase=t*Math.PI;
 c.save();c.translate(x,y);
 for(let k=0;k<4;k++){
  c.rotate(Math.PI/2);
  const length=18+Math.round(3*Math.sin(phase*2+k*1.57));
  for(let j=8;j<length;j++){
   const w=Math.round(3*(length-j)/(length-8));
   c.fillStyle='#732451';c.fillRect(-2*w-2,j*2,4*w+6,2);
   c.fillStyle=j<length-4?'#ffae2c':'#ff6821';c.fillRect(-2*w,j*2,4*w+2,2);
   if(j<length-5)pixel(c,0,2*j,'#fffca3');
  }
 }
 for(let i=0;i<3;i++){
  const a0=phase+i*tau/3;
  for(let j=0;j<34;j++){
   const a=a0-j*.052,r=26+2*Math.sin(5*a+phase)+j*.37;
   const u=r*Math.cos(a),v=r*Math.sin(a);
   pixel(c,u,v,j<8?'#ffdb53':'#f16b30',j<8?2:1);
   if(j<18)pixel(c,u-2,v-2,'#fff8ac');
  }
  const a=a0+.2;
  pixel(c,42*Math.cos(a),42*Math.sin(a),'#fff9cf');
 }
 for(let j=-12;j<=12;j++){
  const d=Math.abs(j);
  const stripe=(w,color)=>{
   if(w>=0){c.fillStyle=color;c.fillRect(-2*w,j*2,4*w+2,2)}
  };
  const w=Math.round(12/(1+d*.38)-d*.07);
  stripe(w+2,'#492051');stripe(w+1,'#db3b38');stripe(w,'#ff9b1a');
  stripe(w-1,'#fff271');stripe(Math.min(6-d,w-3),'#fffef7');
 }
 for(let i=0;i<3;i++){
  for(let j=0;j<19;j++){
   const a=i*tau/3-phase*2+.079*j,r=19+3*Math.sin(a*3+phase*2);
   const u=r*Math.cos(a),v=r*Math.sin(a);
   pixel(c,u,v,'#9f2443',2);pixel(c,u,v,j<8?'#fffcbc':'#ff901c');
  }
 }
 c.restore();
}
const frames=[];
function core(c,x,y,t){
 const index=Math.round(t*12)%24;
 if(!frames[index]){
  const tile=document.createElement('canvas');tile.width=tile.height=48;
  const g=tile.getContext('2d');g.scale(.5,.5);
  nucleus(g,48,48,index/12);frames[index]=tile;
 }
 c.save();c.imageSmoothingEnabled=false;c.drawImage(frames[index],x-48,y-48,96,96);c.restore();
}
function wake(c,p){
 if(!p.trail)return;
 let prev=p;
 for(const a of p.trail){
  const strength=1-(p.clock-a.at)/.24;
  if(strength<=0)break;
  const distance=Math.hypot(a.x-prev.x,a.y-prev.y);
  if(distance>48)break;
  const n=Math.ceil(distance/2);
  for(let i=1;i<=n;i++){
   const u=prev.x+(a.x-prev.x)*i/n,v=prev.y+(a.y-prev.y)*i/n;
   const w=1+Math.round(3*strength);
   c.globalAlpha=strength*.85;
   pixel(c,u-w,v-w,'#ff6321',w+1);
   pixel(c,u,v,'#fff8a2',strength>.4?2:1);
  }
  if(!n)continue;
  c.globalAlpha=strength;
  pixel(c,a.x+Math.sin(a.at*89)*16,a.y+Math.cos(a.at*47)*16,'#ffda50',strength>.5?2:1);
  prev=a;
 }
}
export function drawSpark(c,x,y,time,p){
 x=q(x);y=q(y);
 const t=animationTime(time);
 c.save();
 if(p){
  if(!refractSpark(c,x,y,t,p.flight)){c.restore();return}
  c.save();wake(c,p);c.restore();
 }
 c.globalCompositeOperation='lighter';
 halo(c,x,y,86+6*Math.sin(t*tau),'#ff9523','#fa50123c');
 c.restore();
 core(c,x,y,t);
}
