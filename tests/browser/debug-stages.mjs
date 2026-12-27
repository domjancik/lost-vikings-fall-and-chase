import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await reviewNavigate(p,(process.env.LIVE_STAGE_URL||'http://127.0.0.1:'+server.address().port+'/')+'?relief=momentum');
 const wait=()=>p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready);
 await wait();
 const tap=k=>p.locator('#'+k).tap();
 await tap('debug');
 await p.selectOption('#debug-stage','34');
 fs.mkdirSync('output/checkpoints',{recursive:true});
 await p.screenshot({path:'output/checkpoints/panel.png'});
 await tap('debug-go');
 await p.waitForSelector('#debug-dialog',{state:'hidden'});
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x>1800);
 await p.screenshot({path:'output/checkpoints/dragon.png'});
 await p.keyboard.press('F2');
 await p.selectOption('#debug-stage','36');
 await tap('debug-go');
 await p.waitForSelector('#debug-dialog',{state:'hidden'});
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x>2100);
 await p.screenshot({path:'output/checkpoints/crossing.png'});
 for(const [id,next] of [[2,3],[8,9],[9,13]]){
  await p.keyboard.press('F2');
  await p.selectOption('#debug-level',String(id));
  await tap('debug-exit');
  await p.waitForSelector('#debug-dialog',{state:'hidden'});
  await p.waitForFunction(()=>document.querySelector('#game').dataset.transitionDetail?.includes('"phase":"exit"'));
  if(id===9){
   await p.waitForSelector('#win:visible');
   await p.keyboard.press('Enter');
  }
  await p.waitForFunction(n=>+document.querySelector('#game').dataset.round===n,next);
  await wait();
  console.log('exit arrived',id,next);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
