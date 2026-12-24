import {printing} from '../../audio/materials.js';
import {snapPixel as q} from '../../render/pixel-grid.js';

// Opaque hardware is drawn between sampling the background and glazing it.
// Stencils are native pixel spans, including the little brass mounts.
const cache=new Map();
function profile(r){
 if(cache.has(r))return cache.get(r);
 const make=()=>{
  const a=document.createElement('canvas');a.width=a.height=2*r;
  const g=a.getContext('2d');g.imageSmoothingEnabled=false;return g;
 };
 const rim=make(),fog=make(),scene=make(),rows=[];
 const tint=fog.createRadialGradient(r*.85,r*.72,0,r,r,r);
 tint.addColorStop(0,'#27234821');tint.addColorStop(.63,'#20223964');
 tint.addColorStop(.87,'#121227bf');tint.addColorStop(1,'#f7bb55ab');
 fog.fillStyle=tint;
 for(let j=0;j<2*r;j++){
  const dy=(j+.5-r)/r,w=Math.round(r*Math.sqrt(1-dy*dy));
  const u=Math.max(1,Math.round(w*(.62+.2*dy*dy)));
  rows.push([r-u,Math.min(2*r-1,Math.floor(r+(j+.5-r)*(.66+.25*dy*dy))),2*u,r-w,j,2*w]);
  fog.fillRect(r-w,j,w*2,1);
  for(let i=r-w;i<r+w;i++){
   const x=i+.5-r,y=j+.5-r,d=Math.hypot(x,y);
   const shine=x<0&&y<0&&Math.abs(x-y)<r*.5&&Math.abs(d-r*.79)<Math.max(.6,r*.055);
   if(d<r-1&&!shine)continue;
   rim.fillStyle=shine?'#fffcee':x+y<-r*.65?'#ffedab':x+y>r*.7?'#cb893e':'#746989';
   rim.fillRect(i,j,1,1);
  }
 }
 const result={rows,scene,fog,rim};cache.set(r,result);return result;
}
export function glaze(c,x,y,r,t,hardware,inside){
 x=q(x);y=q(y);
 const m=c.getTransform(),left=x-2*r,top=y-2*r;
 const a=Math.round(left*m.a+m.e),b=Math.round(top*m.d+m.f),diameter=2*r;
 if(a>c.canvas.width+24||b>c.canvas.height+24||a+diameter<-24||b+diameter<-24)return;
 const {scene,rows,fog,rim}=profile(r);
 scene.clearRect(0,0,diameter,diameter);
 scene.drawImage(c.canvas,a,b,diameter,diameter,0,0,diameter,diameter);
 hardware?.();
 c.save();c.translate(left,top);c.scale(2,2);c.imageSmoothingEnabled=false;
 for(const [src,v,size,u,j,w] of rows)c.drawImage(scene.canvas,src,v,size,1,u,j,w,1);
 c.drawImage(fog.canvas,0,0);c.restore();
 inside?.();
 c.drawImage(rim.canvas,left,top,4*r,4*r);
 if(r>5){
  c.fillStyle='#ffffec';c.fillRect(x+2*Math.round(r*.54),y+2*Math.round(r*.5),2,2);
  c.fillStyle='#ffdb85';c.fillRect(x-2,y+2*Math.round(Math.sin(t*4)*r*.18),4,4);
 }
}
function pixel(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
export function maker(c,x,y,r,t,work=false){
 if(work)printing(c,x,y,r*.036);
 x=q(x);y=q(y);
 glaze(c,x,y,r,t);
 c.save();c.translate(x,y);c.scale(2,2);
 const w=Math.max(1,Math.round(r*.55));
 pixel(c,-w-1,r-1,w*2+2,2,'#382037');
 pixel(c,-w,r-1,w*2,1,'#f8b85c');
 if(r>=6){
  pixel(c,-w,r,w*2,2,'#4b241e');
  pixel(c,-w+1,r,w*2-2,1,'#b4692f');
  for(const d of [-1,1])pixel(c,d*(w-1),r-1,1,2,'#fff799');
  if(r>=11){
   pixel(c,-2,r-2,5,4,'#502e35');pixel(c,-1,r-2,3,3,'#f0ad40');
   pixel(c,0,r-1,1,1,'#fffcd5');
  }
  const reach=Math.round((.46+.17*Math.cos(t*5))*r);
  for(const side of [-1,1]){
   const arm=(u,v,a,b)=>{
    const n=Math.max(Math.abs(a-u),Math.abs(b-v));
    for(let k=0;k<=n;k++){
     const i=(u+(a-u)*k/n)*side,j=v+(b-v)*k/n;
     pixel(c,i-1,j-1,3,3,'#28152b');
    }
    for(let k=0;k<=n;k++){
     const i=(u+(a-u)*k/n)*side,j=v+(b-v)*k/n;
     pixel(c,i,j,1,1,k%3?'#ef9e40':'#fff3bf');
    }
   };
   const elbow=Math.round(.78*r),h=work?r+2:Math.round(.34*r);
   arm(w,r-1,elbow,h);arm(elbow,h,work?2:reach,work?r+6:Math.round(.12*r));
   pixel(c,side*elbow-1,h-1,3,3,'#b96024');pixel(c,side*elbow,h-1,1,1,'#fff2bb');
   pixel(c,side*(work?2:reach)-1,work?r+5:Math.round(.12*r)-1,2,2,'#fff5a1');
  }
 }
 c.restore();
}
