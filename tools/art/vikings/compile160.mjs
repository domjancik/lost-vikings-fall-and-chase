import fs from 'node:fs';
import {PNG} from 'pngjs';
const dir='assets/vikings160/';
const read=f=>PNG.sync.read(fs.readFileSync(f));
const raw=read(dir+'raw.png'),a=read('assets/vikings159/baleog-native.png');
const p=(a,x,y)=>a.data.readUInt32BE((y*a.width+x)*4);
const w=(a,x,y,c)=>a.data.writeUInt32BE(c,(y*a.width+x)*4);
const src=new PNG({width:512,height:64});
const colors='15141c 522924 893e27 c06534 ed9657 ffc282 ffe9a7 121827 202d3e 33495c 52687a 8098a4 b9d6dd fffce5 6c421e e3ae48'.split(' ').map(v=>parseInt(v+'ff',16));
for(let n=0;n<8;n++){
 const bob=[0,0,-1,-1,0,0,-1,-1][n];
 const put=(x,y,c)=>w(a,n*80+x,y+bob,c);
 const get=(x,y)=>p(a,n*80+x,y+bob);
 const sample=(x,y)=>{
  const v=p(raw,Math.round(n%4*raw.width/4+108+(x-28)*10),Math.round(Math.floor(n/4)*raw.height/2+180+(y-47)*10));
  const r=v>>>24,g=v>>>16&255,b=v>>>8&255;
  if(g>r+58&&g>b+20)return 0;
  if(r>b+12)return colors[r<65?1:r<105?2:r<157?3:r<213?4:r<242?5:6];
  return colors[b<30?0:b<50?7:b<76?8:b<97?9:b<134?10:b<170?11:b<218?12:13];
 };
 for(let y=0;y<42;y++)for(let x=18;x<61;x++)w(src,n*64+x-8,y+18,sample(x,y+30));
 // Clear the entire old near-arm weapon region, including diagonal chest steel.
 for(let y=46;y<=56;y++)for(let x=25;x<42;x++){
  const old=get(x,y),r=old>>>24,b=old>>>8&255;
  if(x>=36&&r>b+35&&y<=50)continue;
  if(y===46&&x<=33&&b>r)continue;
  if(x>=34&&y>=55)continue;
  let c=sample(x,y);
  if(x>=34&&y<=53&&(!c||((c>>>8&255)>(c>>>24)&&c>>>24>50)))c=colors[8];
  if(c===colors[5]&&y<49)c=colors[3];
  if(c===colors[6])c=colors[5];
  if(c===colors[5]&&sample(x-1,y)===0)c=colors[2];
  if(c===colors[5]&&sample(x,y+1)===colors[5])c=colors[4];
  if(c===colors[8]&&y>=52)c=colors[7];
  put(x,y,c);
 }
 const stamp=(x,y,rows)=>rows.forEach((s,j)=>[...s].forEach((k,i)=>{if(k!==' ')put(x+i,y+j,colors[parseInt(k,16)])}));
 const [u,v]=[[33,56],[34,55],[35,54],[37,54],[39,54],[38,54],[35,55],[33,55]][n];
 stamp(u-3,v-3,['  121  ',' 232110',' 012210',' 045431',' 354320',' 123210','  0000 ']);
 // The sword is a single rigid object, mounted only at the forward hand.
 const hand=[50,50,49,48,48,49,50,51][n];
 for(let y=36;y<59;y++)for(let x=46;x<61;x++){
  if(x>=48||y>47)put(x,y,0);
 }
 stamp(44,47,['0120','01220',' 1320',' 12310','  1220','  0110','   00 ']);
 for(let x=46;x<hand;x++)stamp(x,51,['2','3','1','0']);
 stamp(hand-2,50,['  11 ',' 4531',' 3421',' 2210',' e10 ',' 0   ']);
 stamp(hand-1,39,['       0 ','      0d0','     0dc0','     0db0','    0dc0 ','    0db0 ','   0dc0  ','   0db0  ','  0dc0   ','  0db0   ',' 0db0    ','ffee00   ','  0ef0   ']);
}
fs.writeFileSync(dir+'generated.png',PNG.sync.write(src));
fs.writeFileSync(dir+'baleog-native.png',PNG.sync.write(a));

