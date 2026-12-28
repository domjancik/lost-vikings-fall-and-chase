// Quantize enlarged ImageGen grid using one pitch per sheet. Preserve pose spacing.
import fs from 'node:fs';
import {PNG} from 'pngjs';
const dir='assets/regulars/',read=name=>PNG.sync.read(fs.readFileSync(dir+name+'.png'));
const hall=read('hall2');
const atlas=new PNG({width:224,height:560});
function row(sheet,from,to,x,y,pitch,mirror=false){
 if(Math.floor(y/(sheet.height/4))!==from)throw Error('Incorrect source row');
 for(let i=0;i<4;i++){
  // Throw row 0 column 3 dips the cup below the floor. Use the complete
  // intermediate return pose on the upswing, registered at the same soles.
  const col=to===6&&i===3?1:i;
  const left=x+col*sheet.width/4;
  for(let v=-34;v<1;v++)for(let u=-26;u<26;u++){
   const a=Math.round(left+pitch*u),b=Math.round(y+pitch*v);
   if(a<sheet.width*col/4||a>=sheet.width*(col+1)/4||b<0||b>=sheet.height)continue;
   const k=4*(b*sheet.width+a);
   const [r,g,blue]=sheet.data.subarray(k,k+3);
   // Drop the teal backing and its dark edge blend. Protect Runa's woven hood.
   if(r<30&&g>50&&blue>50&&Math.abs(blue-g)<23&&g>r+47)continue;
   const j=4*((to*56+49+v)*atlas.width+i*56+(mirror?27-u:28+u));
   atlas.data.set([r,g,blue,255],j);
  }
 }
}
[286,600,913,1228].forEach((y,i)=>row(hall,i,i,[149,146,145,143][i],y,7.84));
const yard=read('yard'),toss=read('toss');
row(yard,0,4,145,286,7.84,true);
row(yard,3,5,149,1219,7.84);
[285,599,912,1226].forEach((y,i)=>row(toss,i,i+6,144,y,7.84,true));
// Neutral albedo before SpriteFusion. Reject the cyan studio light on the
// hall sheet only. Keep Torsten's grey sleeves and the thrower's warm coat.
function neutralize(sheet){
 const stride=sheet.width*4;
 for(let y=0;y<sheet.height;y++)for(let x=0;x<sheet.width;x++){
  const row=Math.floor(y/56),j=y*stride+x*4;
  const [r,g,b,a]=sheet.data.subarray(j,j+4);
  if(!a||b<r+24||b<g+6)continue;
  // Neutral steel at the lit shoulder and three backing flecks on the toss.
  if(row===4){
   if(b>r+45&&b>130)sheet.data.set(g>160?[145,144,144]:[91,93,100],j);
   continue;
  }
  if(row>=6){
   if(r<10&&g>120)sheet.data.set([30,19,20],j);
   continue;
  }
  // Runa's woven teal uses a green-dominant ramp. Limit this correction
  // to the bright blue kick light, leaving the hood shadows intact.
  if(row===2&&b<112)continue;
  const linen=((row===0||row===5)&&y%56<27)||row===1&&y%56<30;
  const ramp=row===2?[[10,32,38],[19,65,66],[25,98,96]]:
   linen?[[48,32,33],[101,74,65],[179,143,113]]:
   [[32,18,24],[58,30,30],[97,48,31]];
  const level=g>174?2:g>96?1:0;
  sheet.data.set(ramp[level],j);
 }
}
neutralize(atlas);
fs.writeFileSync(dir+'patrons.png',PNG.sync.write(atlas));
