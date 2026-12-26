import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {paletteC,planes} from '../../tools/art/fall-palette.mjs';
import {recoverPlane} from '../../tools/art/scene/recover-plane.mjs';
import {prepareScenePixels} from '../../src/render/scene-resolution.js';

const read=f=>PNG.sync.read(readFileSync('assets/'+f+'.png'));

test('rounded plate sizes allow only sub-row aspect error without enlargement',()=>{
 const p={width:20,height:11,data:Buffer.alloc(20*11*4,255)};
 assert.throws(()=>recoverPlane(p,10,6));
 assert.ok(recoverPlane(p,10,6,{rounded:true}).data.every(v=>v===255));
 assert.throws(()=>recoverPlane(p,10,7,{rounded:true}));
 assert.throws(()=>recoverPlane(p,21,11,{rounded:true}));
});

test('soft mask residue cannot close transparent arches or tint stonework',()=>{
 const p={width:4,height:4,data:Buffer.from(Array(4).fill([255,0,255,8,255,0,255,75,255,0,255,6,30,48,61,255]).flat())};
 assert.deepEqual([...recoverPlane(p,2,2).data.slice(0,8)],[0,0,0,0,30,48,61,255]);
});

test('the nursery keeps the subdued hall and recovers each field independently',()=>{
 const hall=read('nursery/source/hall'),world=read('nursery/source/world'),grid=read('palette-source/nursery/grid');
 const expected=prepareScenePixels(hall.data,hall.width,hall.height,1100,550,{preserveAlpha:true});
 assert.ok(grid.data.subarray(0,expected.length).equals(Buffer.from(expected)));
 for(let i=0;i<4;i++){
  const raw=new PNG({width:760,height:504}),actual=new PNG({width:420,height:278});
  PNG.bitblt(world,raw,(i>>1)*768+4,i%2*512+4,760,504,0,0);
  PNG.bitblt(grid,actual,(i>>1)*420,550+i%2*278,420,278,0,0);
  assert.ok(actual.data.equals(recoverPlane(raw,420,278,{rounded:true}).data));
 }
});

test('both distant crane lines remain visible from boom to suspended cargo',()=>{
 const {width,data}=read('suncrane/middle');
 for(const [x,top,bottom] of [[221,83,131],[772,113,163]]){
  for(let y=top;y<bottom;y++){
   assert.ok([-3,-2,-1,0,1,2,3].some(dx=>data[(y*width+x+dx)*4+3]),[x,y].join(','));
  }
 }
});

test('campaign palettes preserve native footprints, alpha and all non-plane cells',()=>{
 for(const [name,regions] of planes){
  const raw=read('palette-source/'+name),output=read(name);
  const {width,height}=raw;
  assert.deepEqual([output.width,output.height],[width,height],name);
  const untouched=Buffer.from(raw.data);
  for(const [x,y,w,h] of regions??[[0,0,width,height]]){
   const colors=new Set();
   for(let row=y;row<y+h;row++){
    const start=(row*width+x)*4,end=start+w*4;
    for(let j=start;j<end;j+=4){
     if(output.data[j+3]!==raw.data[j+3])assert.fail('alpha changed in '+name);
     if(output.data[j+3])colors.add(output.data.readUIntBE(j,3));
    }
    output.data.copy(untouched,start,start,end);
   }
   assert.ok(colors.size<=64,name+' '+colors.size);
  }
  assert.ok(untouched.equals(output.data),name+' changed a non-background cell');
 }
});

test('the shipped Nursery hall is the approved palette pass over the recovered plate',()=>{
 const raw=read('palette-source/nursery/grid'),output=read('nursery/grid');
 const end=1100*550*4;
 assert.ok(paletteC(raw.data.subarray(0,end),1100,550).equals(output.data.subarray(0,end)));
});
