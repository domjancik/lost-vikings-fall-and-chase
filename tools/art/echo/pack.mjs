import fs from 'node:fs';
import {PNG} from 'pngjs';
const root='assets/echo/';
function atlas(name,width,height,cells,source=name){
 const src=PNG.sync.read(fs.readFileSync(root+'source/'+source+'.png')),dst=new PNG({width,height});
 for(const [l,t,r,b,X,Y,w,h] of cells){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const colors=[];
   for(const u of [.28,.5,.72])for(const v of [.28,.5,.72]){
    const i=4*(Math.floor(t+(y+v)*(b-t)/h)*src.width+Math.floor(l+(x+u)*(r-l)/w));
    const [R,G,B]=src.data.subarray(i,i+3);
    if(R>110&&B>110&&G<Math.min(R,B)*.46)continue;
    colors.push([R,G,B,255]);
   }
   if(colors.length<5)continue;
   colors.sort((a,b)=>a[0]+2*a[1]+a[2]-b[0]-2*b[1]-b[2]);
   dst.data.set(colors[colors.length>>1],4*((Y+y)*width+X+x));
  }
 }
 fs.writeFileSync(root+name+'.png',PNG.sync.write(dst));
}
if(process.argv.includes('--guides')){
atlas('lock',176,120,[
 [78,59,405,383,0,0,48,48],[541,59,861,383,48,0,48,48],[996,59,1325,383,96,0,48,48],
 ...[50,507,967].map((x,i)=>[x,468,x+386,626,i*48,48,48,24]),
 [15,696,377,1062,0,72,48,48],[405,793,1022,965,48,72,80,24],[1072,725,1378,1031,128,72,48,48]]);
atlas('bower',174,96,[
 [207,83,1180,336,0,0,92,24],...[26,491,956].map((x,i)=>[x,430,x+420,587,i*56,24,56,18]),
 [23,738,289,1004,0,42,36,36],[332,786,491,953,36,42,26,26],[535,696,908,1048,62,42,48,54],[936,812,1388,933,110,42,64,16]]);
const poses=[[115,74,193,350],[412,82,511,348],[694,95,841,349],[996,154,1167,349],
 [35,514,272,739],[404,504,538,756],[672,513,885,751],[1023,502,1155,756],
 [34,925,264,1190],[339,870,557,1163],[713,875,811,1186],[1036,864,1125,1050]];
atlas('prince',176,132,poses.map(([l,t,r,b],i)=>{
 const w=Math.round((r-l)/7.25),h=Math.round((b-t)/7.25);
 return [l,t,r,b,i%4*44+22-(w>>1),Math.floor(i/4)*44+44-h,w,h];
}));
atlas('dash',128,32,[[139,235,453,571,2,3,28,29],[641,244,972,571,33,3,30,29],[1159,244,1487,578,65,1,30,30],[1628,181,2037,578,96,1,32,31]]);
}else{
 // One pitch across the entire second-generation source, including every limb.
 const region=(l,t,x,y,w,h)=>[l,t,l+3.98*w,t+3.98*h,x,y,w,h];
 atlas('lock',176,120,[region(16,16,0,0,144,72),region(16,303,0,72,176,48)],'final');
 atlas('bower',174,96,[region(740,16,0,0,174,96)],'final');
 atlas('dash',128,32,[region(780,542,0,0,128,32)],'final');
 const extra=[[830,859],[989,857],[1160,857],[1328,856],[826,1059],[988,1043],[1160,1039],[1324,979]];
 atlas('prince',176,220,[region(16,533,0,0,176,132),...extra.map(([x,y],i)=>{const h=i===7?26:i===5?38:44;return region(x-88,y-3.98*h,44*(i%4),132+44*(i>>2)+44-h,44,h)})],'final');
}
