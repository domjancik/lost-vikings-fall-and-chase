import {PNG} from 'pngjs';
import fs from 'node:fs';
import {ladderContacts} from '../../../src/heroes/ladder-contacts.js';
import faces from './face157.cjs';
import olaf from './olaf157.cjs';
const dir='assets/vikings158/';
fs.mkdirSync(dir,{recursive:true});
const edits=new URL('./edits/',import.meta.url);
const files=fs.readdirSync(edits).filter(f=>f.endsWith('.json')).sort();
const patches=files
 .map(f=>JSON.parse(fs.readFileSync(new URL(f,edits),'utf8')));
const cloak=patches[files.indexOf("olaf-cloak.json")];
const climbKey=k=>k<26?Math.round(Math.round(k*3/13)*13/3)%26:k;
function applyEdits(name,img){
 for(const patch of patches)if(patch.sheet===name){
  for(const [coord,hex] of Object.entries(patch.pixels)){
   const [cell,x,y]=coord.split(',').map(Number);
   if(!/^\d+,\d+,\d+$/.test(coord)||cell>=img.height/10||x>=80||y>=80||
     (hex!==null&&!/^#[0-9a-f]{6}$/i.test(hex)))throw Error('Invalid edit '+coord);
   // The inherited tunic seam follows the shoulder roll.
   const k=cell-32,key=climbKey(k);
   const sway=n=>Math.round(Math.sin((n+5)*Math.PI/13));
   const shift=patch===cloak?sway(key)-sway(k):0;
   put(img,cell%8*80+x+shift,Math.floor(cell/8)*80+y,hex===null?0:parseInt(hex.slice(1)+'ff',16));
  }
 }
}
const pixel=(a,x,y)=>a.data.readUInt32BE((y*a.width+x)*4);
const put=(a,x,y,v)=>a.data.writeUInt32BE(v,(y*a.width+x)*4);
const colors=s=>s.split(' ').map(hex=>parseInt(hex+'ff',16));
const skin=colors('2b191c 743922 b85b31 e99054 ffc889');
const leather=colors('1b1417 49281e 804129 b97038 eda65b');
const armor=colors('101321 252534 444755 778493 bbc1c3');
const wool=colors('20171b 41271f 643f2d 95633a d49550');
function bone(im,x,y,u,v,r,p){
 for(let j=Math.min(y,v)-r;j<=Math.max(y,v)+r;j++)for(let i=Math.min(x,u)-r;i<=Math.max(x,u)+r;i++){
  const dx=u-x,dy=v-y,t=Math.max(0,Math.min(1,((i-x)*dx+(j-y)*dy)/(dx*dx+dy*dy||1)));
  const a=i-x-t*dx,b=j-y-t*dy,d=Math.hypot(a,b);
  if(d<=r+.25)put(im,i,j,p[d>r-.65?0:a+b<-.8?3:a+b>.9?1:2]);
 }
}
function stamp(im,x,y,rows,p){
 rows.forEach((row,j)=>[...row].forEach((s,i)=>{if(s!==' ')put(im,x+i,y+j,p[+s]);}));
}
function climb(src,id,raised,k){
 const q=ladderContacts(2*(k<26?k+5:k-26)-44,0,id,raised);
 const c=new PNG({width:80,height:80}),n=raised?52:14;
 const source=(x,y)=>pixel(src,n%8*80+x,Math.floor(n/8)*80+y);
 // Six exposures per stride. The free limbs and shoulder roll hold their
 // key while planted wrists and ankles compensate for the moving root.
 const key=climbKey(k);
 const r=k<26?key%13:k-26+8, sway=Math.round(Math.sin((key+5)*Math.PI/13));
 const cloth=id===2?wool:armor;
 for(const side of [-1,1]){
  const x=side<0?35:44,planted=x===q.bootX;
  const sole=planted?q.sole:57+r;
  const knee=x+side*(planted?0:Math.round(2*Math.sin(Math.PI*r/13)));
  const ky=Math.min(sole-4,Math.round((54+sole-3)/2));
  bone(c,40+3*side,54,knee,ky,3,cloth);
  bone(c,knee,ky,x,sole-3,2,cloth);
  stamp(c,x-2,sole-5,['01110','03420','03210','02320','00000'],leather);
  const grip=(side<0?30:49)===q.handX,hand=side<0?30:49;
  const hy=grip?q.handY:k>=26?37-(k-26):33+r;
  const wrist=hand+(grip?0:side*(r===4||r===9?2:0));
  const elbow=40+side*(10+Math.round((hy-34)/7));
  bone(c,40+side*5,47,elbow,Math.round((hy+50)/2),2,id===1?armor:leather);
  bone(c,elbow,Math.round((hy+50)/2),wrist,hy+1,2,skin);
 }
 // Retain the original rear-view metal, harness, cloak and shield relief.
 for(let y=26;y<65;y++)for(let x=26;x<54;x++){
  const value=source(x,y);if(!value)continue;
  // Keep horns but exclude baked-in hands alongside the neck.
  const dome=y<44&&y>=34&&Math.abs(x-40)<=(y<40?6:4);
  const body=y>=44&&y<=(id===2?(raised?59:64):57)&&Math.abs(x-40)<=(id===2?10:7);
  if(id===2&&!raised&&body&&y>=62&&Math.abs(x-q.bootX)<=2&&y-4>=q.sole-1)continue;
  if(dome||body||raised&&y<33)put(c,x+(raised&&y<33?0:sway),y-(raised&&y<33?3:0)-(id===2&&body?(raised?2:4):0),value);
 }
 // Rest the disc on a steel helmet saddle while both hands climb.
 if(raised)stamp(c,37,29,['0123210',' 12321 ',' 01210 ','  131  ','  020  ','  131  ','  121  ','  121  ','  010  '],armor);
 // The helmet sits above the back strap. Keep the lower rim visible.
 if(id===2&&!raised)for(let y=35;y<=43;y++)for(let x=y<40?34:36;x<=(y<40?46:44);x++){
  const v=source(x,y);
  if(v)put(c,x+sway,y,v);
 }
 for(const side of [-1,1]){
  const x=side<0?30:49,hy=x===q.handX?q.handY:k>=26?37-(k-26):33+r;
  stamp(c,x-2+(x===q.handX?0:side*(r===4||r===9?2:0)),hy-2,[' 000 ','03430','04320',' 210 ',' 00  '],skin);
 }
 return c;
}
for(const [id,name]of ['erik','baleog','olaf'].entries()){
 const a=PNG.sync.read(fs.readFileSync('assets/vikings156/'+name+'-native.png'));
 if(id!==2){faces(a,id);retouch(a,id);}
 else olaf(a);
 const template={...a,data:Buffer.from(a.data)};
 const sheet=new PNG({width:640,height:id===2?640:320});
 for(const raised of id===2?[false,true]:[false])for(let k=0;k<31;k++){
  const n=k+(raised?32:0),c=climb(template,id,raised,k);
  PNG.bitblt(c,sheet,0,0,80,80,n%8*80,Math.floor(n/8)*80);
  if([0,4,13,17].includes(k)){
   const key=(raised?52:14)+[0,4,13,17].indexOf(k);
   PNG.bitblt(c,a,0,0,80,80,key%8*80,Math.floor(key/8)*80);
  }
 }
 for(const [key,img]of [['native',a],['climb',sheet]]){
  const file=name+'-'+key+'.png';
  applyEdits(file,img);
  fs.writeFileSync(dir+file,PNG.sync.write(img));
 }
}

// Fixed rigid equipment registered to the brow, not to the moving feet.
function retouch(a,id){
 const src={...a,data:Buffer.from(a.data)};
 const read=(n,x,y)=>pixel(src,n%8*80+x,Math.floor(n/8)*80+y);
 if(!id){
  const brow=[[41,44],[42,44],[43,42],[42,42],[42,43],[42,44],[42,42],[41,43]];
  brow.forEach(([x,y],n)=>{
   for(let j=28;j<y;j++)for(let i=28;i<56;i++)
    put(a,n*80+i,j,read(0,i-x+41,j-y+44));
  });
  return;
 }
 // A leather cuff and closed free fist. Keep the blade on the forward arm.
 for(let n=0;n<8;n++){
  const x=[28,29,29,31,32,31,30,28][n],y=[50,51,49,48,50,51,49,49][n];
  for(let j=48;j<58;j++)for(let i=26;i<x+3;i++)put(a,80*n+i,j,0);
  for(let j=y+3;j<=56;j++)for(let i=x;i<=x+3;i++)put(a,80*n+i,j,0);
  stamp(a,80*n+x,y-2,[' 0120',' 1320',' 0210',' 3430',' 3220',' 010 '],leather);
 }
 // Single far-arm slash, with a continuous pivot from the shoulder.
 for(const [i,[x,y,dx,dy]] of [[47,50,4,-12],[48,43,-2,-13],[51,45,9,-10],[54,50,13,1],[52,54,10,9],[48,53,8,-10]].entries()){
  const c=new PNG({width:80,height:80});
  PNG.bitblt(src,c,0,80,80,80,0,0);
  const lean=[0,-1,0,2,1,0][i];
  PNG.bitblt(src,c,22,108,36,28,22+lean,28);
  for(let j=37;j<60;j++)for(let u=45;u<60;u++)if(j>=48||u>=47+lean)put(c,u,j,0);
  stamp(c,44,48,['110 ','210 ','210 ','110 ','230 ','320 ','110 ','00  '],leather);
  const ex=46+Math.floor((x-46)/2),ey=Math.min(54,y+3);
  bone(c,44+lean,46,ex,ey,2,leather);
  stamp(c,43+lean,43,[' 0110 ',' 34320',' 23210',' 11100',' 00   '],armor);
  bone(c,ex,ey,x,y,2,skin);
  const metal=colors('12141f 344250 7995aa d4ecf2 fffcee');
  const line=(a,b,d,e,v)=>{
   const steps=Math.max(Math.abs(d-a),Math.abs(e-b),1);
   for(let t=0;t<=steps;t++)put(c,Math.round(a+(d-a)*t/steps),Math.round(b+(e-b)*t/steps),v);
  };
  const u=Math.round(dx/6),v=Math.round(dy/6);
  bone(c,x+u,y+v,x+dx,y+dy,1,metal);
  line(x+u,y+v,x+dx,y+dy,metal[3]);
  line(x+u-v,y+v+u,x+u+v,y+v-u,leather[3]);
  stamp(c,x-2,y-2,[' 000 ','03430','03210',' 210 ',' 00  '],skin);
  PNG.bitblt(c,a,0,0,80,80,(26+i)%8*80,240);
 }
}
