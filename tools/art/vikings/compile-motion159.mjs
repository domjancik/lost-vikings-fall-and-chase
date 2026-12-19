import fs from 'node:fs';
import {PNG} from 'pngjs';
import {ladderContacts} from '../../../src/heroes/ladder-contacts.js';
const dest='assets/vikings159/';
fs.mkdirSync(dest,{recursive:true});
const load=(version,name)=>PNG.sync.read(fs.readFileSync('assets/vikings'+version+'/'+name+'.png'));
const at=(img,n,x,y)=>4*((Math.floor(n/8)*80+y)*img.width+n%8*80+x);
const read=(img,n,x,y)=>img.data.readUInt32BE(at(img,n,x,y));
const put=(img,n,x,y,v)=>img.data.writeUInt32BE(v,at(img,n,x,y));
const palette=s=>s.split(' ').map(h=>parseInt(h+'ff',16));
const flesh=palette('21161c 64301f a4522c e68c50 ffc478 ffe6a6');
const iron=palette('11141d 252c39 445263 768da2 b1ced7 f1ead1');
function paint(a,n,x,y,rows,p){
 rows.forEach((s,j)=>[...s].forEach((v,i)=>{if(v!==' ')put(a,n,x+i,y+j,p[v])}));
}
function walk(a,raw){
 // Keep the generated upper arm, its cast shadow and its arc around the belt.
 const fists=[[31,53],[32,54],[34,53],[37,52],[38,51],[36,52],[34,52],[32,53]];
 fists.forEach(([x,y],n)=>{
  for(let j=42;j<59;j++)for(let i=25;i<=41;i++)put(a,n,i,j,read(raw,n,i,j));
  // Pick up the inside of the elbow with a warm forearm, iron cuff and thumb.
  paint(a,n,x-3,y-4,[' 342 ',' 4321',' 3221'],flesh);
  paint(a,n,x-3,y-2,['  010 ',' 04321',' 3210 '],iron);
  paint(a,n,x-2,y-1,['  010 ',' 13431',' 34532',' 23221','  110 '],flesh);
  for(let j=y+2;j<=56;j++)for(let i=x-3;i<x;i++){
   if(i<34&&read(a,n,i,j)>>>24>115)put(a,n,i,j,0);
  }
 });
}
function climb(a,raw,id,raised,k,oldClimb){
 const n=raised?52:14,get=(x,y)=>read(raw,n,x,y);
 const pose=k<26?Math.round(Math.round(k*3/13)*13/3)%26:k;
 const r=k<26?pose%13:k-18;
 const q=ladderContacts(2*(k<26?k+5:k-26)-44,0,id,raised);
 const roll=Math.round(Math.sin((pose+5)*Math.PI/13));
 const write=(x,y,v)=>{if(v)put(a,0,x,y,v)};
 // Far plane. The grip and arm pass behind the pauldron, neck and horns.
 for(const side of [-1,1]){
  const x=side<0?33:46,grip=x===q.handX;
  const y=grip?q.handY:k>=26?37-(k-26):33+r;
  const elbow=40+side*9;
  const ey=Math.round((y+54)/2);
  function arm(x1,y1,x2,y2,p){
   const dx=x2-x1,dy=y2-y1;
   for(let j=Math.min(y1,y2)-3;j<=Math.max(y1,y2)+3;j++){
    for(let i=Math.min(x1,x2)-3;i<=Math.max(x1,x2)+3;i++){
     const t=Math.max(0,Math.min(1,((i-x1)*dx+(j-y1)*dy)/(dx*dx+dy*dy||1)));
     const u=i-x1-t*dx,v=j-y1-t*dy,d=Math.hypot(u,v);
     if(d>2.85)continue;
     const light=u*.75+v;
     if(d>2.05&&read(a,0,i,j))continue;
     write(i,j,p[d>2.3?0:light<-1.5?4:light<0?3:light<1.6?2:1]);
    }
   }
  }
  arm(40+5*side,47,elbow,ey,id===1?iron:flesh);
  arm(elbow,ey,x,y+1,flesh);
  paint(a,0,x-2,y-2,[' 000 ','03431','04321',' 2110','  10 '],flesh);
 }
 // Retain each original extended leg and boot. Crop the hidden upper thigh
 // on bent poses and let the knee swing outward, keeping the ankle registered.
 const [cx,bottom,half]=[[43,70,3],[42,72,3],[42,70,3]][id];
 const leg=(x,y)=>read(raw,id===2?52:14,x,y);
 for(const side of [-1,1]){
  const x=side<0?35:44,planted=x===q.bootX;
  const sole=planted?q.sole:Math.max(64,57+r);
  // The calf folds behind the raised knee. Keep its volume even when the
  // boot is high enough to be mostly occluded by the belt.
  const bend=Math.min(3,Math.max(0,Math.round((70-sole)/4)));
  // An underlayer joins the tunic to the boot. Retain the original highlights
  // above it and a single dark leather contour on each side.
  if(id===2){
   const leather=palette('1d1419 38201c 603721 965831 ca813c ffc788');
   for(let y=55;y<sole;y++){
    const v=sole-y,row=v===1?' 00000 ':v<=4?' 12210 ':'0123320';
    for(let i=0;i<7;i++)if(row[i]!==' ')write(x+side*(i-3),y,leather[+row[i]]);
   }
  }
  if(id===0)paint(a,0,x-2,sole-5,['01110','02220','01220','01210','00000'],palette('181318 36211b 653d23'));
  for(let y=58;y<sole;y++){
   const d=sole-y,sy=Math.max(id===2?59:58,bottom-d);
   const offset=side*Math.min(1,bend)*Number(d>4);
   const center=x+offset;
   for(let i=-half;i<=half;i++){
    const c=leg(cx+i,sy);
    if(!c||id===2&&i===-3)continue;
    const shade=side===1?c:(((c>>>24)*.72|0)<<24|((c>>>16&255)*.76|0)<<16|((c>>>8&255)*.86|0)<<8|255)>>>0;
    write(center+side*i,y,shade);
   }
  }
  if(id!==2){
   const wool=id===1?iron:palette('10111b 202333 383949 53586d 78829a 969eab');
   const knee=x+side*Math.min(1,bend);
   for(let j=0;j<8;j++){
    const v=54+j;
    const center=Math.round((40+side*2)*(1-j/7)+knee*j/7);
    const row=['0122210','0123210','0123320','0124320','0123320','0123220','0122210',' 01110 '][j];
    for(let i=0;i<7;i++){
     const u=center+i-3;
     if(row[i]===' '||planted&&v>=sole-1&&Math.abs(u-x)<2)continue;
     const tone=+row[i];
     if(!tone&&read(a,0,u,v))continue;
     write(u,v,wool[side<0&&tone>1?tone-1:tone]);
    }
   }
  }
 }
 // Near plane. Keep the actual back, harness, mail, pauldrons and helmet.
 for(let y=34;y<=64;y++)for(let x=27;x<=53;x++){
  const dx=x-40;
  let keep=y<41?Math.abs(dx)<=7:Math.abs(dx)<=4;
  if(id===0&&y>=45)keep=y<=57&&Math.abs(dx)<=6;
  if(id===1&&y>=44)keep=y<=56&&(y<49?x>=31&&x<=47:x>=34&&x<=45);
  if(id===2&&raised&&y<44)keep=false;
  if(id===2&&raised&&y>=44)keep=y<=58&&x>=29&&x<=52;
  if(id===2&&!raised&&y>=45)keep=Math.abs(dx)<=Math.min(12,6+(y-45)*2);
  if(!keep)continue;
  if(id===2&&!raised&&y>60&&Math.abs(x+roll-q.bootX)<=2&&y-4>=q.sole-1)continue;
  const lift=id===2&&y>=45?(raised?1:4):0;
  if(id===2&&raised&&y===58&&Math.abs(dx)<7)continue;
  write(x+roll,y-lift,get(x,y));
 }
 if(id===2)for(let y=35;y<=44;y++)for(let x=y<=40?33:36;x<=(y<=40?48:44);x++)write(x+roll,y,read(raw,14,x,y));
 if(raised){
  for(let y=21;y<=35;y++)for(let x=26;x<=54;x++)
   if(y<=29||Math.abs(x-40)<=2)write(x,y,read(oldClimb,32,x,y));
 }
}

