import fs from 'node:fs';
import {dir,plans,read,write} from './poses165.mjs';
import {PNG} from 'pngjs';
import {ladderContacts} from '../../../src/heroes/ladder-contacts.js';
const clear=process.argv[2]==='168';
const tied=clear||process.argv[2]==='167';
const current=tied||process.argv[2]==='166';
const dest=current?'assets/vikings'+process.argv[2]:dir;
const registry={};
const index=(a,n,x,y)=>4*((Math.floor(n/(a.width/80))*80+y)*a.width+n%(a.width/80)*80+x);
const pixel=(a,n,x,y)=>a.data.readUInt32BE(index(a,n,x,y));
const put=(a,n,x,y,c)=>a.data.writeUInt32BE(c,index(a,n,x,y));
const sheet=()=>new PNG({width:640,height:640});
// Only sample complete generated poses. Search sub-grid phase for crisp edges,
// then register by integer translation. The guide contributes no colour.
// The key colour overlaps the blue of the visor and trousers. Only remove
// weak matches on an edge that borders unambiguous backdrop.
import {isBacking} from './key166.mjs';
function sample(a,cols,rows,w,h,i,fx,fy,modern){
 const points=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=Math.floor((i%cols+(x+fx)/w)*a.width/cols),v=Math.floor((Math.floor(i/cols)+(y+fy)/h)*a.height/rows);
  const k=(u+v*a.width)*4,[r,g,b]=a.data.subarray(k,k+3);
  if(modern?isBacking(a,u,v):(g-r>30&&b-r>27&&Math.abs(g-b)<17)||(g-r>60&&b-r>60&&g>100))continue;
  points.push([x,y,a.data.readUInt32BE(k)]);
 }
 return points;
}
function build(name,climbing=false){
 const hero=name==='raised'?'olaf':name;
 const [cols,w,h,keys]=climbing?[8,44,52,Array.from({length:31},(_,i)=>i)]:plans[name];
 const modern=current&&hero!=='olaf';
 const base=clear?'assets/vikings167':dest;
 const walk=clear&&name==='erik'&&!climbing?read(dest+'/erik-raw.png'):null;
 const raw=name+(climbing?'-ladder':'4'),file=climbing?(hero==='olaf'?'shield':'armor'):raw,a=read(modern&&!climbing?base+'/'+name+'-raw.png':dir+'/'+file+'-raw.png');
 const pool=tied&&name==='erik'&&!climbing?read(base+'/swim-raw.png'):null;
 const original=tied&&name==='baleog'&&!climbing?read('assets/vikings166/baleog-raw.png'):null;
 const prev=read('assets/vikings'+(climbing?(hero==='baleog'?161:159):163)+'/'+hero+(climbing?'-climb':'-native')+'.png');
 const out=sheet(),swim=new PNG({width:320,height:160}),oldSwim=read('assets/water115/erik-swim-native.png');
 registry[raw]=[];
 for(const [i,n] of keys.entries()){
  if(!climbing&&hero==='baleog'&&(i===22||i===23))continue;
  const j=n%64,ref=n>=64?oldSwim:prev,k=j+(name==='raised'?32:0);
  const originX=!climbing&&name==='baleog'?8:40-w/2,originY=48-h/2;
  let sole=0;
  for(let y=0;y<80;y++)for(let x=0;x<80;x++)if(pixel(ref,k,x,y))sole=y+1;
  const contact=climbing&&n<26?ladderContacts((n+5-22)*2,0,2,name==='raised'):null;
   // Left edge of each visible near eye, measured under the visor.
   // Tilted, profile and occluded faces retain their original expression.
   const anchors=hero==='erik'?
    [4344,4444,4543,4443,4444,4544,4443,4343,4243,4243,4242,4243,,,,,,,4243,4141,4143,4145,4146,4145,,,4244,4244,4344,4244,4244,4244]:
    [4042,4042,4041,4041,4042,4042,4041,4041,3941,3941,3941,3941,,,,,,,4040,3939,3941,4043,4145,4043,3941,3643,3742,3642,4042,4544,4445,4043,3842,3842,3842,3842,3942,3942];
   const anchor=tied&&n>=64?[5251,5250,5250,5251,5351,5351,5250,5251][j]:n>=64?[5251,5351,5350,5351,5351,5351,5349,5251][j]:anchors[n];
  let best;const phases=modern&&!climbing?8:hero==='olaf'&&!climbing?8:4;
  for(let ax=0;ax<phases;ax++)for(let ay=0;ay<phases;ay++){
   const pts=sample(walk&&n<8?walk:pool&&n>=64?pool:original&&n>=8?original:a,cols,climbing?8:cols,w,h,i+(climbing&&(name==='baleog'||name==='raised')?32:0),(ax+.5)/phases,(ay+.5)/phases,modern);
   const feet=Math.max(...pts.map(p=>p[1]))+1;
   const deck=hero==='olaf'&&!climbing&&(n>=26&&n<=37||n===44||n>=56);
   if(deck&&Math.min(...pts.map(p=>p[1]))+sole-feet!==26)continue;
   const front=hero==='olaf'&&!climbing&&n<12;
   const rim=deck?pts.filter(p=>p[1]+sole-feet<=30):front?pts.filter(p=>p[0]+originX>=54):[];
   if(front&&(Math.min(...rim.map(p=>p[1]))+sole-feet!==41||Math.max(...rim.map(p=>p[1]))+sole-feet!==63))continue;
   const map=new Set(pts.map(([x,y])=>x+y*100));
   if(walk&&n<8){
    // Skip sampling phases that leave more holes than the pixel repair budget.
    let holes=0;
    for(const p of map){
     if(!map.has(p+1)&&map.has(p+2)&&map.has(p-99)&&map.has(p+101))holes++;
    }
    if(holes>3)continue;
   }
   for(let dx=originX-6;dx<=originX+6;dx++){
    if(front&&Math.max(...rim.map(p=>p[0]))+dx!==62)continue;
    if(deck&&(Math.min(...rim.map(p=>p[0]))+dx!==28||Math.max(...rim.map(p=>p[0]))+dx!==52))continue;
    const dy0=sole-feet;
    for(let dy=contact?originY-5:dy0;dy<=(contact?originY+5:dy0);dy++){
     if(contact){
      const t=contact.bootX-dx+100*(contact.sole-dy);
      if(!map.has(t-100)||map.has(t)||!map.has(contact.handX-dx+100*(contact.handY-dy)))continue;
     }
     let score=0;
     const idle=!climbing&&(n>=9&&n<=11||hero==='olaf'&&n>=35&&n<=37);
     const idleKey=deck?26:front?0:8;
     for(const [u,v,c] of pts){
      const x=u+dx,y=v+dy;
      if(x<0||y<0||x>=80||y>=80){score-=100;continue}
      const target=pixel(ref,k,x,y);
      if(idle||deck&&n>26&&y<=31||front&&n>0&&x>=49){
       const aligned=pixel(out,idleKey,x,y+Number(n===10&&y<51&&(!front||x<47)));
       score-=.003*(Math.abs((c>>>24)-(aligned>>>24))+Math.abs((c>>16&255)-(aligned>>16&255))+Math.abs((c>>8&255)-(aligned>>8&255)));
      }
      const weight=y<45?2:1;
      if(!climbing&&hero!=='olaf'&&n<12&&y>=41&&y<=46&&x>=38&&x<=49&&(c>>>24)>210&&(c>>16&255)>195&&(c>>8&255)>163)score+=9;
      if(!target){score-=weight;continue}
      const diff=Math.abs((c>>>24)-(target>>>24))+Math.abs((c>>16&255)-(target>>16&255))+Math.abs((c>>8&255)-(target>>8&255));
      score+=weight*(1-diff/460);
     }
     // Prefer phases that already have the intended eyes, before local cleanup.
     if(tied&&modern&&!climbing&&anchor&&(!original||n<8)){
      const left=Math.floor(anchor/100),top=anchor%100,far=left+(hero==='erik'?4:5);
      for(const [u,v,c] of pts){
       const x=u+dx,y=v+dy;
       if(x<left-1||x>far+1||y<top||y>top+2)continue;
       const white=(c>>>24)>184&&(c>>16&255)>160&&(c>>8&255)>145;
       const wanted=y<top+2&&(x===left||x===left+1||x===far);
       if(white!==wanted)score-=14;
       if(y<top+2&&(x===left+2||x===far+1)&&(c>>>24)>42)score-=6;
      }
     }
     if(!best||score>best.score)best={score,dx,dy,ax,ay,pts};
    }
   }
  }
  if(!best)throw Error(raw+' '+n);
  const {pts,score,...record}=best;
  const fixes=[];
  registry[raw].push({i,n,...record,phases,fixes});
  for(const [u,v,c] of pts){
   const x=u+best.dx,y=v+best.dy;
   // The rotated look guide left detached dark specks above the blade.
   if(!climbing&&hero==='baleog'&&n===12&&x>=48&&x<=51&&y<=36){fixes.push([x,y,'stray']);continue;}
   // Discard the tiny detached stud between the horns on the rear shield sheet.
   if(name==="raised"&&x>=39&&x<=42&&y>=34&&y<=36){fixes.push([x,y,'stud']);continue;}
   put(n>=64?swim:out,j,x,y,c);
  }

  if(modern&&!climbing){
   const target=n>=64?swim:out;
   if(anchor){
    const left=Math.floor(anchor/100),top=anchor%100;
    const far=left+(hero==='erik'?4:5);
    for(let y=top;y<=top+1;y++)for(const x of [left,left+1,left+2,far,far+1]){
     const c=pixel(target,j,x,y);
     if(!c)continue;
     const pupil=x===left+2||x===far+1;
     if(pupil?(c>>>24)<42:(c>>>24)>228&&(c>>16&255)>206&&(c>>8&255)>181)continue;
     const ink=pupil?0x1b1118ff:0xffefdbff;
     put(target,j,x,y,ink);fixes.push([x,y,'gaze',ink]);
    }
    // Prevent old sclera samples from reading as a second gaze.
    for(let y=top;y<=top+2;y++)for(let x=left-1;x<=far+1;x++){
     if(y<top+2&&(x===left||x===left+1||x===far))continue;
     const c=pixel(target,j,x,y);
     if((c>>>24)<=184||(c>>16&255)<=160||(c>>8&255)<=145)continue;
     const skin=[y+1,y+2,top+3].map(v=>pixel(target,j,x,v))
      .find(v=>(v>>>24)>(v>>16&255)+30&&(v>>8&255)<140);
     if(skin){put(target,j,x,y,skin);fixes.push([x,y,'gaze-edge',skin]);}
    }
   }
  }
  if(modern){
   const target=n>=64?swim:out;
   if(hero==='baleog'&&!climbing&&n>=32){
    // The one-pixel string vanishes in the generated negative space.
    // Trace the tips to the nock, behind the figure. The live shot owns the shaft.
    const [tx,ty,nx,ny,bx,by]=[
     [51,39,34,47,51,59],[52,39,46,47,52,60],[52,39,53,48,52,60],
     [52,39,51,48,52,60],[52,39,52,48,52,60],[51,41,51,50,51,60]
    ][n-32];
    for(const [ex,ey] of [[tx,ty],[bx,by]]){
     const steps=Math.max(Math.abs(ex-nx),Math.abs(ey-ny));
     for(let step=0;step<=steps;step++){
      const x=Math.round(nx+(ex-nx)*step/steps),y=Math.round(ny+(ey-ny)*step/steps);
      if(pixel(out,j,x,y))continue;
      put(out,j,x,y,0xd4b685ff);fixes.push([x,y,'bowstring',0xd4b685ff]);
     }
    }
   }
   for(let y=1;y<79;y++)for(let x=1;x<79;x++){
    if(pixel(target,j,x,y))continue;
    const adj=[[1,0],[-1,0],[0,1],[0,-1]].map(([u,v])=>pixel(target,j,x+u,y+v));
    if(!adj.every(Boolean))continue;
    // Prefer the darker of the two middle neighbours to preserve ink outlines.
    const light=c=>(c>>>24)+2*(c>>16&255)+(c>>8&255);
    const ink=adj.sort((a,b)=>light(a)-light(b))[1];
    put(target,j,x,y,ink);fixes.push([x,y,'pinhole',ink]);
   }
  }
  // Only close a one-pixel keying hole inside the shield using adjacent rim colour.
  if(hero==='olaf'&&name!=='raised'&&(climbing||n<26||n===38||n===39)){
   for(let y=41;y<64;y++)for(let x=climbing?31:47;x<(climbing?50:63);x++){
    if(pixel(out,j,x,y))continue;
    const adj=[[1,0],[-1,0],[0,1],[0,-1]].map(([u,v])=>pixel(out,j,x+u,y+v));
    if(!adj.every(Boolean))continue;
    const steel=adj.find(c=>Math.abs((c>>>24)-(c>>8&255))<60);
    if(steel){put(out,j,x,y,steel);fixes.push([x,y,'rim',steel]);}
   }
  }
 }
 if(!climbing){
  if(hero==='erik')write(dest+'/erik-swim-native.png',swim);
  if(hero==='olaf')for(let n=45;n<=51;n++)copy(out,n-7,out,n);
 }
 return out;
}
function copy(a,n,b,m){
 PNG.bitblt(a,b,n%8*80,Math.floor(n/8)*80,80,80,m%8*80,Math.floor(m/8)*80);
}
for(const hero of Object.keys(plans)){
 const body=build(hero),climb=build(hero,true);
 if(hero==='olaf'){
  const up=build('raised',true);
  for(let n=0;n<31;n++)copy(up,n,climb,n+32);
 }
 for(const [i,p] of [0,6,13,19].entries()){
  copy(climb,p,body,14+i);
  if(hero==='olaf')copy(climb,p+32,body,52+i);
 }
 write(dest+'/'+hero+'-native.png',body);
 write(dest+'/'+hero+'-climb.png',climb);
}
fs.writeFileSync(dest+'/registration.json',JSON.stringify(registry,null,2)+'\n');
