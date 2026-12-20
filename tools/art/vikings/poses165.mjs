import fs from 'node:fs';
import {PNG} from 'pngjs';
export const dir='assets/vikings165';
const seq=(n,k)=>Array.from({length:k},(_,i)=>n+i);
export const plans={
 baleog:[6,72,56,[...seq(0,14),...seq(18,8),8,8,...seq(26,12)]],
 erik:[6,64,52,[...seq(0,14),...seq(18,8),...seq(26,6),...seq(64,8)]],
 olaf:[7,52,52,[...seq(0,14),...seq(18,27),...seq(56,8)]]
};
export function read(p){return PNG.sync.read(fs.readFileSync(p))}
export function write(p,a){fs.writeFileSync(p,PNG.sync.write(a))}
export function guide(name){
 const [cols,w,h,keys]=plans[name],a=read('assets/vikings163/'+name+'-native.png'),swim=read('assets/water115/erik-swim-native.png');
 const im=new PNG({width:cols*w,height:h*keys.length/cols});
 keys.forEach((n,i)=>{
 const input=n>=64?swim:a,idx=n%64;
 const left=name==='baleog'?8:40-w/2,top=48-h/2;
 PNG.bitblt(input,im,idx%(input.width/80)*80+left,Math.floor(idx/(input.width/80))*80+top,w,h,i%cols*w,Math.floor(i/cols)*h);
 });
 write(dir+'/'+name+'-guide.png',im);
}
if(process.argv[2]==='guide')Object.keys(plans).forEach(guide);

if(process.argv[2]==='grid')for(const [name,[cols,w,h,keys]] of Object.entries(plans)){
 const a=read(dir+'/'+name+'-guide.png'),b=new PNG({width:a.width*3,height:a.height*3});
 for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
  const i=4*(x+y*a.width),n=keys[Math.floor(x/w)+Math.floor(y/h)*cols],u=x%w-(name==='baleog'?32:w/2),v=y%h+48-h/2;
  let c=a.data.readUInt32BE(i);
  if((c&255)<80)c=0x36b2aaff;
  else if(n<8&&v>=60){
   const near=[6,3,0,-3,-6,-5,2,5][n];
   if(Math.abs(u-near)<5&&a.data[i]>40)c=(((Math.min(a.data[i]+34,255)<<24)|(Math.min(a.data[i+1]+22,255)<<16)|(a.data[i+2]<<8)|255)>>>0);
  }
  for(let j=0;j<3;j++)for(let k=0;k<3;k++)b.data.writeUInt32BE((c|255)>>>0,4*((y*3+j)*b.width+x*3+k));
 }
 write(dir+'/'+name+'2-guide.png',b);
}
if(process.argv[2]==='ladder')for(const name of ['erik','baleog','olaf','raised']){
 const a=read('assets/vikings'+(name==='baleog'?161:159)+'/'+(name==='raised'?'olaf':name)+'-climb.png');
 const b=new PNG({width:8*44*3,height:4*52*3});
 for(let n=0;n<32;n++)for(let y=0;y<52;y++)for(let x=0;x<44;x++){
 const c=a.data.readUInt32BE(4*((Math.floor(n/8)*80+22+y+(name==='raised'?320:0))*640+n%8*80+18+x));
 for(let j=0;j<3;j++)for(let k=0;k<3;k++)b.data.writeUInt32BE(c||0x36b2aaff,4*(((Math.floor(n/8)*52+y)*3+j)*b.width+(n%8*44+x)*3+k));
 }
 write(dir+'/'+name+'-ladder-guide.png',b);
}
if(process.argv[2]==='refine'){
 for(const name of ['erik','baleog']){
 const [cols,w,h,keys]=plans[name],a=read('output/'+name+'165-guide.png'),b=read(dir+'/'+name+'2-guide.png');
 for(let n=0;n<12;n++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const c=a.data.readUInt32BE(4*((Math.floor(n/8)*80+48-h/2+y)*640+n%8*80+8+x));
 for(let j=0;j<3;j++)for(let k=0;k<3;k++)b.data.writeUInt32BE(c||0x36b2aaff,4*(((Math.floor(n/cols)*h+y)*3+j)*b.width+(n%cols*w+x)*3+k));
 }
 write(dir+'/'+name+'3-guide.png',b);
 }
 for(const [pair,names] of [['armor',['erik','baleog']],['shield',['olaf','raised']]]){
 const im=new PNG({width:1056,height:1248});
 for(const [i,name] of names.entries()){
 const a=read(dir+'/'+name+'-ladder-guide.png');
 if(name==='raised')for(let n=0;n<31;n++)for(let y=7;y<22;y++)for(let x=10;x<=33;x++){
 const left=x===12||x===13,right=x===30||x===31;
 const c=left||right?x%2?0xca8e4eff:0x522e18ff:y<12&&x>=19&&x<=24?0x36b2aaff:null;
 if(c)for(let j=0;j<3;j++)for(let k=0;k<3;k++)a.data.writeUInt32BE(c,4*(((Math.floor(n/8)*52+y)*3+j)*a.width+(n%8*44+x)*3+k));
 }
 PNG.bitblt(a,im,0,0,a.width,a.height,0,i*624);
 }
 write(dir+'/'+pair+'-guide.png',im);
 }
}
if(process.argv[2]==='look')for(const hero of ['olaf','baleog','erik']){
 const [cols,w,h]=plans[hero],b=read(dir+'/'+hero+(hero==='olaf'?2:3)+'-guide.png');
 const src=Buffer.from(b.data);
 for(const i of [12,13]){
  const x0=(i%cols*w+(hero==='olaf'?26:32)+2)*3,y0=(Math.floor(i/cols)*h+h/2-6)*3;
  const angle=i===12?.46:-.40;
  for(let y=-13;y<7;y++)for(let x=-12;x<10;x++){
   if(x>3&&y>=0&&hero==='olaf')continue;
   const u=Math.round(x*Math.cos(angle)-y*Math.sin(angle)),v=Math.round(y*Math.cos(angle)+x*Math.sin(angle));
   if(v>=6&&y>=4)continue;
   const c=src.readUInt32BE(4*((y0+3*v)*b.width+x0+3*u));
   for(let j=0;j<3;j++)for(let k=0;k<3;k++)b.data.writeUInt32BE(c,4*((y0+3*y+j)*b.width+x0+3*x+k));
  }
 }
 write(dir+'/'+hero+'4-guide.png',b);
}
