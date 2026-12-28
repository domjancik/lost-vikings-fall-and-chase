import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {rooms,materials,common} from '../../tools/art/hybrid-palette.mjs';
import {applyColors,trainColors,planes} from '../../tools/art/fall-palette.mjs';

test('G covers each Fall room, each plane and only declared environment assets',()=>{
 const manifest=JSON.parse(readFileSync('config/release-manifest.json'));
 assert.deepEqual(rooms.map(([id])=>id).filter(id=>!campaignOrder('deleted',22).includes(id)),campaignOrder('fall',22));
 assert.deepEqual(new Set(rooms.flatMap(([,sky])=>sky)),new Set(planes.keys()));
 const list=[...planes.keys(),...rooms.flatMap(([,,art])=>art),...common];
 assert.equal(list.length,new Set(list).size);
 for(const file of list){
  assert.ok(manifest.assets.includes('assets/'+file+'.png'),file);
  assert.doesNotMatch(file,/vikings|hud|dialogue|crew|patrons|inspector|poses/);
 }
 assert.equal(new Set(materials.map(String)).size,96);
});

test('G applies one deterministic material and atmosphere palette without changing coverage',()=>{
 const pixels=Buffer.from(Array.from({length:256},(_,i)=>[i,Math.round(i/2),255-i,i]).flat());
 const before=Buffer.from(pixels);
 const palette=materials.concat(trainColors(pixels,32));
 assert.equal(palette.length,128);
 const result=applyColors(pixels,16,16,palette);
 assert.deepEqual(pixels,before);
 assert.deepEqual(applyColors(before,16,16,palette),result);
 const colors=new Set(palette.map(c=>Buffer.from(c).readUIntBE(0,3)));
 for(let i=0;i<pixels.length;i+=4){
  assert.equal(result[i+3],pixels[i+3]);
  if(result[i+3])assert.ok(colors.has(result.readUIntBE(i,3)));
  else assert.equal(result.readUInt32BE(i),pixels.readUInt32BE(i));
 }
});
