// Olaf, 80 × 80 native pixels, origin (40,48), two world units/pixel.
// 37 rows / 74 world units standing, sole exclusive 70, shield centre 30.
// The supplied 159 atlas retains the generated helmet and hardware. Author
// the body, gait and changing grips at 1:1 with upper-left light, warm skin,
// moss wool, russet leather, brass fittings and deep cool contact shadows.
import fs from 'node:fs';
import {PNG} from 'pngjs';

const source=PNG.sync.read(fs.readFileSync('assets/vikings159/olaf-native.png'));
const atlas=new PNG({width:640,height:640});
const index=(n,x,y)=>4*((Math.floor(n/8)*80+y)*640+n%8*80+x);
const color={
 k:'100f16',d:'24171a',x:'41231c',b:'69351e',o:'9a4923',s:'cc6735',
 t:'eb8744',p:'ffb66b',h:'ffdc9a',w:'fff4ce',
 A:'1e1c19',B:'30301e',C:'464924',D:'626531',E:'838338',F:'a9a04a',
 m:'71421c',a:'b16a21',g:'e8a12e',l:'ffda68',i:'393641',j:'767889',
 0:'130f15',1:'2f1a17',2:'4e2a1b',3:'754024',4:'995428',5:'bb7233',6:'ecaa5b'
};
const palette=Object.fromEntries(Object.entries(color).map(([k,v])=>[k,parseInt(v+'ff',16)]));
function render(n){
 const put=(x,y,c)=>atlas.data.writeUInt32BE(c,index(n,x,y));
 function paint(x,y,rows,shade=false){
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
   if(key===' ')return;
   if(shade && key>1)key=[0,1,1,2,3,3,4][key];
   put(x+i,y+j,palette[key]);
  }));
 }
 function retain(cell,y,lo,hi,dx=0,dy=0){
  for(let x=lo;x<=hi;x++){
   const c=source.data.readUInt32BE(index(cell,x,y));
   if(c)put(x+dx,y+dy,c);
  }
 }
 if(n>=14&&n<=17||n>=52&&n<=55){
  for(let y=0;y<80;y++)retain(n,y,0,79);
  return;
 }
 const raise=n>=38&&n<=44?n-38:0;
 const raised=n>=26&&n<38||n>=56||raise===6;
 const gait=n<8?n:n>=26&&n<34?n-26:-1;
 const idle=n>=8&&n<=11?n-8:n>=34&&n<=37?n-34:-1;
 const dy=gait>=0?[0,1,0,-1][gait%4]:idle>=0?[0,0,-1,0][idle]:
  ({18:-1,19:-1,20:0,21:1,22:1,23:2,24:0,25:1,40:1,41:1,42:1,56:-1,57:0,58:1,59:0,60:1,61:2,63:1}[n]??0);
 const roll=gait>=0?[0,1,1,0,0,-1,-1,0][gait]:n===25||n===63?-2:0;
 // Near ankle and sole. The opposite limb trails by four keys. Foot
 // contact travels 3–4 px/key during support and swings through in the air.
 const stride=[[46,70],[43,70],[40,70],[37,70],[34,70],[35,68],[42,66],[45,67]];
 const airborne={
  18:[[36,67],[44,65]],19:[[34,66],[42,64]],20:[[36,68],[45,68]],21:[[35,69],[44,70]],
  56:[[35,67],[43,65]],57:[[34,67],[42,66]],58:[[35,68],[43,66]],59:[[37,69],[45,68]]
 };
 function leg(near){
  const [ankle,sole]=gait>=0?stride[(gait+(near?0:4))%8]:
   (airborne[n]??[[36,70],[44,70]])[near?0:1];
  const hip=(near?38:42)+roll;
  const knee=Math.round(hip*.35+ankle*.65)+(sole<69?2:1);
  const top=56+dy;
  const calf=sole-4;
  // Continuous trouser folds wrap the knee and disappear under the boot.
  let prev=hip;
  for(let y=top;y<=calf;y++){
   const phase=(y-top)/(calf-top);
   const cx=Math.round(phase<.6?hip+(knee-hip)*phase/.6:knee+(ankle-knee)*(phase-.6)/.4);
   for(let x=Math.min(cx,prev);x<=Math.max(cx,prev);x++)paint(x-3,y,['0122210'],!near);
   prev=cx;
   paint(cx-3,y,[phase<.3?'0122210':phase<.5?'0234320':phase<.65?'0345430':phase<.8?'0356430':'0234320'],!near);
  }
  paint(ankle-3,sole-6,sole===68&&ankle===35?[
   ' 02345420',' 0133320',' 0234320','02433210','034465420',' 0000000'
  ]:sole<69?[
   ' 024540',' 013220',' 023420','02433420','0344654310',' 00000000'
  ]:[
   '0245430','0132210','0234210','024334320','0354554210','000000000 '
  ],!near);
 }
 leg(false);
 leg(true);

 // Cloak turns around the shoulder. The trailing edge follows the body
 // one beat later, revealing the shaded lower edge of the tunic.
 const trail=gait>=0?[0,-1,-1,0,0,1,1,0][gait]:0;
 paint(28+trail,43+dy,[
  '       kkkkkkkkk','     kkCDEEDCCBkk','    kCEEDDCBAAABk','   kDFEDDCBAAAAk',
  '  kDEDCBCAAAAAAk',' kCEECBDCAAAAAAk',' kDDCBCDBAAAAAAk','kCECABCCBAAAAAAk',
  'kDDBABCBBAAAAAAk','kDCAACCBBAAAAAAk','kCCABCBBAAAAAAAk','kBCABCBBAAAAAAAk',
  'kBCABCBBAAAAAAAk','kABABCCBAAAAAAAk',' kABABCBBAAAAAk',' kABBBBCBAAAAk',
  '  kABABBBBAAk','   kkAAAAAkk','     kkkkk'
 ]);
 const core=33+roll;
 paint(core,43+dy,[
  '    kkkkkkkkkk','  kkCCCBBBBBAAk',' kDEEDCBBAAAABAk','kDEDCBBAAAAAABBAk',
  'kEDCCCBBAAAAACCBk','kEDCDDCCBAAABDDCBk','kDCCDEEECBABCEDCBk',
  'kCCDEEFEDCBCEFEDCBk','kBCDEEEEDDBDEEDDCBk','kBCDEEDDDDCDEDDCCBk',
  'kBCDDDDCCCBDDDCCBAk','kABCCCBBBAACCCBBAAk',
  ' kAdxxxdddddxxxxdk',' kdxboooaglgboobxk',' kAdxbbbaBxgbbxxdk',
  '  kAABBBmggmBBBAk','   kAABBBBBBAAAk','    kkkkkkkkkkk'
 ]);
 // Far arm passes behind the helmet. Brace against the underside of
 // the rim with bent elbows and rolled cuffs.
 if(raised||raise>=4){
  paint(45,32,[
   ' kxxbk',' xotsx',' kbsobk','  xotobk','  kbbaxk','   xosok','   bstok',
   '   xptok','  kbtsbk','  xosobk',' kbsobk',' xsooxk',' xbxbk',' kBBk',...Array(Math.max(0,dy)).fill(' kBBk')
  ]);
 }
 if(raised){
  paint(29,42+dy,['   kxxk','  xbttob','  xstsox','   xbobk','   kCCk']);
  paint(28,32,[
   '    xbobox','   xstpsox','   xptsox','  kbgambk','  xbbmxk','  bptobk',
   ' xhptobk',' xptsoxk',' xtsobxk',' xstosbk','  otptobk','  xtppsox','  kbttsox',
   '   xboobk','    kxxk',...Array(Math.max(0,dy)).fill('   kBCBk')
  ]);
 }
 // Keep the original steel dome and horn silhouette at integer positions.
 const hx=roll+(n===13?1:n===12?-1:0);
 const hy=dy+(n===12?-1:n===13?1:0);
 for(let y=33;y<=42;y++)retain(8,y,31,49,hx,hy);
 paint(36+hx,43+hy,[
  ' kixbkwtok',' kixotpppsk',' kxagsootobk',' kmgllggamx',' kaglglaggak',
  '  maglgalgmk','  xagggalgx','   xmmgagm','     magmx','      amx','       x'
 ]);
 if(n===12)paint(39+hx,42+hy,['ixkwto','xotpppsk','agsootob']);
 if(n===13)paint(39+hx,43+hy,['iiiikkk','xxbkwto',' agstpsb']);
 if(n===25||n===63)paint(41+hx,43+hy,['kkt']);
 if(raised){
  for(let y=26;y<=31;y++)retain(26,y,28,52);
  return;
 }
 if(raise<=2){
  const elbow=gait>=0?[0,0,-1,-1,0,1,1,0][gait]:0;
  paint(32+elbow,47+dy,[
   '  kxxxk',' xstptok',' ophpptx','xphhptsox','xtppttsox','xsttsobxk',' bsoobxk',' xbbxxk'
  ]);
  paint(34,50+dy,[
   ' pptsok     xx',' ttsobx   kxot',' sosobxxxkptpx',' bosttpphabox',
   ' xstppptgmbx','  botttsbbx','   xboooxk','     kkk'
  ]);
 }else{
  const arms=[
   ['     kxox','    xstpk','   xptpk','  xpttx','  bgsok',' xbobx','xtptok','xppsbk',' ostobk',' xboox','  kkk'],
   ['   xosk','  xtppx',' xpttok',' xgsobk',' xbobx',' xpttx',' xtpptx','  bttsox','   xboobk','    kxxx'],
   ['   xosk','  xtppx',' xpttok',' xgaobk',' xbobx',' xtpok',' xpttx',' xtpptx','  bttsox','   xboobk','    kxxx']
  ];
  paint(raise===3?31:28,[42,37,35][raise-3],arms[raise-3]);
  if(raise>=4)paint(32,44+dy,['osobx','xtsox',' xbmx']);
 }
 if(raise<2){
  const left=[52,50,49,48,47,47,47,47,46,46,46,46,46,46,46,47,47,47,47,48,49,50,52];
  left.forEach((x,i)=>retain(8,i+41,x,63,0,raise===1?-2:0));
 }else{
  const [top,left,right]=[
   [36,[47,44,43,42,41,40,40,39,39,39,39,39,40,40,41,41,42,43,45], [53,54,55,56,56,57,57,58,58,58,58,58,57,57,56,55,54,53,51]],
   [33,[44,41,39,38,37,37,36,36,36,36,37,37,37,37,38,40,43],[48,51,53,54,54,55,56,56,56,56,56,55,55,54,53,52,50]],
   [30,[39,36,34,32,32,31,31,31,31,32,33,34,35,36,38,40],[44,47,49,50,51,51,52,52,52,51,51,50,49,48,46,44]],
   [29,[40,37,36,35,33,32,32,32,32,34,35,35,36,37,39,42],[46,48,50,51,52,52,53,53,53,53,52,52,51,50,48,45]]
  ][raise-2];
  left.forEach((x,i)=>retain(n,top+i,x,right[i]));
 }
}
for(let n=0;n<64;n++){
 if(n>=45&&n<=51){
  PNG.bitblt(atlas,atlas,(n-7)%8*80,Math.floor((n-7)/8)*80,80,80,n%8*80,Math.floor(n/8)*80);
 }else render(n);
}
fs.mkdirSync('assets/vikings163',{recursive:true});
fs.writeFileSync('assets/vikings163/olaf-native.png',PNG.sync.write(atlas));

