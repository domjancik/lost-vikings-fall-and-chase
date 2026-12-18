import {PNG} from 'pngjs';
import fs from 'node:fs';
import {ladderContacts} from '../../../src/heroes/ladder-contacts.js';
import faces from './face157.cjs';
import olaf from './olaf157.cjs';
const dir='assets/vikings157/';
const edits=new URL('./edits/',import.meta.url);
const patches=fs.readdirSync(edits).filter(f=>f.endsWith('.json')).sort()
 .map(f=>JSON.parse(fs.readFileSync(new URL(f,edits),'utf8')));
function applyEdits(name,img){
 for(const patch of patches)if(patch.sheet===name){
  for(const [coord,hex] of Object.entries(patch.pixels)){
   const [cell,x,y]=coord.split(',').map(Number);
   if(!/^\d+,\d+,\d+$/.test(coord)||cell>=img.height/10||x>=80||y>=80||
     (hex!==null&&!/^#[0-9a-f]{6}$/i.test(hex)))throw Error('Invalid edit '+coord);
   put(img,cell%8*80+x,Math.floor(cell/8)*80+y,hex===null?0:parseInt(hex.slice(1)+'ff',16));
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
 const r=k<26?k%13:k-26+8, sway=Math.round(Math.sin((k+5)*Math.PI/13));
 const cloth=id===2?wool:armor;
 for(const side of [-1,1]){
  const x=side<0?35:44,planted=x===q.bootX;
  const sole=planted?q.sole:57+r;
  const knee=x+side*(planted?0:Math.round(2*Math.sin(Math.PI*r/13)));
  const ky=Math.min(sole-4,Math.round((54+sole-3)/2));
  bone(c,40+3*side,54,knee,ky,3,cloth);
  bone(c,knee,ky,x,sole-3,2,cloth);
  stamp(c,x-2,sole-5,['01110','03420','03210','02320','00000'],leather);
  const hand=side<0?33:46,grip=hand===q.handX;
  const hy=grip?q.handY:k>=26?37-(k-26):33+r;
  const elbow=40+side*(9+Math.round((hy-34)/9));
  bone(c,40+side*5,47,elbow,Math.round((hy+50)/2),2,id===1?armor:leather);
  bone(c,elbow,Math.round((hy+50)/2),hand,hy+1,2,skin);
 }
 // Retain the original rear-view metal, harness, cloak and shield relief.
 for(let y=26;y<65;y++)for(let x=26;x<54;x++){
  const value=source(x,y);if(!value)continue;
  const dome=y<44&&x>=33&&x<=46&&y>=34;
  const body=y>=44&&y<=(id===2?(raised?59:64):57)&&Math.abs(x-40)<=(id===2?10:7);
  if(id===2&&!raised&&body&&y>=62&&Math.abs(x-q.bootX)<=2&&y-4>=q.sole-1)continue;
  if(dome||body||raised&&y<33)put(c,x+(raised&&y<33?0:sway),y-(id===2&&body?(raised?2:4):0),value);
 }
 // Rest the disc on a steel helmet saddle while both hands climb.
 if(raised)stamp(c,37,32,['0123210',' 12321 ',' 01210 ','  131  ','  020  ','  010  '],armor);
 // The helmet sits above the back strap. Keep the lower rim visible.
 if(id===2&&!raised)for(let y=35;y<=43;y++)for(let x=33;x<=46;x++){
  const v=source(x,y);
  if(v)put(c,x+sway,y,v);
 }
 for(const side of [-1,1]){
  const x=side<0?33:46,hy=x===q.handX?q.handY:k>=26?37-(k-26):33+r;
  stamp(c,x-2,hy-2,[' 000 ','03430','04320',' 210 ',' 00  '],skin);
 }
 return c;
}
for(const [id,name]of ['erik','baleog','olaf'].entries()){
 const a=PNG.sync.read(fs.readFileSync('assets/vikings156/'+name+'-native.png'));
 if(id!==2)faces(a,id);
 else olaf(a);
 const template={...a,data:Buffer.from(a.data)};
 const sheet=new PNG({width:640,height:id===2?640:320});
 for(const raised of id===2?[false,true]:[false])for(let k=0;k<31;k++){
  const n=k+(raised?32:0),c=climb(template,id,raised,k);
  PNG.bitblt(c,sheet,0,0,80,80,n%8*80,Math.floor(n/8)*80);
  if([0,6,13,19].includes(k)){
   const key=(raised?52:14)+[0,6,13,19].indexOf(k);
   PNG.bitblt(c,a,0,0,80,80,key%8*80,Math.floor(key/8)*80);
  }
 }
 for(const [key,img]of [['native',a],['climb',sheet]]){
  const file=name+'-'+key+'.png';
  applyEdits(file,img);
  fs.writeFileSync(dir+file,PNG.sync.write(img));
 }
}
