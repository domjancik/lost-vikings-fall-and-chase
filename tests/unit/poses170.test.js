import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../tools/art/vikings/poses165.mjs';
import {ladderContacts} from '../../src/heroes/ladder-contacts.js';

const pixel=(a,n,x,y)=>a.data.readUInt32BE(4*((Math.floor(n/8)*80+y)*640+n%8*80+x));
test('idle preserves one face, all sole pixels and a fixed overhead passenger deck',()=>{
 const a=read('assets/vikings170/rest.png');
 for(const [row,name] of ['erik','baleog','olaf','olaf'].entries()){
  const sheet=read('assets/vikings168/'+name+'-native.png'),key=row===3?34:8;
  for(let x=0;x<80;x++)for(let y=0;y<80;y++){
   assert.equal(pixel(a,row*2,x,y),pixel(sheet,key,x,y));
   if(y<60&&row!==3)assert.equal(pixel(a,row*2+1,x,y),pixel(sheet,key,x,y+1));
   if(y>=64||row===3)assert.equal(pixel(a,row*2+1,x,y),pixel(sheet,key,x,y));
  }
 }
});
test('all 31 overhead grips use the right hand and keep the left fist seated under the shield',()=>{
 const a=read('assets/vikings170/olaf-climb.png');
 for(let n=0;n<31;n++){
  const c=ladderContacts(2*((n<26?n+5:n-26)-22),0,2,true);
  assert.equal(c.cell,n+32);
  assert.equal(c.handX,47);
  assert.equal(pixel(a,c.cell,c.handX,c.handY)&255,255);
  assert.equal(pixel(a,c.cell,c.bootX,c.sole-1)&255,255);
  assert.equal(pixel(a,c.cell,c.bootX,c.sole)&255,0);
  for(let y=30;y<=46;y++)assert.ok([29,30,31,32,33,34].some(x=>pixel(a,c.cell,x,y)),n+' arm '+y);
 }
});
