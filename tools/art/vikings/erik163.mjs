import fs from 'node:fs';
import {PNG} from 'pngjs';
// Retained ImageGen identity and material samples. Never inherit the procedural
// trouser replacement or the pasted-on eyes from the later walk compilers.
const load=v=>PNG.sync.read(fs.readFileSync('assets/vikings'+v+'/erik-native.png'));
const raw=load(90),a=load(159),ref=load(159);
const address=(n,x,y)=>4*((Math.floor(n/8)*80+y)*640+n%8*80+x);
const sample=(n,x,y)=>raw.data.readUInt32BE(address(n,x,y));
const set=(n,x,y,c)=>a.data.writeUInt32BE(c,address(n,x,y));
const eyes=[0x241b1eff,0xffdfa1ff,0xef9954ff,0xa84c24ff];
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
 for(const [j,row]of ['0000000','0102201','3332213'].entries())
  for(const [i,t]of [...row].entries())set(n,40+i+dx,43+j+dy,eyes[+t]);
}
// The stride is keyed from the foot up. Knee and ankle tracks alternate by
// half a cycle. Sample the actual wool folds and boot grain from standing art.
const feet=[46,41,36,33,31,33,42,45];
const knees=[44,43,41,38,36,37,44,46];
const lifts=[0,0,0,0,4,4,4,1];
function leg(n,near,hip){
 const i=(n+(near?0:4))%8;
 const hx=near?38:42,ax=feet[i]+(near?0:2),kx=knees[i]+(near?0:2);
 const sole=70-lifts[i],knee=Math.min(hip+4,sole-6);
 const line=(p,q,t)=>Math.round(p+(q-p)*t);
 const root=near?44:38;
 for(let y=hip;y<sole;y++){
  const boot=y>=sole-5;
  const center=y<knee?line(hx,kx,(y-hip)/(knee-hip)):
    line(kx,ax,Math.min(1,(y-knee)/(sole-4-knee)));
  const v=boot?70-(sole-y):line(58,63,(y-hip)/(sole-hip-5));
  for(let z=-3;z<=3;z++){
   const u=boot?(near?45+z:37+z):root+z;
   let c=sample(8,u,v);
   if(boot&&i===5&&z===3&&y===sole-1)continue;
   if(!c&&boot)continue;
   if(!c||!boot&&Math.abs(z)===3)c=0x181621ff;
   const toeRoll=boot&&i>=4&&i<=6?Math.round((v-65)*.45)-1:0;
   set(n,center+z+(near&&boot?1:0)+toeRoll,y,c);
  }
 }
}
for(let n=0;n<8;n++){
 const bob=[0,0,-1,-1,0,0,-1,-1][n],hip=57+bob;
 for(let y=25;y<73;y++)for(let x=20;x<62;x++)set(n,x,y,0);
 leg(n,false,hip);leg(n,true,hip);
 const dx=[2,2,3,3,3,3,2,2][n],dy=1+bob;
 // Keep the generated sleeves, belt and arms, trimming the old cranial edge.
 for(let y=44+dy;y<=hip+1;y++)for(let x=25;x<58;x++){
  const c=ref.data.readUInt32BE(address(n,x,y));
  if(c&&!(y>=hip&&(c>>>8&255)>=(c>>>24)))set(n,x,y,c);
 }
 head(n,dx,dy,[0,-1,-1,0,0,-1,-1,0][n]);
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
fs.writeFileSync('assets/vikings163/erik-native.png',PNG.sync.write(a));
