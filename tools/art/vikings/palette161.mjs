import {PNG} from 'pngjs';
import fs from 'node:fs';
const dir='assets/vikings161/';
fs.mkdirSync(dir,{recursive:true});
// Shared material ramps from Baleog's standing armor, beard and leather.
// Interpolate colors only. No resampling of locations, outlines or alpha.
const ramp=s=>s.split(' ').map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)));
const steel=ramp('090a10 1c212b 39454e 5b6b75 89999c b4c2bc f5f3de');
const slate=ramp('090b12 171e2a 304050 485869 697986 8b9ba5 b9c3c1');
const gold=ramp('1d1313 452411 81501b b57829 e1a641 ffce68 fff1b6');
const leather=ramp('140f12 35201a 664324 905e2a be8538 ecb655 ffe197');
const skin=ramp('190e11 462117 804426 b76b37 e49a56 f9c080 ffe8bd');
function sample(colors,t){
  const l=colors.map(([r,g,b])=>.28*r+.57*g+.15*b);
 const i=Math.max(0,Math.min(5,l.filter(v=>v<t).length-1));
 const u=i+Math.max(0,Math.min(1,(t-l[i])/(l[i+1]-l[i])));
 return colors[i].map((v,j)=>Math.round(v+(colors[i+1][j]-v)*(u-i)));
}
for(const kind of ['native','climb']){
 const file='baleog-'+kind+'.png';
 const img=PNG.sync.read(fs.readFileSync('assets/vikings'+(kind==='native'?160:159)+'/'+file));
 for(let offset=0;offset<img.data.length;offset+=4){
  const [r,g,b,alpha]=img.data.subarray(offset,offset+4);
  if(!alpha)continue;
  const col=offset/4%img.width,row=Math.floor(offset/4/img.width);
  const x=col%80,y=row%80,n=Math.floor(col/80)+Math.floor(row/80)*8;
  const rear=kind==='climb'||n>=14&&n<=17,walk=!rear&&n<8;
  // Preserve registered helmet pixels and the polished edge in the slash.
  if(rear&&y<=40||r===212&&g===236&&b===242)continue;
  const warm=r>b+15&&!(walk&&x>=47&&b>200),lum=.28*r+.57*g+.15*b;
  if(lum<24)continue;
  let color;
  const fist=walk&&[[33,56],[34,55],[35,53],[37,53],[39,54],[38,54],[35,54],[33,54]][n];
  if(walk&&x>=36&&x<=44&&y>=40&&y<=44&&warm)continue;
  if(walk&&warm&&y>=fist[1]-1&&y<=fist[1]+2&&Math.abs(x-fist[0])<=2)color=sample(skin,lum*.94);
  else if(walk&&warm&&y===fist[1]-2&&x>=fist[0]-2&&x<=fist[0]+2){
   color=sample(steel,[52,77,94,72,45][x-fist[0]+2]);
  }else if(!warm){
   if(y>=56&&x<51)color=sample(slate,lum*(walk?.86:1));
   else if(walk&&x>=47&&y>=38)color=sample(steel,lum*.84);
   else if(walk&&y>=46&&y<=54&&x<44)color=sample(steel,Math.min(100,lum*1.25));
   else color=sample(steel,lum*(walk?.87:1));
  }else if(y>=56&&(x>43||!walk||y>58)){
   // The high point of the toe picks up the same amber glint as idle.
   const toe=walk&&y>=60&&r>=145;
   color=sample(leather,toe?Math.min(221,lum*1.35):lum);
  }else if(!rear&&(y<41||y<=51&&x>=35&&x<=46&&g>r*.60&&g-b>r*.22)){
   color=sample(gold,lum*(walk?.87:1));
  }else if(y>=53&&y<=56&&x>=36&&x<=44&&g>r*.68){
   color=sample(leather,lum);
  }else color=sample(skin,lum*(walk?.94:1));
    // Keep the fine hue differences in the original neutral set.
  const mix=walk||rear||n>=26&&n<=31&&x>=45?1:.32;
  img.data.set(color.map((v,i)=>Math.round(v*mix+img.data[offset+i]*(1-mix))),offset);
 }
 fs.writeFileSync(dir+file,PNG.sync.write(img));
}
