import {reviewNavigate} from './review-skin.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright'),errors=[];
fs.mkdirSync('output/return',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const phone=process.argv.includes("--phone");
const server=await createDevServer({built:true});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
 page.setDefaultTimeout(25000);
 page.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(String(e));});
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="11"]').click();
 await page.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle');
 if(phone){
  await page.waitForTimeout(750);
  await page.screenshot({path:'output/return/erik.png'});
  const clear=await page.evaluate(()=>{
   const right=document.querySelector('.crew').getBoundingClientRect().left;
   const lines=JSON.parse(document.querySelector('canvas[data-labels]').dataset.labels).filter(l=>l.kind==='speech');
   return lines.length>0&&lines.every(l=>l.x+l.w<=right);
  });
  assert.ok(clear,'dialogue must leave room for the picker');
 }
 await page.keyboard.press('3');
 await page.waitForTimeout(1200);
 for(let i=0;i<(phone?1:3);i++){
  await page.waitForTimeout(450);
  const cam=await page.locator('#game').evaluate(el=>JSON.parse(el.dataset.camera));
  const file='output/return/'+(phone?'phone-':'')+cam.zoom;
  await page.screenshot({path:file+'.png'});
  if(!phone)await page.locator('#zoom').click();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