for(const [id,name]of ['erik','baleog','olaf'].entries()){
 const a=load(158,name+'-native'),raw=load(156,name+'-native');
 const oldClimb=load(158,name+'-climb');
 if(id===1)walk(a,raw);
 const sheet=new PNG({width:640,height:id===2?640:320});
 for(const raised of id===2?[false,true]:[false])for(let k=0;k<31;k++){
  const n=k+(raised?32:0),c=new PNG({width:80,height:80});
  climb(c,raw,id,raised,k,oldClimb);
  PNG.bitblt(c,sheet,0,0,80,80,n%8*80,Math.floor(n/8)*80);
  if([0,4,13,17].includes(k)){
   const key=(raised?52:14)+[0,4,13,17].indexOf(k);
   PNG.bitblt(c,a,0,0,80,80,key%8*80,Math.floor(key/8)*80);
  }
 }
 for(const [kind,img]of [['native',a],['climb',sheet]]){
  const file=name+'-'+kind+'.png',dir=new URL('./edits/',import.meta.url);
  // Older edits already reside in the retained 158 input.
  for(const path of fs.readdirSync(dir).filter(p=>p.startsWith('159-')&&p.endsWith('.json')).sort()){
   const patch=JSON.parse(fs.readFileSync(new URL(path,dir),'utf8'));
   if(patch.sheet!==file)continue;
   for(const [key,color]of Object.entries(patch.pixels)){
    const [n,x,y]=key.split(',').map(Number);
    if(!/^\d+,\d+,\d+$/.test(key)||n>=img.height/10||x>=80||y>=80||color!==null&&!/^#[a-f0-9]{6}$/i.test(color))throw Error(key);
    put(img,n,x,y,color===null?0:parseInt(color.slice(1)+'ff',16));
   }
  }
  fs.writeFileSync(dest+file,PNG.sync.write(img));
 }
}
