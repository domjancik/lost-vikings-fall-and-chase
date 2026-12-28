import {traceArtwork} from './art-trace.mjs';
import {reviewNavigate} from './review-skin.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright'),errors=[];
fs.mkdirSync('output/nursery',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const phone=process.argv.includes("--phone");
const server=await createDevServer({built:phone});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
 page.setDefaultTimeout(25000);
 page.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(String(e));});
 const audit=process.argv.includes('--art');
 await traceArtwork(page,'/assets/nursery/');
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=deleted');
 await page.locator('#start-picker .level-card[data-round="12"]').click();
 await page.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready);
 const shot=async name=>{
  await page.waitForTimeout(350);
  const cam=await page.locator('#game').evaluate(el=>JSON.parse(el.dataset.camera));
  const path='output/nursery/'+(phone?'phone-':'')+name+'-'+cam.zoom+'.png';
  await page.screenshot({path});
  fs.writeFileSync(path+'.camera.json',JSON.stringify(cam));
 };
 if(audit){
  const scales=new Set();
  for(let i=0;i<(phone?1:3);i++){
   await page.evaluate(()=>window.resetArtDraws());
   await page.keyboard.down('ArrowUp');
   await page.waitForTimeout(600);
   await shot('audit');
   const {zoom,draws}=await page.evaluate(()=>({
    zoom:JSON.parse(document.querySelector('#game').dataset.camera).zoom,draws:window.readArtDraws()
   }));
   assert.ok(!scales.has(zoom));scales.add(zoom);
   assert.ok(draws.some(d=>d.asset.endsWith('grid.png')&&d.crop[1]>=1106));
   assert.ok(draws.some(d=>d.asset.endsWith('grid.png')&&d.crop[1]===0));
   fs.writeFileSync('output/nursery/'+(phone?'phone-':'')+'draws-'+zoom+'.json',JSON.stringify(draws,null,2));
   if(!phone){
    await page.locator('#zoom').click();
    await page.waitForFunction(z=>JSON.parse(document.querySelector('#game').dataset.camera).zoom!==z,zoom);
   }
  }
  await page.keyboard.up('ArrowUp');
  assert.deepEqual(errors,[]);
 }else if(process.argv.includes('--fields')){
  const checks=await page.evaluate(async built=>{
   const {crossing,refractBorders,contours}=await import(built?'/nursery-field-optics.js':'/src/levels/nursery/field-optics.js');
   const canvas=document.createElement('canvas');
   canvas.width=480;canvas.height=300;
   const c=canvas.getContext('2d',{willReadFrequently:true});
   c.setTransform(.5,0,0,.5,0,-80);
   c.imageSmoothingEnabled=false;
   for(let x=0;x<960;x+=2){
    c.fillStyle='rgb('+(x/2%256)+',30,90)';
    c.fillRect(x,160,2,600);
   }
   const read=()=>c.getImageData(0,0,480,300).data;
   const before=read();
   refractBorders(c,[0],1);
   const after=read();
   let changed=0,leaks=0;
   for(let j=0;j<after.length;j+=4)if(before[j]!==after[j]){
    changed++;
    const d=Math.hypot(((j/4)%480*2-480)/352,(Math.floor(j/1920)*2+160-454)/218);
    if(d<.83||d>1.18)leaks++;
   }
   function sprite(x){
    c.clearRect(0,160,960,600);
    crossing(c,x,454,50,60,g=>{g.fillStyle='#fff';g.fillRect(x-20,428,40,52);});
    const pixels=read();
    const result=[];
    for(let n=3;n<pixels.length;n+=4)if(pixels[n])result.push(n,pixels[n],pixels[n-3]);
    return result.join(',');
   }
   const edge=contours[0][109][2];
   const first=sprite(edge);
   const steady=first===sprite(edge);
   sprite(edge+24);sprite(edge+60);
   return {changed,leaks,steady,reversed:first===sprite(edge),fragments:first.split(',').length/3};
  },phone);
  console.log(checks);
  assert.ok(checks.changed>1000&&checks.leaks===0&&checks.steady&&checks.reversed&&checks.fragments>520);
  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x<=820);
  await page.keyboard.up('ArrowLeft');
  for(let i=0;i<(phone?1:3);i++){
   await shot('crossing');
   if(!phone)await page.locator('#zoom').click();
  }
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x>=900);
  await page.keyboard.up('ArrowRight');
  assert.deepEqual(errors,[]);
 }else if(process.argv.includes('--glass')){
  // A moving stripe behind the shell must be magnified, remain crisp, and
  // leave the pixels just outside the glass unchanged.
  const samples=await page.evaluate(async built=>{
   const {drawCreationGlass}=await import(built?'/nursery-glass.js':'/src/levels/nursery/glass.js');
   const canvas=document.createElement('canvas'),shell=document.createElement('canvas');
   canvas.width=canvas.height=110;
   const c=canvas.getContext('2d');
   c.imageSmoothingEnabled=false;
   c.setTransform(.5,0,0,.5,-445,-314);
   return [12,-12].map(dx=>{
    c.fillStyle='#000';c.fillRect(890,628,220,220);
    c.fillStyle='#00ff00';c.fillRect(1000+dx*2,628,4,220);
    drawCreationGlass(c,shell,0,()=>{});
    const pixels=c.getImageData(0,0,110,110).data;
    const stripe=y=>Array.from({length:110},(_,i)=>i-55).filter(x=>pixels[(110*y+x+55)*4+1]>75);
    return {inside:stripe(50),outside:stripe(2)};
   });
  },phone);
  assert.deepEqual(samples[0].outside,[12,13]);
  assert.deepEqual(samples[1].outside,[-12,-11]);
  assert.ok(samples[0].inside.length>2&&samples[0].inside[0]>13);
  assert.ok(samples[1].inside.length>2&&samples[1].inside[0]<-12);

  await page.keyboard.down('ArrowUp');
  for(let i=0;i<(phone?1:3);i++){
   await page.waitForTimeout(550);
   await shot('glass');
   if(!phone)await page.locator('#zoom').click();
  }
  await page.keyboard.up('ArrowUp');
  assert.deepEqual(errors,[]);
 }else{
 await shot('start');
 await page.keyboard.down('ArrowLeft');
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x<350);
 await page.keyboard.up('ArrowLeft');await shot('left');if(phone)await page.locator('[data-key=secondary]').tap();else await page.keyboard.press('d',{delay:80});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).bricks===10);if(phone)await page.locator('[data-key=item]').tap();else await page.keyboard.press('q',{delay:80});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).steps===10);
 if(phone)await shot('stairs');else
 for(let i=0;i<3;i++){await shot('stairs');await page.locator('#zoom').click();}
 const key=code=>phone?page.locator('[data-key="'+({Space:'primary',d:'secondary',e:'interact'})[code]+'"]').tap():page.keyboard.press(code,{delay:80});
 const wait=async predicate=>page.waitForFunction(predicate,null,{timeout:28000});
 async function walk(id,x){
  await page.locator('[data-hero="'+id+'"]').click();
  const right=await page.locator('#game').evaluate((el,[id,x])=>JSON.parse(el.dataset.heroes)[id].x<x,[id,x]);
  const code=right?'ArrowRight':'ArrowLeft';
  await page.keyboard.down(code);
  await page.waitForFunction(([id,x,right])=>{
   const el=document.querySelector('#game');
   const h=JSON.parse(el.dataset.heroes)[id];
    return el.dataset.won==='true'||(h.x-x)*(right?1:-1)>=-(h.form===0&&x!==258?Math.max(9,h.vx*h.vx/3360):9);
  },[id,x,right]);
  await page.keyboard.up(code);if(x===258)await key('d');await page.waitForTimeout(260);
 }
 async function climb(id){
  await walk(id,316);await walk(id,764);
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(id=>JSON.parse(document.querySelector('#game').dataset.heroes)[id].y===496,id);
  await page.keyboard.up('ArrowUp');
 }
 await climb(2);await walk(2,916);
 await climb(1);await walk(1,660);await shot('kiln');await page.keyboard.down('ArrowDown');await key('Space');await page.keyboard.up('ArrowDown');
 await walk(1,258);await key('e');await page.keyboard.down('ArrowDown');await page.keyboard.down('ArrowRight');await key('Space');await page.keyboard.up('ArrowDown');await walk(1,1100);await key('e');
 await wait(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).loaded);
 await walk(1,1320);await key('Space');await wait(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[1].y===346);await shot('hook');
 await key('Space');await shot('haul');await wait(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).drop===1);
 await walk(0,1376);await shot('sword');await key('Space');await page.waitForTimeout(380);await key('d');
 await wait(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).cut);
 await walk(0,950);
 for(const id of [1,2]){
  await walk(id,764);await page.keyboard.down('ArrowDown');
  await page.waitForFunction(id=>JSON.parse(document.querySelector('#game').dataset.heroes)[id].y===836,id);
  await page.keyboard.up('ArrowDown');await walk(id,id===1?1000:1040);
 }
 await wait(()=>document.querySelector('#game').dataset.won==='true');
 const all=await page.evaluate(()=>window.readArtDraws());
 const mismatches=all.filter(d=>d.smoothing||d.dest[0]!==d.crop[2]||d.dest[1]!==d.crop[3]);
 fs.writeFileSync('output/nursery/'+(phone?'phone-':'')+'route.json',JSON.stringify(all,null,2));
 assert.ok(all.some(d=>d.crop[1]>=1106));
 assert.deepEqual(mismatches,[]);
 console.log('Cleared with',all.length,'distinct native draws.');
 assert.deepEqual(errors,[]);
 }
}finally{await browser.close();server.close();}
