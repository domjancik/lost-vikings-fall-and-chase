import {execFileSync} from 'node:child_process';
import {readManifest,validateManifest,rewriteModule} from '../../tools/build/manifest.mjs';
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
 const baseline=process.argv.includes('--baseline');
 if(baseline){
  const entries=validateManifest(await readManifest());
  const mapping=new Map(entries.map(a=>[a.source,a.output]));
  for(const f of entries.filter(a=>a.source.startsWith('src/levels/sewer/')&&a.kind==='module')){
   const source=execFileSync('git',['show','53757b3:'+f.source],{encoding:'utf8'});
   await page.route('**/'+f.output+'*',route=>route.fulfill({contentType:'text/javascript',body:rewriteModule(source,f.source,mapping)}));
  }
 }
 const zoom=Number(process.argv[2]||1.5);
 await page.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="10"]').click();
 const prefix='output/fabrication/'+(baseline?'A':'B')+(phone?'mobile':'desktop')+'-'+zoom;
 async function phase(name,t){
  await page.waitForFunction(([name,t])=>{
   const g=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
   return g.phase===name&&g.phaseTime>t;
  },[name,t]);
  await page.screenshot({path:prefix+'-'+name+'.png'});
 }
 await phase('run',.01);
 if(!baseline)await phase('vault',.17);
 for(const [n,label] of ['lamp','oil','lens'].entries()){
  if(!baseline){
   await page.waitForFunction(n=>{
    const g=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
    return g.phase==='make'&&g.made===n&&g.phaseTime>.14;
   },n);
   await page.screenshot({path:prefix+'-'+label+'-assembling.png'});
  }
  await page.waitForFunction(n=>{
   const orb=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
   return orb.phase==='make'&&orb.made===n&&orb.phaseTime>.46;
  },n);
  const state=await page.locator('#game').evaluate(c=>({pose:JSON.parse(c.dataset.cycleArt).contacts.find(a=>a.kind==='creation-globe').work,zoom:JSON.parse(c.dataset.camera).zoom}));
  assert.equal(state.zoom,zoom);assert.equal(state.pose.n,n);
  await page.screenshot({path:prefix+'-'+label+'.png'});
  if(!baseline&&n===0){
   const pos=()=>page.locator('#game').evaluate(c=>JSON.parse(c.dataset.heroes)[0].x);
   const x=await pos();
   await page.keyboard.down('ArrowRight');
   await page.waitForFunction(x=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x>x+6,x,{timeout:1600});
   await page.keyboard.up('ArrowRight');
  }
  if(!baseline){
   await page.waitForFunction(n=>{
    const g=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
    return g.made===n&&g.phaseTime>1.05;
   },n);
   await page.screenshot({path:prefix+'-'+label+'-released.png'});
  }
 }
 if(!baseline){await phase('escape',.23);await phase('detach',.24);}
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe.phase==='gone');
 await page.screenshot({path:prefix+'-ready.png'});
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
