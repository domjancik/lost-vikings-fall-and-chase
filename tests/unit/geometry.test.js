import test from 'node:test';
import assert from 'node:assert/strict';
import {coverAxis,drawPanorama} from '../../src/render/vertical-parallax.js';

test('camera clamps at either panorama edge without discarding parallax in between',()=>{
 assert.equal(coverAxis(0,200,720,960),0);
 assert.equal(coverAxis(300,200,720,960),200);
 assert.equal(coverAxis(-100,200,720,960),-40);
});

test('panorama margins meet edge to edge at native scale and restore the canvas',()=>{
 for(const width of [640,1280,1672,2200,4100])for(const x of [0,928,2120]){
  const span=1672,tiles=[];
  let offset=0,scale=1,inside=false;
  const ctx={
   save(){assert.ok(!inside);inside=true},
   translate(dx){offset+=scale*dx},
   scale(sx,sy){assert.equal(sy,1);scale*=sx},
   restore(){offset=0;scale=1;inside=false}
  };
  drawPanorama(ctx,{x},{width},x*.72,span,()=>{
   assert.equal(offset%2,0);
   tiles.push({left:Math.min(offset,offset+scale*span),scale});
  });
  assert.ok(!inside&&tiles.length);
  assert.ok(tiles[0].left<=x&&tiles.at(-1).left+span>=x+width);
  if(width<=span)assert.equal(tiles.length,1);
  for(let i=1;i<tiles.length;i++){
   assert.equal(tiles[i].left,tiles[i-1].left+span);
   assert.equal(tiles[i].scale,-tiles[i-1].scale);
  }
 }
});
