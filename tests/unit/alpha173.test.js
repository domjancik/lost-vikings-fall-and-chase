import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../tools/art/vikings/poses165.mjs';

test('Erik repairs restore the keyed pixels without repainting existing art',()=>{
 for(const [name,version,count] of [['erik-native',168,199],['erik-swim-native',168,20],['rest',170,16]]){
  const old=read('assets/vikings'+version+'/'+name+'.png');
  const next=read('assets/vikings173/'+name+'.png');
  assert.deepEqual([next.width,next.height],[old.width,old.height]);
  let added=0;
  for(let i=0;i<next.data.length;i+=4){
   if(old.data.readUInt32BE(i)===next.data.readUInt32BE(i))continue;
   assert.equal(old.data[i+3],0);
   assert.equal(next.data[i+3],255);added++;
  }
  assert.equal(added,count);
 }
});
