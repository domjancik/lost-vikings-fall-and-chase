import {PNG} from 'pngjs';
import {read,write} from './poses165.mjs';
import {ladderContacts} from '../../../src/heroes/ladder-contacts.js';
// 80 square runtime cells, origin 40,48, boots at contact sole, 36px adult.
// One native pixel is two world units. This blockout is ImageGen input only.
const a=read('assets/vikings168/olaf-climb.png'),g=new PNG({width:8*40*5,height:4*56*5});
g.data.fill(Buffer.from([0,204,192,255]));
for(let n=0;n<31;n++){
 const p=(x,y,k=n)=>a.data.readUInt32BE(4*((320+80*Math.floor(k/8)+y)*640+80*(k%8)+x));
 function put(x,y,c){
  if(!(c&255))return;
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)g.data.writeUInt32BE(c,4*((Math.floor(n/8)*56+y-19)*5*g.width+(n%8*40+x-20)*5+i+j*g.width));
 }
 const y=n>=26?51-(n-26):ladderContacts(2*(n-17),0,2,true).handY;
 for(let v=34;v<72;v++)for(let x=26;x<54;x++)if(v>=55||v>=49&&x>=31&&x<=48||x>=34&&x<=45)put(x,v,p(x,v));
 for(let v=23;v<=30;v++)for(let x=28;x<52;x++)put(x,v+2,p(x,v,4));
 for(const [side,hand] of [[-1,33],[1,y]]){
  for(let v=hand-1;v<=Math.max(51,hand+1);v++){
   const t=(v-hand)/Math.max(1,49-hand);
   const x=side===1?47+Math.round(Math.sin(t*Math.PI)):32-Math.round(2*Math.sin(t*Math.PI));
   const pal=v<hand+2?[0x6e3017ff,0xd87134ff,0xffc581ff,0xffe49bff,0xd56c31ff]:v<hand+6?[0x291410ff,0x723214ff,0xc67828ff,0x8a431eff,0x291410ff]:v>45?[0x21200eff,0x495119ff,0x95a034ff,0x697326ff,0x252011ff]:[0x3f1a10ff,0xcc6329ff,0xffad56ff,0xec8536ff,0x652f14ff];
   pal.forEach((c,i)=>put(x+i-2,v,c));
  }
 }
}
write('assets/vikings170/guide.png',g);
