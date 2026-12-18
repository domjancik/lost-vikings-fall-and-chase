// Native 80 × 80 cells, two world units per pixel. A standing figure occupies
// about 36 rows. Origin (40,48), sole 70, raised platform centre 30.
// Retain the generated dome, beard, shield face, boots and their motion.
// The arm contours are painted in local pixels, alongside the registered
// torso. Each arm ends behind the shield; neither disc nor feet are resampled.
module.exports=function olaf157(atlas){
 const colors={
  k:'21171a',x:'44251c',b:'72371e',o:'aa542a',s:'d9763c',t:'f39a52',p:'ffbd75',h:'ffdc98',
  g:'354021',m:'555b2b',v:'77763a',y:'b18237',a:'edac42',l:'ffdb74',i:'14131b',w:'fff0cf',c:'4e505a'
 };
 const palette=Object.fromEntries(Object.entries(colors).map(([key,hex])=>[key,parseInt(hex+'ff',16)]));
 const idx=(cell,x,y)=>4*((Math.floor(cell/8)*80+y)*atlas.width+cell%8*80+x);
 const get=(n,x,y)=>atlas.data.readUInt32BE(idx(n,x,y));
 const put=(n,x,y,v)=>atlas.data.writeUInt32BE(v,idx(n,x,y));
 function paint(n,x,y,rows,mask=()=>true){
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
   if(key!==' '&&mask(x+i,y+j))put(n,x+i,y+j,palette[key]);
  }));
 }
 function brow(n,y,x=39){
  // Broad brow under the helmet, just one visible eye, a projecting nose
  // and two warm cheek pixels. These stay above the moving beard.
  paint(n,x,y,['ckikkkk','xbiwsob',' ottpso','  aoys '],(x,y)=>!!get(n,x,y));
 }
 function front(n,dy,elbow){
  // Forearm arcs up to the rim. Rolled leather cuff sits behind the grip.
  const y=47+dy;
  const a=32+elbow;
  paint(n,31,y-1,[' gmgggx','gmggkxx','ggkkkxb','gkkbbbo','gkxooos','gkbttts','gkbotss','ggxosss','gggboss','ggggxbb','gggggkx'],(x,y)=>x<40&&!!get(n,x,y));
  paint(n,a,y,[
   '  kxxk',' xoptok',' kotppsk','xsthhptk','xstpppsx','xottsooox',' kssobxkok',' xsoox xxb','  kxx  kx'
  ]);
  // The elbow moves relative to the grip. Keep the inner arm in shadow,
  // one lit knuckle under the rim, and an arched highlight up to the cuff.
  paint(n,34,y+3,[
   '  ptsbx    xx',
   '  ttsbx  xkoy',
   '  sosbxxxpoya',
   '  bostpphtbyo',
   '  xstppttsoxb',
   '   bottsoobkk',
   '    xbbooxk  ',
   '      kkk    '
  ],(x,y)=>x<47&&y<60);
  brow(n,42+dy);
 }
 for(const [n,dy] of [0,1,0,0,1,1,0,0,0,0,0,0].entries()){
  front(n,dy,[0,0,-1,-1,-1,0,0,0,0,0,0,0][n]);
 }
 // Alternate upper-arm flexion as weight transfers. The grip stays at the
 // same support plane through breathing, compression, recoil and flight.
 function overhead(n,dy,flex){
  const near=31+flex,far=46-flex;
  paint(n,near,32,[
   '  xobx',' xtpsx',' kssok',' xtsbk','xppox','kptox','ktsbx','ksobk','xsoxk','xpsok','xttob',' xsoog','  xbgm','   xg'
  ]);
  paint(n,far,32,[
   'xbox','xstox','kotsx','xbotok',' xotpx',' xbspx','  xotx','  xosx','  xssx',' xosok',' xobx',' gbx',' xg'
  ]);
  // The original raised figures have duplicate bare forearms under their
  // beards. Dress the chest in the same moss green and bronze as the cloak.
  const chest=48+dy;
  for(let y=chest-2;y<=58+Math.min(0,dy);y++)for(let x=32;x<=54;x++){
   const color=get(n,x,y),r=color>>>24,g=color>>>16&255,b=color>>>8&255;
   if(!color||r<93||g<47||r<g*1.04||b>r*.87)continue;
   if(x>=39&&x<=47&&y<chest+Math.max(0,5-Math.abs(43-x)))continue;
   put(n,x,y,palette[r>230&&g>165?'v':r>189?'m':r>140?'g':'x']);
  }
  paint(n,35,55+Math.min(1,dy),['  xxxxbbbxxxkkk',' kobbboyaybbbbo',' kxxxbykayxxxxk','   kkkxyykikkk'],(x,y)=>!!get(n,x,y));
  brow(n,42+dy,n===63?37:39);
 }
 for(let p=0;p<8;p++)overhead(26+p,[0,1,0,0,0,1,0,0][p],[0,0,-1,0,0,0,-1,0][p]);
 for(let i=0;i<4;i++){
  overhead(34+i,0,0);
  overhead(60+i,[1,2,0,1][i],i===1?-1:0);
  overhead(56+i,0,-1);
 }
 for(const [n,offset] of [[12,0],[13,2],[18,0],[19,0],[20,1],[21,1],[22,2],[23,2],[24,1],[25,1],[38,0],[39,1]])front(n,offset,0);
 for(let n=41;n<=44;n++){
  // Only the area beneath the moving shield is visible during the lift.
  for(let y=n===41?50:48;y<=57;y++)for(let x=33;x<56;x++){
   const color=get(n,x,y),r=color>>>24,g=color>>>16&255;
   if(!color||r<98||g<48||r<g*1.04)continue;
   if(x>=39&&x<=47&&y<52-Math.abs(43-x))continue;
   put(n,x,y,palette[r>230&&g>165?'v':r>189?'m':r>140?'g':'x']);
  }
 }
 // Lift the elbow around the outside of the shield. Leave its front face
 // intact through the occlusion and draw the return from those same keys.
 paint(40,33,48,['  kxxx',' xstpsx',' otphpt','xsttpsso','xotstpppx',' kosstttso','  xoossobx','   kxbbxk']);
 paint(41,31,43,['    xxk','   xtox','  xppsk','  otpsb',' xsttob','xptssbx','xtpsox',' ostbx','  xxg']);
 paint(42,28,39,['  ttx',' xtpsx',' xtpsx',' xosstx','  xstpsx','   xstpox','    xotob','     xggx']);
 paint(43,29,37,['  xso',' xtptx',' xtpsx',' xtsok','  otsox','  xstpsx','   xotob','    xggx']);
 for(let n=41;n<=44;n++)paint(n,34,55,['  xxxxbbbxxxkkk',' kobbboyaybbbbo',' kxxxbykayxxxxk','   kkkxyykikkk'],(x,y)=>!!get(n,x,y));
 brow(44,44,40);
 for(let n=38;n<=44;n++)for(let y=0;y<80;y++)for(let x=0;x<80;x++)put(n+7,x,y,get(n,x,y));
};
