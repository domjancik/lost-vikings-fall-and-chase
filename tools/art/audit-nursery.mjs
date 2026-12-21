// Run after tests/browser/nursery.mjs --art and --art --phone.
// Strict diagnostic for the replacement pass. Keep failures visible.
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {checkDraw} from '../release/art-check.mjs';

const faults=new Set();
for(const id of ['1','1.5','2','phone-1.5']){
 const filename='output/nursery/'+id.replace(/([\d.]+)$/,'draws-$1')+'.json';
 const rows=JSON.parse(fs.readFileSync(filename));
 for(const row of rows){
  try{checkDraw(row);}catch(e){faults.add(row.asset+' ['+row.crop.slice(0,2)+'] '+e.message);}
 }
}
for(const line of faults)console.error(line);
const sheet=PNG.sync.read(fs.readFileSync('assets/nursery/forms.png'));
for(let row=0;row<4;row++){
 const poses=[];
 for(let col=0;col<4;col++){
  let area=0,x0=32,x1=0,y0=32,y1=0;
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   if(!sheet.data[((32*row+y)*sheet.width+32*col+x)*4+3])continue;
   area++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  poses.push({area,width:x1-x0+1,height:y1-y0+1,sole:y1});
 }
 console.log(['Seed','Mason','Diver','Climber'][row],poses);
}
console.error(faults.size+' distinct draw mismatches. Opaque area includes equipment. Review body mass separately.');
if(faults.size)process.exitCode=1;
