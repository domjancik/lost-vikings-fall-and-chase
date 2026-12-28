// Draw directly at game pitch. Left cell 64x120, suspension at (32,2).
// Right strip holds the 14x76 landing post, 7x7 rivet and 64x16 sluice.
import fs from 'node:fs';
import {PNG} from 'pngjs';
const image=new PNG({width:128,height:120});
const ramp=s=>s.split(' ').map(h=>[...Buffer.from(h,'hex'),255]);
const iron=ramp('150e1c 282036 4b3948 755455 9f7062 c69578 eeba88 ffe5ae');
const brass=ramp('200d17 471426 802818 b54910 ea7112 ffad28 ffda69 fff9be');
function pixel(x,y,r,k){image.data.set(r[k],(128*y+x)*4)}
function bar(x,y,w,h,r,k){
 for(let i=0;i<w;i++)for(let j=0;j<h;j++)pixel(x+i,y+j,r,k);
}
function ferrule(x,y,w,h,r=brass){
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const e=Math.min(i,w-1-i,j,h-1-j);
  let k=!e?0:j===1?6:i===1?5:j===h-2||i===w-2?1:j===h-3?2:3+Number(i<w*.6)+Number(i<w*.27);
  if(e>=2){
   // Highlight the rolled edges, then age the exposed faces.
   if(j===2)k=5;
   if(j===h-3)k=2;
   if(i===2||i===w-3)k=i===2?6:3;
   const p=(i*61+j*43+x*19)%97;
   if(p<9&&k>2)k--;
   if(p>92&&k<6)k++;
  }
  pixel(x+i,y+j,r,k);
 }
 pixel(x+1,y+1,r,7);
}
function bolt(x,y){
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
  const d=i*i+j*j;
  if(d<=10)pixel(x+i,y+j,brass,d>6?0:i+j<-1?7:i+j<1?5:2);
 }
}
function hoop(x,y,outer,inner){
 for(let j=-outer;j<=outer;j++)for(let i=-outer;i<=outer;i++){
  const d=Math.round(Math.sqrt(i*i+j*j));
  if(d<=outer&&d>=inner)pixel(x+i,y+j,brass,d===outer||d===inner?0:j+i<0?d===outer-1?7:5:d===outer-1?2:3);
 }
}
// Each face is cut from a different part of the orchard stone. The
// outline encloses the chips as well as both ends of the sling.
hoop(32,10,9,4);
ferrule(28,13,9,16);
hoop(32,28,11,6);
ferrule(29,9,7,14);
const cuts=[];
for(let j=0;j<6;j++)for(let i=0;i<4;i++){
 const t=17*j+19*i;
 cuts.push([5+i*17+(j%2)*6+Math.round(4*Math.sin(t)),41+j*14+Math.round(4*Math.cos(t)),(i+j*3)%5]);
}
for(let y=33;y<116;y++)for(let x=2;x<=62;x++){
 const bevel=Math.max(0,44-y,y-105);
 const edge=Math.min(x-2,62-x,y-33,115-y,x-2-bevel,62-x-bevel);
 if(edge<0)continue;
 let nearest=1e5,next=1e5,index=0;
 for(let i=0;i<cuts.length;i++){
  const [a,b]=cuts[i],d=(x-a)**2+(y-b)**2;
  if(d<nearest){next=nearest;nearest=d;index=i}
  else if(d<next)next=d;
 }
 const [u,v,t]=cuts[index],side=x-u+y-v;
 const crack=Math.sqrt(next)-Math.sqrt(nearest);
 const chip=(x*17+y*73+x*y*11)%71;
 let k=3+(t%2)+Number(x<25)-Number(y>80);
 if(chip<11)k--;
 if(chip>62)k++;
 if(side>5)k--;
 if(crack<4)k=side<0?5:2;
 if(crack<2)k=side<0?6:1;
 if(crack<.9)k=1;
 if(edge<3)k=(x<32&&y<93)||y<35?6:2;
 if(edge<1)k=0;
 pixel(x,y,iron,Math.max(0,Math.min(7,k)));
}
// Riveted vertical spine and sprung double bands.
ferrule(25,31,15,86);
ferrule(27,29,11,15);
for(const y of [37,57,90,108])bolt(32,y);
for(const y of [67,110]){
 ferrule(1,y,63,y===67?14:8);
 for(const x of [7,19,32,45,57])bolt(x,y===67?y+6:y+3);
}
ferrule(65,1,12,74,iron);
for(const y of [2,34,65]){ferrule(64,y,14,10);bolt(71,y+4)}
ferrule(64,46,14,9);bolt(71,50);
ferrule(64,80,64,16,iron);
for(const x of [65,99,118]){ferrule(x,80,9,16);bolt(x+4,87)}
// Hood of the red rope guide. The narrow inspection slot shows
// the cord but leaves no exposed length until the gate rises.
ferrule(80,20,48,28,iron);
for(let i=0;i<4;i++)ferrule(82+11*i,23,10,20,iron);
ferrule(80,19,48,7);
ferrule(80,41,48,7);
for(const x of [85,121])for(const y of [22,44])bolt(x,y);
ferrule(90,26,11,15);
bar(93,29,5,9,brass,0);
fs.writeFileSync('assets/orchard/hoist.png',PNG.sync.write(image));
