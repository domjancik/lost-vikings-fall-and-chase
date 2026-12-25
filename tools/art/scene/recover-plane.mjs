// Offline, single reduction from the retained RGB(A) plate. Coordinates mark
// pixel edges, so both halves of a cell straddling a boundary contribute.
const luminance=(a,i)=>a[i]*.25+a[i+1]*.55+a[i+2]*.2;
export function recoverPlane({width:sw,height:sh,data:src},width,height,{rounded=false}={}){
 const data=Buffer.alloc(width*height*4);
 const sx=sw/width,sy=sh/height;
 // A rounded crop can miss its ideal height by less than one output row.
 if(Math.min(sx,sy)<1||Math.abs(sx-sy)>(rounded?sx/height:1e-6))throw Error('Expected a uniform reduction');
 if(sx===1&&sy===1)return {width,height,data:Buffer.from(src)};
 const hard=new Uint8Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const l=x*sx,r=(x+1)*sx,t=y*sy,b=(y+1)*sy;
  let red=0,green=0,blue=0,area=0;
  for(let j=Math.floor(t);j<Math.min(sh,Math.ceil(b));j++)for(let i=Math.floor(l);i<Math.min(sw,Math.ceil(r));i++){
   const k=4*(j*sw+i);
   if(src[k+3]<128)continue;
   const weight=(Math.min(i+1,r)-Math.max(l,i))*(Math.min(j+1,b)-Math.max(t,j));
   area+=weight;
   red+=weight*src[k];green+=weight*src[k+1];blue+=weight*src[k+2];
  }
  if(area<sx*sy/2)continue;
  const k=4*(y*width+x);
  data[k]=Math.round(red/area);data[k+1]=Math.round(green/area);
  data[k+2]=Math.round(blue/area);data[k+3]=255;
  // A footprint across two distinct colours can invent a third one.
  // In that case choose the actual sample nearest the weighted result.
  let nearest=Infinity,pick;
  for(let j=Math.floor(t);j<Math.min(sh,Math.ceil(b));j++)for(let i=Math.floor(l);i<Math.min(sw,Math.ceil(r));i++){
   const a=4*(j*sw+i);
   if(src[a+3]<128)continue;
   const diff=Math.max(Math.abs(src[a]-data[k]),Math.abs(src[a+1]-data[k+1]),Math.abs(src[a+2]-data[k+2]));
   if(diff<nearest){nearest=diff;pick=a;}
  }
  if(nearest>24){
   hard[k/4]=1;
   data[k]=src[pick];data[k+1]=src[pick+1];data[k+2]=src[pick+2];
  }
 }
 // Resolve intermediate edge colours against observed local colours. Use
 // one luminance decision for RGB, keeping the result inside the source gamut.
 const native=Buffer.from(data);
 const contrast=new Float32Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=4*(y*width+x);
  if(!native[k+3]||hard[k/4])continue;
  const center=luminance(native,k);
  let sum=0,n=0;
  for(let j=Math.max(0,y-1);j<=Math.min(height-1,y+1);j++)for(let i=Math.max(0,x-1);i<=Math.min(width-1,x+1);i++){
   const a=4*(j*width+i);
   if(!native[a+3])continue;
   sum+=luminance(native,a);n++;
  }
  const detail=center-sum/n;
  contrast[k/4]=Math.abs(detail);
  const sign=Math.sign(detail);
  let best=0,target=0;
  for(let j=Math.floor(y*sy);j<Math.min(sh,Math.ceil((y+1)*sy));j++)for(let i=Math.floor(x*sx);i<Math.min(sw,Math.ceil((x+1)*sx));i++){
   const a=4*(j*sw+i);
   if(src[a+3]<128)continue;
   const diff=sign*(luminance(src,a)-center);
   if(diff>best){best=diff;target=a}
  }
  if(best>0){
   const mix=Math.min(1,Math.max(0,Math.abs(detail)-1)/best);
   for(let i=k;i<k+3;i++)data[i]=Math.round(native[i]+mix*(src[target+i-k]-native[i]));
  }
 }
 // Snap ambiguous edge pixels toward their own side of a local edge.
 const rgb=Buffer.from(data);
 const lum=k=>luminance(rgb,k);
 const cells=[];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=4*(y*width+x);
  if(!rgb[k+3])continue;
  const c=lum(k);
  cells.length=0;
  let low=c,high=c;
  for(let j=Math.max(0,y-1);j<=Math.min(height-1,y+1);j++)for(let i=Math.max(0,x-1);i<=Math.min(width-1,x+1);i++){
   const p=4*(j*width+i);
   if(!rgb[p+3])continue;
   const l=lum(p);
   low=Math.min(low,l);high=Math.max(high,l);cells.push(p);
  }
  const span=high-low;
  if(span<5)continue;
  const mid=(low+high)/2;
  // Keep thin ridges and mullions. A boundary pixel can move only
  // outwards, to a stronger sample of the same material on its own side.
  const side=c>=mid?1:-1;
  let winner=k,score=0;
  for(const p of cells){
   const change=side*(lum(p)-c);
   if(change<=0||change>span*.42)continue;
   const chroma=Math.max(...[0,1,2].map(i=>Math.abs((rgb[p+i]-rgb[k+i])*side-change)));
   if(chroma>8+change*.55)continue;
   const value=change-.5*chroma;
   if(value>score){score=value;winner=p}
  }
  // A continuous gradient has a wide range but very little curvature.
  // Keep such ramps intact, particularly the translucent bands of aurora.
  const confidence=Math.min(1,Math.max(0,(contrast[k/4]/span-.025)*12));
  if(winner!==k)for(let i=0;i<3;i++){
   data[k+i]=Math.round(rgb[k+i]+confidence*(rgb[winner+i]-rgb[k+i]));
  }
 }
 return {width,height,data};
}
