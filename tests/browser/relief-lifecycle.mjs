import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 for(const mode of ['orbit','nightshift','unsupported']){
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  if(mode==='unsupported')await p.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}));
  await reviewNavigate(p,'http://localhost:'+server.address().port+'/?relief='+(mode==='unsupported'?'orbit':mode)+'&gpu=bench');
  await p.waitForFunction(()=>document.querySelector('#light-trial')?.disabled===false&&document.querySelector('#gpu-bench')&&JSON.parse(document.querySelector('#game').dataset.cycleArt).ready);
  await p.waitForTimeout(1600);
  const status=()=>p.evaluate(async()=>({...((await import('/sprite-light.js')).gpuStatus)}));
  assert.equal((await status()).normalBytes,undefined);
  assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('light-gpu.js'))),false);
  await p.locator('#gpu-bench').tap();
  await p.waitForFunction(()=>!document.querySelector('#gpu-bench').disabled,null,{timeout:60000});
  const text=await p.locator('#gpu-bench').textContent();
  console.log(mode,text);
  if(mode==='orbit'){
   assert.match(text,/Pixels match/);
   assert.ok((await status()).fast>0);
   await p.evaluate(async()=>{
    const m=await import('/sprite-light.js');
    m.chooseGPU(true);
   });
   await p.waitForFunction(async()=>(await import('/sprite-light.js')).gpuStatus.normalBytes>0);
   const result=await p.evaluate(async()=>{
    const m=await import('/sprite-light.js');
    await m.selectLighting('sewer');
    const released=m.gpuStatus.normalBytes;
    m.beginLighting([[0,0,100,1,0]]);
    const inherited=m.gpuStatus.active;
    await m.selectLighting('orbit');
    m.beginLighting([[0,0,100,1,0]]);
    return {released,inherited,restored:m.gpuStatus.active};
   });
   assert.deepEqual(result,{released:0,inherited:false,restored:true});
  }else assert.match(text,mode==='nightshift'?/Canvas only/:/No hardware WebGPU/);
  assert.deepEqual(errors,[]);
  await p.close();
 }
}finally{await browser.close();server.close()}

