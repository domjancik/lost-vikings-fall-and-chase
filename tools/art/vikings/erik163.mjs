import fs from 'node:fs';
const guide=process.argv[2]==='guide165';
import {PNG} from 'pngjs';
// Retained ImageGen identity and material samples. Never inherit the procedural
// trouser replacement or the pasted-on eyes from the later walk compilers.
const load=v=>PNG.sync.read(fs.readFileSync('assets/vikings'+v+'/erik-native.png'));
const raw=load(90),a=load(159);
const address=(n,x,y)=>4*((Math.floor(n/8)*80+y)*640+n%8*80+x);
const sample=(n,x,y)=>raw.data.readUInt32BE(address(n,x,y));
const set=(n,x,y,c)=>a.data.writeUInt32BE(c,address(n,x,y));
const eyes=[0x241b1eff,guide?0xfffadbff:0xffdfa1ff,0xef9954ff,0xa84c24ff];
// One helmet, face and beard rooted together at the neck. Only the hanging
// end of the beard trails the chin during a sprint.
function head(n,dx,dy,flow){
 for(let y=33;y<=54;y++){
  const left=y<44?33:y<48?38:y<51?40:42;
  const right=y<44?50:y<48?47:46;
  for(let x=left;x<=right;x++){
   const color=sample(8,x,y);
   if(color)set(n,x+dx+(y>=52?flow:0),y+dy,color);
  }
 }
 // One continuous dark line shared with the visor.
 for(const [j,row]of (guide?['0110011','0110011','3332213']:['0000000','0102201','3332213']).entries())
  for(const [i,t]of [...row].entries())set(n,40+i+dx,43+j+dy,eyes[+t]);
}
// 80px cell, 36–37px figure at 2 world units per pixel. Sole exclusive at 70.
// Round each joint and project wool or leather onto the nearest segment.
// Light comes from upper left, even on nearly horizontal shins.
function chain(n,points,radius,paint){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 for(let y=Math.floor(Math.min(...ys)-radius);y<=Math.max(...ys)+radius;y++)
  for(let x=Math.floor(Math.min(...xs)-radius);x<=Math.max(...xs)+radius;x++){
   let best=Infinity,progress,side;
   for(let j=1;j<points.length;j++){
    const [u,v]=points[j-1],dx=xs[j]-u,dy=ys[j]-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
    const a=x-u-t*dx,b=y-v-t*dy,d=Math.hypot(a,b);
    if(d<best){best=d;progress=j-1+t;side=a+b*.85;}
   }
   if(best<=radius)set(n,x,y,best>radius-.85?0x18151aff:paint(progress,side));
  }
}
const shade=(c,near)=>near?c:((c>>>3&0x1f1f1f00)*7+255);
const index=side=>Math.max(-2,Math.min(2,Math.round(side)));
// Four planted samples, then toe-off, recovery, passing and extension.
const feet=guide?[46,43,39,35,32,31,30,43]:[46,43,39,35,32,33,38,44];
const knees=[44,43,41,39,38,40,44,46];
const lifts=[0,0,0,0,2,4,4,2];
function leg(n,near,hip){
 const i=(n+(near?0:4))%8,offset=near?0:2;
 const ankle=feet[i]+offset,sole=70-lifts[i];
 const knee=[knees[i]+offset,hip+[4,4,5,5,5,4,3,3][i]];
 chain(n,[[near?38:42,hip],knee,[ankle,sole-5]],3.65,(t,side)=>
  sample(8,(near?44:38)+index(side*.8),58+Math.round(t*2.5)));
 for(let y=0;y<5;y++)for(let x=-3;x<=4;x++){
  const c=sample(8,44+Math.max(-2,x),65+y);
  if(!c&&x>2)continue;
  set(n,ankle+x,sole-5+y,x===-3?0x181118ff:shade(c,near));
 }
}
const sleeve=[0x522715ff,0xb65b26ff,0x8c4321ff,0x683018ff,0x421b10ff];
const cuff=[0x36160eff,0x874924ff,0xd28a44ff,0x69381aff,0x32170fff];
const skin=[0x291310ff,0x9c482aff,0xe3884aff,0xffc47cff,0xffe4aaff];
// Oppose each hand to its own foot. The far hand passes behind the chest.
const arms=[
 [31,51,30,54],[32,52,32,56],[35,53,36,57],[38,53,41,56],
 [40,52,44,54],[39,52,43,55],[36,53,38,57],[33,52,33,56]
];
function arm(n,near,bob){
 const [ex,ey,hx,hy]=arms[(n+(near?0:4))%8],offset=near?0:10;
 const hand=[hx+offset,hy+bob];
 chain(n,[[35+offset,48+bob],[ex+offset,ey+bob],hand],2.95,(t,side)=>
  shade(t>.83&&t<1.14?0x411d10ff:(t<1?sleeve:cuff)[index(side)+2],near));
 for(const [j,row] of (guide?['  00  ',' 0420 ','043320','032210',' 2110 ','  00  ']:[' 000 ','04320','03220','02110',' 000 ']).entries())
  for(const [i,p] of [...row].entries())if(p!==' ')set(n,hand[0]+i-2,hand[1]+j-2,shade(skin[p],near));
}
for(let n=0;n<8;n++){
 const bob=[0,0,-1,-1,0,0,-1,-1][n],hip=57+bob;
 for(let y=25;y<73;y++)for(let x=20;x<62;x++)set(n,x,y,0);
 leg(n,false,hip);leg(n,true,hip);
 arm(n,false,bob);
 const dx=[2,2,3,3,3,3,2,2][n],dy=1+bob;
 for(let y=45;y<=57;y++)for(let x=34;x<=46;x++){
  const c=sample(8,y>=52&&y<=55?Math.max(37,x):x,y);
  if(c)set(n,x+(y<52?dx-1:1),y+bob,c);
 }
 head(n,dx,dy,[0,-1,-1,0,0,-1,-1,0][n]);
 arm(n,true,bob);
}
for(let n=8;n<=11;n++){
 const rise=n===10?1:0;
 for(let y=30;y<70;y++)for(let x=22;x<60;x++){
  const inhale=n===9||n===10;
  const lift=y<55?rise:0;
  const shoulder=inhale&&y>=47&&y<=54&&(x<36||x>46);
  set(n,x,y,sample(8,x,y+lift+Number(shoulder&&!rise)));
 }
 head(n,0,-rise,0);
}
fs.mkdirSync('assets/vikings163',{recursive:true});
fs.writeFileSync(guide?'output/erik165-guide.png':'assets/vikings163/erik-native.png',PNG.sync.write(a));
