import {PNG} from 'pngjs';
import fs from 'node:fs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';
import {paletteC} from './fall-palette.mjs';
const read=name=>PNG.sync.read(fs.readFileSync('assets/concepts/suncrane/'+name+'.png'));
const sky=read('palace');
const distance=new PNG({width:960,height:640});
distance.data=Buffer.from(prepareScenePixels(sky.data,sky.width,sky.height,960,640));
fs.writeFileSync('assets/palette-source/suncrane/palace.png',PNG.sync.write(distance));
distance.data=paletteC(distance.data,960,640);
fs.writeFileSync('assets/suncrane/palace.png',PNG.sync.write(distance,{deflateLevel:9}));
// station.png in concepts is a design reference only. Draw every pixel
// of the production sprites on the final grid. Coordinates are cell-local.
const sheet=new PNG({width:288,height:288});
const ramp=s=>s.split(' ').map(h=>[...Buffer.from(h,'hex'),255]);
const gold=ramp('1e1326 512037 843821 b96326 e79936 ffc858 fff2ad'),
 stone=ramp('201830 493548 715055 986857 c58e6e e3b783 ffe2ac'),
 blue=ramp('120f26 191938 212455 273776 33589f 4884ba 8cc6d5'),
 enamel=ramp('171331 142453 145386 138fa7 5ed5d1 bffff4 ffffff');
