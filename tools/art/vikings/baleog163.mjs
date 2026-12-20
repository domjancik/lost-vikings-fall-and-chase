// Native rig, 80x80 at two world units per pixel. Standing 38px with horns
// (76 world units), root (40,48), ground exclusive 70. Upper-left key light.
// Retain supplied idle portrait and pauldrons from 162 in their original grid.
import fs from 'node:fs';
const releaseGuide=process.argv[2]==='guide166';
const stride=process.argv[2]==='stride167';
const guide=stride||process.argv[2]==='guide165';
import {PNG} from 'pngjs';
const sheet=PNG.sync.read(fs.readFileSync('assets/vikings162/baleog-native.png'));
const address=(n,x,y)=>4*((Math.floor(n/8)*80+y)*sheet.width+n%8*80+x);
const source=Buffer.from(sheet.data);
let cell;
function put(x,y,c){
 if(x<0||x>=80||y<0||y>=80)throw Error('cell overflow');
 sheet.data.writeUInt32BE(c,address(cell,x,y));
}
const colors=s=>s.split(' ').map(h=>parseInt(h+'ff',16));
const wool=colors('0e1019 19202e 243344 35475a 475d70 647d90');
const shade=colors('0d0e16 141a24 1c2836 293846 394858 495d70');
const skin=colors('1a1119 592719 914420 c16a39 f3a15e ffce87');
const far=colors('1a1119 421d18 71341f 99502e d6874e f3ae6a');
const hide=colors('150f15 38201b 68361f a25d29 da8f40 ffca69');
const brown=colors('130d14 2d1917 502d1d 774323 ab6a32 df9949');
const iron=colors('10131d 252d39 3b4755 627789 9ab7c2 eef5dc');
function stamp(x,y,rows,p){
 rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!==' ')put(x+i,y+j,p[c]);}));
}
// Shade the entire limb contour as a union. Never outline the joint inside it.
function limb(points,p){
 const samples=[];
 for(let i=1;i<points.length;i++){
  const [x,y,r]=points[i-1],[u,v,s]=points[i];
  for(let j=0;j<=16;j++)samples.push([x+(u-x)*j/16,y+(v-y)*j/16,r+(s-r)*j/16]);
 }
 for(let y=30;y<70;y++)for(let x=18;x<65;x++){
  let best=0,t;
  for(const [u,v,r]of samples){
   const d=r-Math.hypot(x-u,y-v);
   if(d>best){best=d;t=(x-u)*.82+(y-v)*.56;}
  }
  if(best>0)put(x,y,p[best<.93?0:t<-2?5:t<-1?4:t<.4?3:t<1.55?2:1]);
 }
}
function leg(hx,hy,[k,y,x,sole,roll],near){
 const p=stride?(near?colors('0c111a 182234 273e57 416386 6691ac 98bed2'):colors('090d16 101526 182338 23334a 2d455a 426079')):near?wool:shade;
 const ankle=sole-(roll?4:3);
 limb([[hx,hy,3.8],[k,y,3.75],[x,ankle-1,2.72]],p);
 stamp(k-2,y-2,[' 332','34432',' 4532','  321'],p);
 const leather=stride?(near?colors('1a0e0d 582410 9f461a db7d2e ffb748 ffe09e'):colors('110c11 261113 402021 60341f 834928 a8632f')):near?hide:brown;
 if(roll)stamp(x-3,sole-7,['  12231',' 134321',' 12211','012321',' 012431','  012430','   00000'],leather);
 else stamp(x-3,sole-7,[' 12321','0124320',' 12111',' 12421','01235410','012332210','000000000'],leather);
}
function portrait(dx,dy,shoulderX,shoulderY){
 function original(y,left,right,u,v){
  for(let x=left;x<=right;x++){
   const c=source.readUInt32BE(address(8,x,y));
   const tilt=cell===12?-1:cell===13?1:0;
   const head=left!==29;
   const row=y+(head?Math.round(tilt*(x-41)/5):0);
   if(c)put(x+u-(head?Math.round(tilt*(row-41)/5):0),row+v,c);
  }
 }
 for(let y=40;y<48;y++)original(y,29,36,shoulderX-33,shoulderY-44);
 for(let y=31;y<=50;y++){
  const left=y<40?33:y<45?36:y<48?37:y<49?39:40;
  const right=y<40?49:y<44?47:46-Math.max(0,y-46);
  original(y,left,right,dx,dy);
 }
 if(guide)stamp(39+dx,42+dy,['110011','110011'],[0x181115ff,0xfff4caff]);
}
const steel=colors('101523 425267 859fae d4ecf2');
const brass=colors('281921 85502c e8a94c ffdf89');
function sword([x,y,degrees]){
 const a=degrees*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
 const at=(r,t,c)=>put(Math.round(x+co*r-si*t),Math.round(y+si*r+co*t),c);
 for(let v=y-17;v<=y+16;v++)for(let u=x-16;u<=x+16;u++){
  const r=(u-x)*co+(v-y)*si,t=(v-y)*co-(u-x)*si;
  const w=Math.min(guide?2.7:2.13,((guide?17:16.3)-r)*.66);
  if(r<2||Math.abs(t)>w)continue;
  put(u,v,steel[Math.abs(t)>w-.82?0:t<-.45?1:t<.35?2:3]);
 }
 for(let r=4;r<=14;r++)at(r,.4,steel[3]);
 for(let r=5;r<=11;r++)at(r,-.65,steel[2]);
 for(let r=-4;r<=3;r+=.35)for(let t=-.7;t<=.7;t+=.35)at(r,t,brass[0]);
 at(-3,0,brass[2]);
 for(let t=-3;t<=3;t++){
  at(2,t,brass[0]);at(3,t,brass[Math.abs(t)===3?1:t<0?3:2]);
 }
 stamp(x-2,y-2,[' 010 ','14531','13421',' 2210','  00 '],skin);
}
// Hip shift, compression, lean, near elbow and knuckles, far elbow and
// sword pivot, angle, then near/far knee, ankle x, sole and toe roll.
const steps=stride?[
 [45,60,47,70],[44,61,44,70],[42,60,40,70],[40,60,36,70],
 [38,60,33,70,1],[40,59,33,66,1],[44,58,38,64,1],[47,58,45,66]
]:[
 [43,60,46,70],[43,61,43,70],[41,60,40,70],[39,60,37,70],
 [38,60,34,70,1],[40,60,34,67,1],[45,58,guide?30:36,65,1],[46,58,44,67]
];
const gait=[
 [31,51,32,56,49,51,53,51,-65],
 [31,52,33,56,49,52,53,52,-65],
 [32,50,35,54,48,50,52,51,-66],
 [33,49,38,53,47,50,51,50,-68],
 [34,50,39,53,47,51,51,51,-67],
 [33,51,38,54,48,52,52,52,-66],
 [32,50,35,54,49,50,53,51,-65],
 [31,50,33,55,49,50,54,50,-64]
].map((a,i)=>[0,[1,1,0,0][i%4],1,...a,steps[i],steps[(i+4)%8]]);
const parked=[[37,60,36,70],[45,60,45,70]];
const rest=[0,1,1,0].map((b,i)=>[0,-b,0,32,51-b,38,53-b,47,51-b,50,53-Number(i===2||i===3),-72+2*b,...parked]);
const attack=[
 [-1,1,-1,30,52,36,54,46,52,49,50,-73,[36,61,36,70],[45,61,45,70]],
 [-2,1,-1,29,51,34,53,48,48,49,42,-99,[36,61,35,70],[45,60,46,69]],
 [0,1,1,30,52,34,56,51,48,54,44,-49,[36,61,34,70],[48,60,49,69]],
 [3,3,3,33,53,29,56,55,48,60,50,3,[38,62,34,70,1],[52,61,51,70]],
 [3,4,3,33,54,30,58,53,52,57,56,42,[38,62,34,70,1],[52,62,51,70]],
 [1,2,1,31,53,35,56,48,53,52,54,-39,[37,61,35,70],[47,61,47,70]]
];
function trail(i){
 if(i<2)return;
 const tips=attack.map(p=>{
  const a=p[11]*Math.PI/180;
  return [p[9]+15*Math.cos(a),p[10]+15*Math.sin(a)];
 });
 const end=Math.min(4,i);
 for(let j=Math.max(1,end-2);j<end;j++){
  const [x,y]=tips[j],[u,v]=tips[j+1];
  const [a,b]=tips[j-1],[c,d]=tips[j===3?4:j+2];
  for(let k=0;k<100;k++){
   const t=k/100,s=1-t,h=t*t*(3-2*t),age=(end-j-t)/[0,0,1,1.65,1.7,1.25][i];
   if(age>=1)continue;
   const X=x*(1-h)+u*h+t*s*(s*(u-a)-t*(c-x))*.5;
   const Y=y*(1-h)+v*h+t*s*(s*(v-b)-t*(d-y))*.5;
   const width=[0,0,3,6,5,2][i]*(1-age);
   for(let r=width;r>=0;r-=.4){
    const alpha=Math.round([0,0,1,1,.69,.22][i]*(1-age*age)*(r<1?230:r<2?154:90)*(1-.6*r/width));
    if(alpha>16)put(Math.round(X+(45-X)*r/28),Math.round(Y+(47-Y)*r/22),(r<1?0xfff3c4:r<2?0xc8eaff:0x73b6dc)*256+alpha);
   }
  }
 }
}
function bow(i,x,y,hx,hy){
 // Each wooden limb bows farther toward the archer as the string loads.
 const bend=releaseGuide?[6,3,5,4,4,4][i]:[4,5,6,4,4,4][i];
 for(const side of [-1,1]){
  for(let j=0;j<=10;j+=.1){
   const u=x-Math.round(bend*(1-Math.sqrt(1-j*j/100)));
   stamp(u-1,y+side*Math.round(j),['010','142','010'],hide);
  }
  for(let j=1;j<10;j++)put(x-Math.round(bend*(1-Math.sqrt(1-j*j/100))),y+side*j,hide[j<4?3:4]);
  for(let j=0;j<=32;j++){
   const t=j/32;
   const u=Math.round((i<(releaseGuide?1:3)?hx:x-bend-(i===3?-1:1))*(1-t)+(x-bend)*t);
   put(u,Math.round(hy*(1-t)+(y+side*10)*t),iron[j%5?2:4]);
  }
 }
 if(!releaseGuide&&i<=3){
  const end=i===3?68:hx+25;
  for(let u=hx;u<end;u++){
   put(u,y,hide[5]);put(u,y+1,iron[0]);
  }
  stamp(end-1,y-2,['00','0430','03530','0230','00'],iron);
 }
 stamp(hx-2,hy-2,[' 010 ','13431','24532','12321',' 100 '],skin);
}
function render(n,[shift,drop,lean,ex,ey,hx,hy,fx,fy,x,y,angle,near,rear]){
 cell=n;
 for(let j=0;j<80;j++)for(let i=0;i<80;i++)put(i,j,0);
 const hip=40+shift,chest=hip+lean,sy=44+drop;
 if(n>=26&&n<=31)trail(n-26);
 leg(hip+2,54+drop,rear,false);
 leg(hip-2,54+drop,near,true);
 limb([[chest+5,sy+1,3.4],[fx,fy,3.2],[x,y,2.55]],far);
 stamp(fx-2,fy-2,[' 443','3422','2211'],far);
 stamp(Math.round((fx+x)/2)-1,Math.round((fy+y)/2)-2,['010','242','132','121','010'],iron);
 stamp(chest+3,sy-2,[' 00000','0244430','01355320',' 0123210','  00000'],iron);
 limb([[chest,sy+2,6.7],[hip,52+drop,6.3]],wool);
 stamp(chest-4,sy+4,['321','3211','43211','343211','2321112'],iron);
 stamp(hip-6,53+drop,['0112334343210','0132142153210','0011124321100','  0001110000'],hide);
 const sx=chest-7+(n<8?Math.sign(hx-35):0);
 if(n>=32)portrait(chest-40,drop,sx,sy);
 limb([[sx,sy+2,3.55],[ex,ey,3.5],[hx,hy,2.65]],skin);
 const cx=Math.round((ex+hx)/2),cy=Math.round((ey+hy)/2);
 stamp(ex-2,ey-2,[' 443','4532','3422','2311'],skin);
 stamp(cx-2,cy-2,[' 010 ','03531','14531','01210',' 000 '],iron);
 stamp(hx-2,hy-2,[' 010 ','13431','24532','12321',' 100 '],skin);
 if(n<32)portrait(chest-40,drop,sx,sy);
 else bow(n-32,x,y,hx,hy);
 if(angle!==null)sword([x,y,angle]);
 else stamp(x-2,y-2,[' 010 ','14531','13421',' 2210','  00 '],skin);
}
gait.concat(rest).forEach((p,n)=>render(n,p));
attack.forEach((p,i)=>render(i+26,p));
render(12,[0,0,-1,32,51,38,53,47,50,50,51,-70,...parked]);
render(13,[0,1,1,32,52,38,54,47,52,50,54,-68,...parked]);
const tuck=[[39,59,36,67],[49,56,46,65]];
const crouch=[[38,62,36,70],[48,61,46,70]];
[
 [0,-1,1,32,50,32,55,49,49,51,46,null,...tuck],
 [0,-1,0,31,49,30,54,49,48,51,45,null,[37,59,34,66],[48,56,45,65]],
 [0,0,0,30,50,32,55,50,48,55,50,null,[37,60,36,68],[48,57,46,67]],
 [0,1,1,31,52,32,56,51,49,55,52,null,[38,61,36,70],[47,59,46,69]],
 [0,4,2,33,55,39,56,51,54,56,53,-62,...crouch],
 [0,2,1,33,53,39,54,49,53,53,54,-63,...crouch],
 rest[0],
 [-2,2,-1,29,52,35,54,44,52,48,52,-83,[37,61,35,70],[45,60,44,70]]
].forEach((p,i)=>render(i+18,p));
[
 ...(releaseGuide?[[0,1,-1,28,46,34,47,50,48,55,48],[0,1,-1,27,46,32,47,51,48,56,48],[0,1,-1,27,47,31,48,51,48,56,48],[0,1,0,29,48,34,49,51,48,56,48],[0,1,0,30,49,36,50,50,49,55,49],[0,1,0,31,50,38,52,49,50,54,51]]:[[0,1,0,32,50,39,48,51,48,56,48],
 [0,1,-1,30,49,37,48,51,48,57,48],
 [0,1,-1,28,47,35,47,51,47,57,47],
 [0,1,-1,28,46,34,47,51,47,57,47],
 [0,1,0,30,48,36,48,51,48,57,48],
 [0,1,0,31,49,37,49,50,49,56,49]])
].forEach((p,i)=>render(i+32,[...p,null,[36,60,35,70],[46,60,46,70]]));
fs.mkdirSync('assets/vikings163',{recursive:true});
if(stride){
 const board=new PNG({width:4*56*5,height:2*48*5});
 for(let i=0;i<8;i++)for(let y=0;y<240;y++)for(let x=0;x<280;x++){
  const c=sheet.data.readUInt32BE(address(i,14+Math.floor(x/5),26+Math.floor(y/5)));
  board.data.writeUInt32BE(c||0x36b2aaff,4*((Math.floor(i/4)*240+y)*board.width+i%4*280+x));
 }
 fs.writeFileSync('assets/vikings167/baleog-stride.png',PNG.sync.write(board));
}else fs.writeFileSync(releaseGuide?'output/bow166.png':guide?'output/baleog165-guide.png':'assets/vikings163/baleog-native.png',PNG.sync.write(sheet));
