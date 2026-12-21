import {reviewNavigate} from './review-skin.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright'),errors=[];
fs.mkdirSync('output/fabrication',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const phone=process.argv.includes("--phone");
const server=await createDevServer({built:true});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
 page.setDefaultTimeout(25000);
 page.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(String(e));});
 const zoom=Number(process.argv[2]||1.5);
 await page.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="10"]').click();
 const prefix='output/fabrication/'+(phone?'mobile':'desktop')+'-'+zoom;
 for(const [n,label] of ['lamp','oil','lens'].entries()){
  await page.waitForFunction(n=>{
   const orb=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
   return orb.phase==='make'&&orb.made===n&&orb.phaseTime>.36;
  },n);
  const state=await page.locator('#game').evaluate(c=>({pose:JSON.parse(c.dataset.cycleArt).contacts.find(a=>a.kind==='creation-globe').work,zoom:JSON.parse(c.dataset.camera).zoom}));
  assert.equal(state.zoom,zoom);assert.equal(state.pose.n,n);
  await page.screenshot({path:prefix+'-'+label+'.png'});
 }
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe.phase==='gone');
 await page.screenshot({path:prefix+'-ready.png'});
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
