import {cycleLevels} from '../../src/campaigns/machines/cycle-campaign.js';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/crew-review/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 for(const id of campaignOrder('fall',cycleLevels.length)){
  const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
  p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
  await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  await p.locator('#start-picker .level-card[data-round="'+id+'"]').click({timeout:30000});
  await p.waitForFunction(round=>{
   const d=document.querySelector('#game').dataset;
   return Number(d.round)===round&&Number(d.simTime)>(round===10?4:1.3)&&d.transition==='idle'&&JSON.parse(d.heroArt||'{}').ready&&JSON.parse(d.heroes||'[]').length===3;
  },id,{timeout:45000});
  // Capture well beyond the initial crossing of the teammates' silhouettes.
  const start=await p.locator('#game').evaluate(c=>JSON.parse(c.dataset.heroes)[Number(c.dataset.activeHero)].x);
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(x=>JSON.parse(document.querySelector('#game').dataset.heroes)[Number(document.querySelector('#game').dataset.activeHero)].x>x+12,start,{timeout:7000});
  if([4,12,14,17].includes(id)){
   await p.waitForFunction(x=>JSON.parse(document.querySelector('#game').dataset.heroes)[Number(document.querySelector('#game').dataset.activeHero)].x>x+200,start,{timeout:5000});
  }
  await p.keyboard.up('ArrowRight');
  await p.waitForTimeout(250);
  await p.screenshot({path:dir+id+'.png'});
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('ready',id);
 }
}finally{await browser.close();server.close()}
