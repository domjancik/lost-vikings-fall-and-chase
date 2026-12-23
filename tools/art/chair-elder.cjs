// Register the 12 full poses on the generated block grid. The prop row comes from the original native equipment sheet.
const fs=require('node:fs'),{PNG}=require('pngjs');
const dir='assets/concepts/chair/';
const read=name=>PNG.sync.read(fs.readFileSync(dir+name+'.png'));
const idle=read('elder3'),walk=read('elder-walk'),out=read('crew-native-original');
const poses=[
 [38,63,24,22],[424,76,20,21],[733,63,26,22],[1160,37,16,24],
 [78,29,20,25],[547,29,18,25],[1009,29,16,25],[1435,29,18,25],
 [48,767,20,22],[358,843,27,15],[545,472,18,25],[1007,472,16,25]
];
// The six gait frames share the same eye anchor relative to the hip.
// Exclude the extra mirrored contact and duplicate push-off in the study.
const eyes={4:282,5:726,6:1168,7:1613,10:726,11:1168};
const cells=[];
for(const [i,[left,top,w,h]] of poses.entries()){
 const src=i in eyes?walk:idle;
 const x=i%4*32,y=(i>>2)*32,u=x+Math.floor((32-w)/2),v=y+30-h;
 for(let j=y;j<y+32;j++)out.data.fill(0,(j*128+x)*4,(j*128+x+32)*4);
 for(let j=0;j<h;j++)for(let k=0;k<w;k++){
  const a=src===walk?Math.round(eyes[i]+(k-w/2-3)*14.55):Math.floor(left+(k+.5)*12.25);
  const b=src===walk?Math.round(top+84+(j-5)*(j<5?15.35:14.4)):Math.floor(top+(j+.5)*12.2);
  const loc=(b*src.width+a)*4,dst=((v+j)*128+u+k)*4;
  const [r,g,blue]=src.data.subarray(loc,loc+3);
  if(r>90&&blue>90&&g<52&&blue>r*.62)continue;
  src.data.copy(out.data,dst,loc,loc+4);
 }
 cells.push([u,v,w,h]);
}
console.log(JSON.stringify(cells));
fs.writeFileSync('assets/chair/crew.png',PNG.sync.write(out));
