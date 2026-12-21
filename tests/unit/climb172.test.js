import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {read} from '../../tools/art/vikings/poses165.mjs';
import {climbKey} from '../../src/heroes/ladder-contacts.js';

const dir='assets/vikings172/';
const loaded=['erik','baleog','olaf'].map(name=>read(dir+name+'-climb.png'));
const pixel=(a,n,x,y)=>a.data.readUInt32BE(4*((Math.floor(n/5)*80+y)*a.width+n%5*80+x));

test('rear keys preserve the complete registered drawing, torso volume, blue armor and unbroken belt',()=>{
 const base=read(dir+'raw.png'),armor=read(dir+'armor-raw.png'),records=JSON.parse(fs.readFileSync(dir+'registration.json'));
 assert.equal(records.length,20);
 for(const {row,n,ax,ay,dx,dy,revised} of records){
  const raw=revised?armor:base;
  const sheet=loaded[Math.min(row,2)],cell=n+(row===3?5:0);
  let chest=0,blue=0;
  for(let y=0;y<80;y++)for(let x=0;x<80;x++){
   const c=pixel(sheet,cell,x,y);
   let expected=0;
   if(x>=dx&&x<dx+48&&y>=dy&&y<dy+56){
    const u=Math.floor(((n+1)*48+x-dx+(ax+.5)/10)*raw.width/(revised?240:288));
    const v=Math.floor(((revised?row-1:row)*56+y-dy+(ay+.5)/10)*raw.height/(revised?112:224));
    const i=4*(v*raw.width+u),[r,g,b]=raw.data.subarray(i,i+3);
    if(c||!(r<46&&g-r>50&&Math.abs(g-b)<26))expected=raw.data.readUInt32BE(i);
    if(r<14&&g>201&&b>194&&Math.abs(g-b)<14)assert.equal(c,0);
   }
   assert.equal(c,expected);
   if(c&&y>=42&&y<=58){
    chest++;
    if(((c>>>8)&255)-(c>>>24)>35)blue++;
   }
   if(row===3&&x>=37&&x<=43&&y-dy>=36&&y-dy<=37)assert.ok((c>>>24)<195,'bright clasp on the back');
  }
  assert.ok(chest>=[310,350,430,380][row]);
  if(row===1)assert.ok(blue>=130);
 }
});
test('four pulls per 52 units, with fixed contact through every interpolated rung position',()=>{
 for(const [id,a] of loaded.entries())for(const up of id===2?[true,false]:[false]){
  const seen=new Set();
  for(let y=500;y<552;y+=.25){
   const c=climbKey(y,380,id,up);
   seen.add(c.cell);
   assert.ok(Math.abs(c.y-y)<=7);
   const base=(c.y-380)/2-48;
   assert.equal((base+c.handY)%13,7);
   assert.equal((base+c.sole)%13,5);
   assert.ok(pixel(a,c.cell,c.handX,c.handY));
   assert.ok(pixel(a,c.cell,c.bootX,c.sole-1));
   assert.equal(pixel(a,c.cell,c.bootX,c.sole),0);
  }
  assert.equal(seen.size,4);
  const lip=climbKey(336,380,id,up);
  assert.equal(lip.y,336);
  assert.ok(pixel(a,lip.cell,lip.bootX,69));
 }
});

test('no enclosed transparency exposes ladder rungs through Erik’s trousers',()=>{
 const sheet=loaded[0];
 for(let n=0;n<5;n++){
  const exterior=new Set([0]),stack=[0];
  while(stack.length){
   const i=stack.pop(),x=i%80,y=Math.floor(i/80);
   for(const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
    if(u<0||u>=80||v<0||v>=80||pixel(sheet,n,u,v))continue;
    const j=v*80+u;
    if(!exterior.has(j)){exterior.add(j);stack.push(j);}
   }
  }
  for(let y=54;y<70;y++)for(let x=24;x<56;x++){
   assert.ok(pixel(sheet,n,x,y)||exterior.has(y*80+x),'hole at '+[n,x,y]);
  }
 }
});
