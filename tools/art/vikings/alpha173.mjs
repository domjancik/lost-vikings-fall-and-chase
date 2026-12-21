import fs from 'node:fs';
import {PNG} from 'pngjs';
import {read,write} from './poses165.mjs';
const dir='assets/vikings173/',load=f=>read('assets/vikings'+f+'.png');
const src=[load('168/erik-raw'),load('167/erik-raw'),load('167/swim-raw')];
const main=load('168/erik-native'),swim=load('168/erik-swim-native'),rest=load('170/rest');
const edits=[];
for(const {n,i,dx,dy,ax,ay,phases} of JSON.parse(fs.readFileSync('assets/vikings168/registration.json')).erik4){
 const a=src[n<8?0:n>=64?2:1],s=n>=64?swim:main;
 const sample=(x,y)=>a.data.readUInt32BE(4*(Math.floor((i%6+(x-dx+(ax+.5)/phases)/64)*a.width/6)+a.width*Math.floor((Math.floor(i/6)+(y-dy+(ay+.5)/phases)/52)*a.height/6)));
 const at=(x,y)=>4*((Math.floor((n%64)/(s.width/80))*80+y)*s.width+n%(s.width/80)*80+x);

 // Flood from outside the full pose, allowing matte-colored edge pixels.
 const seen=new Set([0]),q=[0];
 while(q.length){
  const k=q.pop();
  for(const j of [k-1,k+1,k-80,k+80]){
   if(j<0||j>=6400||seen.has(j))continue;
   const x=j%80,y=Math.floor(j/80);
   if(s.data[at(x,y)+3])continue;
   if(x>=dx&&x<dx+64&&y>=dy&&y<dy+52){
    const c=sample(x,y),r=c>>>24,g=c>>>16&255,b=c>>>8&255;
    if(b-g>5&&r>45&&g<199)continue;
   }
   seen.add(j);q.push(j);
  }
 }
 for(let y=dy;y<dy+52;y++)for(let x=dx;x<dx+64;x++){
  if(seen.has(y*80+x)||s.data[at(x,y)+3])continue;
  const c=sample(x,y),r=c>>>24,g=c>>>16&255,b=c>>>8&255;
  if(Math.abs(g-185)<15&&Math.abs(r-52)<14&&Math.abs(b-180)<13)continue;
  const solid=(u,v)=>s.data[at(u,v)+3];
  if(!([1,2,3,4,5,6].some(d=>solid(x-d,y))&&[1,2,3,4,5,6].some(d=>solid(x+d,y))||
    [1,2,3,4,5,6].some(d=>solid(x,y-d))&&[1,2,3,4,5,6].some(d=>solid(x,y+d))))continue;
  s.data.writeUInt32BE(c,at(x,y));edits.push([n,x,y,c]);
 }
}
for(let i=0;i<2;i++)for(let y=0;y<80;y++)PNG.bitblt(main,rest,0,80+Math.floor((y+i+.5)*122/(122+i)),80,1,i*80,y);
write(dir+'rest.png',rest);write(dir+'erik-native.png',main);write(dir+'erik-swim-native.png',swim);
fs.writeFileSync(dir+'retained.json',JSON.stringify(edits));console.log(edits.length);
