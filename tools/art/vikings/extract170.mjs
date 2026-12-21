import fs from 'node:fs';
import {read,write} from './poses165.mjs';
import {isBacking} from './key166.mjs';
import {ladderContacts} from '../../../src/heroes/ladder-contacts.js';
const dir='assets/vikings170/',raw=read(dir+'raw.png'),out=read('assets/vikings168/olaf-climb.png'),reg=[];
out.data.fill(0,320*640*4);
for(let n=0;n<31;n++){
 const c=ladderContacts(2*((n<26?n+5:n-26)-22),0,2,true);
 let best;
 for(let ax=0;ax<10;ax++)for(let ay=0;ay<10;ay++){
  const pts=[],top=[],low=[];
  for(let y=0;y<56;y++)for(let x=0;x<40;x++){
   const u=Math.floor((n%8*40+x+(ax+.5)/10)*raw.width/320),v=Math.floor((Math.floor(n/8)*56+y+(ay+.5)/10)*raw.height/224);
   if(!isBacking(raw,u,v)){
    const color=raw.data.readUInt32BE(4*(v*raw.width+u));
    pts.push([x,y,color]);
    if(y<14)top.push(x);
    if(y>34)low[x]=y;
   }
  }
  for(let dx=18;dx<=22;dx++){
   const dy=c.sole-1-low[c.bootX-dx];
   if(!Number.isFinite(dy))continue;
   const hand=pts.find(([x,y])=>x+dx===47&&y+dy===c.handY);
   if(!hand)continue;
   const score=Math.abs(pts[0][1]+dy-25)*80+Math.abs(dx+Math.min(...top)-28)*10+Math.abs(dx+Math.max(...top)-51)*10+Math.abs(dx-20)*6+Math.abs(dy-19)*3+Math.abs(ax-5)+Math.abs(ay-5)+(hand[2]>>>24<95?15:0);
   if(!best||best.score>score)best={score,dx,dy,ax,ay,pts};
  }
 }
 if(!best)throw Error('missing '+n);
 const {dx,dy,pts,...meta}=best;
 for(const [x,y,color] of pts)out.data.writeUInt32BE(color,4*((320+80*Math.floor(n/8)+dy+y)*640+n%8*80+dx+x));
 console.log(n,dx,dy,pts[0][1]+dy,meta.score);
 reg.push({n,dx,dy,...meta});
}
write(dir+'olaf-climb.png',out);
fs.writeFileSync(dir+'registration.json',JSON.stringify(reg,null,2));
