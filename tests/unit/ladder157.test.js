import test from 'node:test';
import assert from 'node:assert/strict';
import {ladderContacts} from '../../src/heroes/ladder-contacts.js';
import {PNG} from 'pngjs';
import fs from 'node:fs';
const ladder=PNG.sync.read(fs.readFileSync('assets/platform56/ladder.png'));
for(const [id,name] of ['erik','baleog','olaf'].entries())test(name+' grips and soles land on the source rung through a stop and reversal',()=>{
 const sheet=PNG.sync.read(fs.readFileSync('assets/vikings'+(name==='baleog'?161:159)+'/'+name+'-climb.png'));
 for(const shieldUp of id===2?[false,true]:[false])for(const top of [380,530,700]){
  const seen=new Map();
  for(const y of [...Array.from({length:90},(_,i)=>top+140-i*1.25),...Array(12).fill(top+28.75),...Array.from({length:90},(_,i)=>top+28.75+i*1.25)]){
   const c=ladderContacts(y,top,id,shieldUp),base=Math.round(y/2)-48-top/2;
   if(seen.has(y))assert.deepEqual(c,seen.get(y));seen.set(y,c);
   for(const [x,row,offset] of [[c.handX,c.handY,2],[c.bootX,c.sole,0]]){
    const r=(base+row)%13;
    assert.equal(r,5+offset);
    assert.equal(ladder.data[(r*24+x-28)*4+3],255);
    const index=((Math.floor(c.cell/8)*80+row)*sheet.width+c.cell%8*80+x)*4;
    if(offset)assert.equal(sheet.data[index+3],255);
    else {assert.equal(sheet.data[index-4*sheet.width+3],255);assert.equal(sheet.data[index+3],0);}
   }
  }
 }
});
