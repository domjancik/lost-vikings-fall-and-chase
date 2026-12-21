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
 page.setDefaultTimeout(9000);
 page.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(String(e));});
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="12"]').click();
 await page.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready);
 const shot=async name=>{
  await page.waitForTimeout(350);
  const cam=await page.locator('#game').evaluate(el=>JSON.parse(el.dataset.camera));
  const path='output/nursery/'+(phone?'phone-':'')+name+'-'+cam.zoom+'.png';
  await page.screenshot({path});
  fs.writeFileSync(path+'.camera.json',JSON.stringify(cam));
 };
 await shot('start');
 await page.keyboard.down('ArrowLeft');
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x<350);
 await page.keyboard.up('ArrowLeft');await shot('left');if(phone)await page.locator('[data-key=secondary]').tap();else await page.keyboard.press('d',{delay:80});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).bricks===10);if(phone)await page.locator('[data-key=primary]').tap();else await page.keyboard.press('Space',{delay:80});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).steps===10);
 if(phone){await shot('stairs');assert.deepEqual(errors,[]);}else{
 for(let i=0;i<3;i++){await shot('stairs');await page.locator('#zoom').click();}
 const key=code=>page.keyboard.press(code,{delay:80});
 const wait=async predicate=>page.waitForFunction(predicate,null,{timeout:13000});
 async function walk(id,x){
  await page.locator('[data-hero="'+id+'"]').click();
  const right=await page.locator('#game').evaluate((el,[id,x])=>JSON.parse(el.dataset.heroes)[id].x<x,[id,x]);
  const code=right?'ArrowRight':'ArrowLeft';
  await page.keyboard.down(code);
  await page.waitForFunction(([id,x,right])=>{
   const el=document.querySelector('#game');
   return el.dataset.won==='true'||(JSON.parse(el.dataset.heroes)[id].x-x)*(right?1:-1)>=-9;
  },[id,x,right]);
  await page.keyboard.up(code);await page.waitForTimeout(220);
 }
 async function climb(id){
  await walk(id,316);await walk(id,764);
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(id=>JSON.parse(document.querySelector('#game').dataset.heroes)[id].y===496,id);
  await page.keyboard.up('ArrowUp');
 }
 await climb(2);await walk(2,916);
 await climb(1);await walk(1,620);await shot('kiln');await key('Space');
 await walk(1,232);await key('e');await walk(1,1100);await key('e');
 await wait(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).loaded);
 await walk(1,1320);await key('Space');await page.waitForTimeout(1100);await shot('hook');
 await key('d');await shot('haul');await wait(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).drop===1);
 await walk(0,1376);await shot('sword');await key('Space');await page.waitForTimeout(380);await key('d');
 await wait(()=>JSON.parse(document.querySelector('#game').dataset.cycleArt).cut);
 await walk(0,950);
 for(const id of [1,2]){
  await walk(id,764);await page.keyboard.down('ArrowDown');
  await page.waitForFunction(id=>JSON.parse(document.querySelector('#game').dataset.heroes)[id].y===836,id);
  await page.keyboard.up('ArrowDown');await walk(id,id===1?1000:1040);
 }
 await wait(()=>document.querySelector('#game').dataset.won==='true');
 assert.deepEqual(errors,[]);
 }
}finally{await browser.close();server.close();}
