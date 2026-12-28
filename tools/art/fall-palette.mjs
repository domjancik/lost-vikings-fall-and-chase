// Offline only. Each entry is one plane or a list of independent atlas regions.
// Keep the original in assets/palette-source before rerunning this pass.
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import {PNG} from 'pngjs';

const full=[
 'alehall135/coast-native','water92/scene-native','momentum68/scene','clockwork69/scene',
 'freight109/far-native','freight109/middle-native','warden89/scene-native',
 'orbit113/far-native','orbit113/middle-native','lode123/far-native','lode123/middle-native',
 'cycle52/scene','orchard/valley','orchard/aqueduct','overload/distance','observatory/sky','observatory/arcade',
 'suncrane/palace','suncrane/sky','suncrane/middle','suncrane/twilight',
 'nightshift/sky','nightshift/middle','nightshift/twilight','chair/dawn'
];
const regions={
 'sewer125/environment-native':[[4,8,48,48],[68,8,48,48],[192,192,64,64]],
 'nursery/grid':[[0,0,1100,550],[0,550,420,278],[0,828,420,278],[420,550,420,278],[420,828,420,278]],
 'echo/distance':[[0,0,836,470],[0,470,836,470],[0,940,836,470]],
 'echo/arcades':[[0,0,836,146],[0,149,836,159],[0,310,836,160]]
};
const matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
export function paletteC(src,w,h){return quantize(src,w,h,64);}
export function trainColors(samples,n){return quantize(samples,samples.length/4,1,n,null,true);}
export function applyColors(src,w,h,colors){return quantize(src,w,h,colors.length,colors);}
function quantize(src,w,h,n,fixed,training=false){
  const map=new Map(),ids=new Int32Array(w*h);
  for(let i=0;i<w*h;i++){
   const j=4*i;if(!src[j+3])continue;
   const key=(src[j]<<16)|(src[j+1]<<8)|src[j+2];
   if(!map.has(key))map.set(key,[src[j],src[j+1],src[j+2],0,map.size]);
   const p=map.get(key);p[3]++;ids[i]=p[4];
  }
  const pts=[...map.values()],wt=[.28,.53,.19];

  if(!fixed&&pts.length<=n)return training?pts.map(p=>p.slice(0,3)):Buffer.from(src);
  // Weighted variance split, then four rounds of frequency-weighted refinement.
  let pal=fixed,mean;
  if(!fixed){
   let boxes=[pts.slice()];
   while(boxes.length<n){
    let top=-1,k,axis;
    boxes.forEach((b,i)=>{
     if(b.length<2)return;
     for(let a=0;a<3;a++){
      let sum=0,sq=0,size=0;
      for(const p of b){sum+=p[3]*p[a];sq+=p[3]*p[a]*p[a];size+=p[3]}
      const v=(sq-sum*sum/size)*wt[a];
      if(v>top){top=v;k=i;axis=a}
     }
    });
    if(top<0)break;
    const b=boxes[k].sort((a,b)=>a[axis]-b[axis]);let half=b.reduce((v,p)=>v+p[3],0)/2,i=0;
    do{half-=b[i++][3]}while(half>0&&i<b.length-1);
    boxes[k]=b.slice(0,i);boxes.push(b.slice(i));
   }
   mean=b=>{const v=[0,0,0];let size=0;for(const p of b){size+=p[3];for(let i=0;i<3;i++)v[i]+=p[i]*p[3]}return v.map(x=>Math.round(x/size))};
   pal=boxes.map(mean);
  }
   const lut=[];
   for(let it=fixed?4:0;it<5;it++){
    if(training&&it===4)return pal;
    const next=pal.map(()=>[]);
    for(const p of pts){
     let best=Infinity,second=Infinity,a,b;
     for(let k=0;k<pal.length;k++){
      const q=pal[k],d=.28*(p[0]-q[0])**2+.53*(p[1]-q[1])**2+.19*(p[2]-q[2])**2;
      if(d<best){b=a;second=best;a=k;best=d}else if(d<second){second=d;b=k}
     }
     if(it<4)next[a].push(p);
     if(it===4){
      const A=pal[a],B=pal[b];let len=0,dot=0;
      for(let j=0;j<3;j++){let d=B[j]-A[j];len+=wt[j]*d*d;dot+=wt[j]*d*(p[j]-A[j])}
      lut[p[4]]=[A,B,len>0&&len<900?Math.max(0,dot/len):0];
     }
    }
    if(it<4)pal=next.map((b,i)=>b.length?mean(b):pal[i]);
   }

  // Both treatments use the two nearest palette entries only in low-contrast neighborhoods.
  const factor=.76,d=Buffer.from(src);
    for(let i=0;i<w*h;i++){
     let j=i*4;if(!src[j+3])continue;
     const [a,b,frac]=lut[ids[i]],x=i%w,y=i/w|0;
     let color=a;
     if((!fixed||src[j+1]<240)&&frac*factor>(matrix[(x%4)+(y%4)*4]+.5)/16){
      let edge=x===0||x===w-1;
      for(let z of [j-4,j+4,j-w*4,j+w*4])if(!src[z+3]||Math.abs(src[z+1]-src[j+1])>16||Math.abs(src[z]-src[j])>22||Math.abs(src[z+2]-src[j+2])>22){edge=true;break}
      if(!edge)color=b;
     }
     d[j]=color[0];d[j+1]=color[1];d[j+2]=color[2];d[j+3]=src[j+3];
    }

  return d;
}

export const planes=new Map([...full.map(name=>[name,null]),...Object.entries(regions)]);

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)for(const name of planes.keys()){
 const file=name+'.png';
 const image=PNG.sync.read(fs.readFileSync('assets/palette-source/'+file));
 for(const [x,y,width,height] of regions[name]??[[0,0,image.width,image.height]]){
  const patch=new PNG({width,height});
  PNG.bitblt(image,patch,x,y,width,height,0,0);
  patch.data=paletteC(patch.data,width,height);
  PNG.bitblt(patch,image,0,0,width,height,x,y);
 }
 const data=PNG.sync.write(image,{deflateLevel:9});
 if(process.argv.includes('--check')){
  if(!data.equals(fs.readFileSync('assets/'+file)))throw Error('Palette drift in '+file);
 }else fs.writeFileSync('assets/'+file,data);
 console.log(file,image.width,image.height);
}