let id;
function dot(x,y,col){
 const i=((96*Math.floor(id/3)+y)*288+96*(id%3)+x)*4;
 sheet.data.set(col,i);
}
function rect(x,y,w,h,col){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,col)}
function frame(x,y,w,h,r=gold){
 rect(x,y,w,h,r[0]);rect(x+1,y+1,w-2,h-2,r[2]);
 rect(x+1,y+1,w-2,1,r[5]);rect(x+1,y+1,1,h-2,r[4]);
 rect(x+2,y+2,w-4,h-4,r[3]);dot(x+1,y+1,r[6]);
}
function gem(x,y,n,r=gold){
 for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
  const d=Math.abs(a)+Math.abs(b);
  if(d<=n)dot(x+a,y+b,r[d===n?0:a+b<0?5:2]);
 }
 dot(x,y-1,r[6]);dot(x,y,r[4]);
}
function shaft(x,y,h,r){
 for(let i=0;i<9;i++)rect(x-4+i,y,1,h,r[[0,2,4,6,5,4,3,1,0][i]]);
 for(let j=2;j<h;j+=9)rect(x-3,y+j,7,1,r[2]);
 for(const v of [y-2,y+h-4])frame(x-6,v,13,6,r);
}
function arc(x,y,rad,w,left,right=left){
 for(let i=-rad;i<=rad;i++)for(let j=-rad;j<=0;j++){
  const d=Math.round(Math.hypot(i,j)),k=rad-d;
  if(k<0||k>=w)continue;
  const r=i<=0?left:right,angle=Math.atan2(i,-j);
  let shade=[0,5,3,4,3,2,1,5,2,0][k];
  if(k>1&&k<7&&Math.abs(Math.sin(12*angle))*d<6)shade=1;
  if(k===4&&Math.cos(24*angle)<-.8)shade=6;
  dot(x+i,y+j,r[shade]);
 }
}
for(id of [0,1]){
 const r=id?stone:gold;
 for(const x of [28,68]){
  for(let i=-20;i<20;i++){
   const y=40-Math.floor(Math.sqrt(400-i*i));
   rect(x+i,y,1,69-y,blue[0]);
   const a=Math.abs(i),height=10+a+(a*a>>4)-(id?(Math.abs(i*3)%7):0);
   for(let j=0;j<height&&y+j<68;j++){
    const fold=(i+Math.floor(j*i/42)+64)%7;
    dot(x+i,y+j,j>=height-2?r[j===height-1?1:4]:blue[[1,2,4,5,4,3,2][fold]-id]);
   }
  }
  arc(x,40,24,10,r);
  gem(x,19,4,gold);gem(x,19,2,blue);
 }
 for(const x of [8,48,88]){shaft(x,39,32,stone);gem(x,39,5,gold)}
 frame(2,66,92,6,stone);frame(2,80,92,6,stone);
 for(let x=6;x<=90;x+=6){
  if(id&&x===30)continue;
  rect(x-2,72,5,8,stone[0]);rect(x-1,72,2,8,stone[4]);
  frame(x-2,74,5,5,stone);
 }
 for(const x of [8,48,88]){frame(x-5,67,11,18,r);gem(x,75,4,blue)}
 for(let i=0;i<3;i++)frame(25+i*6,16-i*4,46-i*12,5,r);
 gem(48,11,7);gem(48,11,4,blue);
}
id=2;arc(48,45,41,10,gold,stone);
shaft(12,45,41,gold);shaft(84,45,41,stone);
for(let i=0;i<6;i++)gem(Math.round(48-36*Math.cos(i*.27)),Math.round(45-36*Math.sin(i*.27)),3,blue);
id=3;
for(const x of [6,37])shaft(x,26,9,gold);
frame(5,12,34,16);frame(7,14,30,13,blue);
for(let x=11;x<36;x+=5)gem(x,19+(x%2)*3,2,blue);
frame(2,24,40,8);frame(4,24,36,5,blue);
for(const x of [4,39])gem(x,23,4);
gem(22,12,4);
for(id of [4,5,8]){
 const small=id===8,x=small?24:36,y=small?23:43,w=small?20:31;
 frame(x-w,y,w*2,small?19:22);
 frame(x-w+2,y+7,2*w-4,small?10:13,blue);
 for(let i=-w+6;i<w-4;i+=6)gem(x+i,y+11,2);
 gem(x,y+12,small?4:6);gem(x,y+12,2,enamel);
 for(let i=-w+5;i<w-3;i+=4){
  const h=y-6-Math.floor(Math.abs(i)*.55);
  for(let j=0;j<4;j++)rect(x+i+j,y-h,1,h,gold[[0,small?5:3,2,1][j]]);
  rect(x+i+1,y-h+3,2,2,gold[0]);
 }
 for(let i=-w+3;i<w-4;i+=3){
  rect(x+i,y,3,5,stone[3]);rect(x+i,y,2,4,stone[6]);
  if(i%7)rect(x+i+1,y,2,2,blue[0]);
 }
 for(const u of [x-w+2,x+w-2]){frame(u-2,y-10,5,15);gem(u,y-11,3)}
 if(small)continue;
 const down=id===5;
 for(const u of [32,39]){rect(u,34,2,8,gold[4]);rect(u,41,5,2,gold[2])}
 const pixels=[
 '                    ###    ',
 '                  ##hwh#   ',
 '                 #hwwwhh#  ',
 '                #hwtt#hh###',
 '                #wtttbb#gyy',
 '              ##wtbbbbb### ',
 '           ###hwtbbbbs#    ',
 '        ###hwwwwtbbbs#     ',
 '      ##hwwttttttbbs#      ',
 '    ##gwtttbbttttbs#       ',
 '  ##hwwtbbbssgggtbs#       ',
 ' #hwtbbbsss#gwyggb#        ',
 '#wtbbss##ssgy#ygbs#        ',
 '###ss##  #ssgggbs#         ',
 '  ###     #stbbs#          ',
 '           #####           '];
 const colors={'#':blue[0],h:enamel[5],w:enamel[4],t:enamel[3],b:enamel[2],s:enamel[1],g:gold[4],y:gold[6]};
 // Register both poses on the brass wing pin. Depress the ivory key at x55.
 for(let v=0;v<37;v++)for(let u=0;u<45;u++){
  const a=down?1.22:0,dx=(u-22)/1.55,dy=(v-19)/1.55;
  const i=14+Math.round(dx*Math.cos(a)+dy*Math.sin(a));
  const j=12+Math.round(dy*Math.cos(a)-dx*Math.sin(a));
  const color=colors[pixels[j]?.[i]];
  if(color)dot(13+u,12+v,color);
 }
 gem(35,31,3);
}
id=6;
for(let y=0;y<96;y++)for(let x=0;x<96;x++){
 const u=x-48,v=y-46,d=Math.round(Math.hypot(u,v)),a=Math.atan2(u,v);
 if(d<29||d>43)continue;
 const f=Math.cos(a*24),k=d-29;
 let value=[0,5,2,3,4,3,2,0,1,5,3,2,4,6,0][k];
 if(k>0&&k<7&&f<-.75)value=1;
 if(k===3&&f>.85)value=6;
 if(k>8&&k<13&&Math.cos(a*12)>.93)value=1;
 dot(x,y,gold[value]);
}
for(let i=0;i<12;i++)gem(48+Math.round(40*Math.cos(i*Math.PI/6)),46+Math.round(40*Math.sin(i*Math.PI/6)),3);
fs.writeFileSync('assets/suncrane/station.png',PNG.sync.write(sheet));
