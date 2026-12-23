// The 96px shell's clear aperture is centered at (48,43). Each native
// pixel spans two world units. Two perpendicular strip passes approximate
// a convex lens without reading pixels back from the GPU.
const radius=41, diameter=radius*2;
export const lensRows=Array.from({length:diameter},(_,i)=>{
 const d=(i+.5-radius)/radius;
 const chord=Math.sqrt(1-d*d);
 return {inset:Math.round(15*chord),edge:Math.round(radius*(1-chord))};
});

function layer(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=diameter;
 const ctx=canvas.getContext('2d');
 ctx.imageSmoothingEnabled=false;
 return ctx;
}
let buffers;
function lens(c,x,y){
 const [scene,horizontal,glass]=buffers??=[layer(),layer(),layer()];
 const m=c.getTransform();
 for(const b of buffers)b.clearRect(0,0,diameter,diameter);
 scene.drawImage(c.canvas,x*m.a+m.e,y*m.d+m.f,diameter*2*m.a,diameter*2*m.d,0,0,diameter,diameter);
 for(let i=0;i<diameter;i++){
  const {inset}=lensRows[i];
  horizontal.drawImage(scene.canvas,inset,i,diameter-2*inset,1,0,i,diameter,1);
 }
 for(let i=0;i<diameter;i++){
  const {inset,edge}=lensRows[i];
  const len=diameter-2*edge;
  const src=Math.round(edge+inset*len/diameter);
  glass.drawImage(horizontal.canvas,i,src,1,diameter-2*src,i,edge,1,len);
 }
 glass.globalCompositeOperation='source-atop';
 const tint=glass.createRadialGradient(35,30,4,41,41,41);
 tint.addColorStop(0,'#151926b8');
 tint.addColorStop(.72,'#20233188');
 tint.addColorStop(.94,'#11121bd9');
 tint.addColorStop(1,'#d9cfa555');
 glass.fillStyle=tint;glass.fillRect(0,0,diameter,diameter);
 glass.globalCompositeOperation='source-over';
 c.drawImage(glass.canvas,x,y,diameter*2,diameter*2);
}

function arm(c,side,reach){
 c.save();c.scale(side,1);
 const elbow=[26-3*reach,6-4*reach],tip=[17-8*reach,17-2*reach];
 const joint=(x,y,r)=>{
  for(const [delta,color] of [[0,'#1d1516'],[1,'#9c5928'],[2,'#e0ae5f']]){
   c.fillStyle=color;c.fillRect(x-r+delta,y-r+delta,2*(r-delta),2*(r-delta));
  }
  c.fillStyle='#ffeaab';c.fillRect(x-2,y-2,2,2);
 };
 const bar=([x,y],[u,v],r)=>{
  for(const [width,color,offset] of [[r+2,'#20151b',0],[r,'#97522a',0],[r-2,'#edbc69',-1]]){
   c.fillStyle=color;
   const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)));
   for(let i=0;i<=n;i++)c.fillRect(Math.round(x+(u-x)*i/n)-width/2,Math.round(y+(v-y)*i/n)-width/2+offset,width,width);
  }
 };
 bar([20,32],elbow,6);bar(elbow,tip,4);
 joint(20,32,5);joint(...elbow,4);joint(...tip,3);
 for(const d of [-1,1]){
  c.fillStyle='#ffcf79';c.fillRect(tip[0]-4,tip[1]+d*2,3,2);
 }
 c.restore();
}

export function drawCreationGlass(c,shell,time,cup,x=1000,y=738,flying=false){
 // Never sample the operator, HUD, claw tips or front reflection.
 lens(c,x-diameter,y-diameter);
 c.save();c.translate(x,y);c.scale(2,2);
 const frame=Math.floor(time*12)%48;
 const release=flying?Math.max(0,Math.min(1,(frame-21)/5)):0;
 const reach=Math.min(1,Math.floor(Math.min(frame,48-frame)/2)/6);
 const size=Math.max(0,Math.min(1,(frame-9)/13,(44-frame)/6));
 if(size){
  const h=Math.ceil(size*(flying?18:15));
  c.save();c.beginPath();c.rect(-12,(flying?24:23)-h,24,h);c.clip();cup(c);c.restore();
 }
 arm(c,-1,reach);arm(c,1,reach*(1-release));
 if(frame>=9&&frame<24){
  c.fillStyle='#fff5ca';
  for(let i=-1;i<=1;i++)c.fillRect(i*(frame%5+3),20-Math.round(size*15)-Math.abs(i)*2,2,2);
 }
 if(flying){
  // Discard the plinth, retaining the curved lower edge of the glass.
  c.drawImage(shell,0,0,96,82,-48,-43,96,82);
  c.drawImage(shell,32,82,32,2,-16,39,32,2);
 }
 else c.drawImage(shell,-48,-43);
 const glint=frame<5?2:1;
 c.fillStyle='#fff9de';c.fillRect(-20,-32,glint,glint);
 c.fillStyle='#d5e8eb';c.fillRect(26,21,1,1);
 c.restore();
}
