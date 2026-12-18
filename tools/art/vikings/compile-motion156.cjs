// Run with Node and pngjs 7. Inputs are the retained registered ImageGen poses.
// Native pixel coordinates throughout. No filtering, frame fitting or rescaling.
const {PNG}=require('pngjs'),fs=require('node:fs');
const out='assets/vikings156/';
const read=path=>PNG.sync.read(fs.readFileSync(path));
const pixel=(im,x,y)=>im.data.readUInt32BE(4*(y*im.width+x));
const put=(im,x,y,c)=>im.data.writeUInt32BE(c,4*(y*im.width+x));
const palette=s=>s.split(' ').map(x=>parseInt(x+'ff',16));
const boot=[palette('20171a 41271e 704125 a36232 d19452'),palette('14131b 302025 503023 754328 9d6135')];
const cloth=[palette('141520 262938 414455 666877 959095'),palette('10111a 1a1c29 2a2d3b 404153 565764')];
const hand=palette('31181a 874026 cd6c35 f69751 ffcb82');
const steel=palette('131924 343c49 667582 a3b6bf f2efcf');
const paths=[
// Ankle offsets from pelvis, vertical lift, and forward knee flexion.
// Contact, compression, passing, toe-off, rear swing, recovery, drive, reach.
 [[7,0,2],[2,0,3],[-3,0,3],[-7,2,2],[-8,5,3],[-5,6,5],[0,5,5],[5,2,3]],
 [[5,0,1],[2,0,2],[-1,0,2],[-4,0,1],[-6,1,1],[-4,4,3],[0,4,4],[4,2,2]],
 [[5,0,1],[2,0,2],[-1,0,2],[-4,0,1],[-5,1,1],[-4,3,2],[0,3,3],[4,2,2]]
];
function leg(im,id,p,side,hipY){
 const [dx,lift,bend]=paths[id][(p+4*side)%8];
 const hx=side?42:38,ax=40+dx+(side?1:-1),ay=67-lift;
 const kx=Math.round((ax+hx)/2)+bend,ky=Math.round((ay+hipY)/2)-Number(lift>=4);
 const fabric=id===2?boot[side]:cloth[side];
 // Rasterize the two joint segments as one depth layer, then turn the boot at toe-off.
 const joints=[[hx,hipY],[kx,ky],[ax,ay]];
 for(let y=hipY;y<=ay+1;y++)for(let x=24;x<56;x++){
  let distance=Infinity,shade=0;
  for(let j=0;j<2;j++){
   const [u,v]=joints[j],[w,z]=joints[j+1],a=w-u,b=z-v;
   const t=Math.max(0,Math.min(1,((x-u)*a+(y-v)*b)/(a*a+b*b||1)));
   const dx=x-u-t*a,dy=y-v-t*b,d=Math.hypot(dx,dy);
   const radius=(id===2?3.7:3.15)-.45*(j+t);
   if(d-radius<distance){
    distance=d-radius;
    shade=distance>-.8?0:dx>1?1:dx<-.8?2:Math.abs(y-ky)<1?4:3;
   }
  }
  // Follow the ankle on the folded leg. A horizontal cut also recolors the thigh.
  const leather=Math.hypot(x-ax,y-ay)<=3.2&&y>=ay-2;
  if(distance<=0)put(im,x,y,(leather?boot[side]:fabric)[shade]);
 }
 const toe=(p+side*4)%8;
 const rows=toe===4||toe===5?['023210','0134320',' 000000']:['023210','01334320','00000000'];
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')put(im,ax+i-2,ay+j,boot[side][+v])}));
}
function stamp(im,x,y,rows,ramp){
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')put(im,x+i,y+j,ramp[+v])}));
}
function sword(im,x,y){
 for(let i=0;i<12;i++){
  const u=x+Math.round(i*.39);
  for(const [j,c]of (i===11?[0,4,0]:[0,4,2,0]).entries())put(im,u+j-1,y-i,steel[c]);
 }
 stamp(im,x-3,y-1,['0330   ',' 024330','  01200','  020  '],boot[0]);
 stamp(im,x-3,y+1,[' 0330','02430',' 0100'],hand);
}
for(const [id,name]of ['erik','baleog','olaf'].entries()){
 const original=read('assets/'+(id===2?'olaf111':'vikings90')+'/'+name+'-native.png');
 const atlas=read('assets/'+(id===2?'olaf111':'vikings90')+'/'+name+'-native.png');
 const get=n=>{const c=new PNG({width:80,height:80});PNG.bitblt(original,c,n%8*80,Math.floor(n/8)*80,80,80,0,0);return c;};
 const save=(n,c)=>PNG.bitblt(c,atlas,0,0,80,80,n%8*80,Math.floor(n/8)*80);
 for(const start of id===2?[0,26]:[0])for(let p=0;p<8;p++){
  const n=start+p,im=get(n);
  const hip=(id===2?60:57)+[0,1,0,-1,0,1,0,-1][p];
  for(let y=hip;y<80;y++)for(let x=0;x<80;x++){
   if(id===2&&!start&&x>=48&&y<64)continue;
   put(im,x,y,0);
  }
  leg(im,id,p,1,hip);leg(im,id,p,0,hip);
  if(id===2&&start===0&&p===4){
   // Protect the elbow and forearm from the sudden dark patch on contact.
   const next=get(3);
   for(let y=31;y<hip;y++)for(let x=0;x<80;x++)put(im,x,y,pixel(next,x,y-1));
  }
  if(id===0&&p===1)stamp(im,49,49,['  00 ',' 0340','02330',' 010 '],hand);
  if(id===1){
   const x=[51,51,49,47,47,48,49,51][p],y=[52,53,52,51,52,53,52,51][p];
   stamp(im,x-5,y,['01122',' 0123','  011'],boot[0]);
   sword(im,x,y);
  }
  save(n,im);
 }
 if(id===1){
  const c=get(14),other=get(16);
  for(let y=0;y<80;y++)for(let x=0;x<80;x++)put(other,x,y,pixel(c,79-x,y));
  save(16,other);
 }
 if(id===2){
  for(const [i,key]of [35,36,34,37].entries()){
   const c=get(key),dest=new PNG({width:80,height:80});
   for(let y=0;y<80;y++)for(let x=0;x<80;x++){
    const amount=Math.max(0,Math.min(1,(y-33)/8,(65-y)/9));
    const dy=Math.round(amount*[1,2,0,1][i]);
    const dx=i===3?Math.round(-2*amount):0;
    if(x-dx<80)put(dest,x,y,pixel(c,x-dx,y-dy));
   }
   save(60+i,dest);
  }
 }
 fs.writeFileSync(out+name+'-native.png',PNG.sync.write(atlas));
}
