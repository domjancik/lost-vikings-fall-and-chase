import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:process.argv.includes('--dist')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const origin='http://127.0.0.1:'+server.address().port+'/';
// Run with no concurrent benchmarks. Use --gate on fixed reference hardware.
const failures=[];
try{
 for(const room of ['orbit','freight'])for(const mode of ['canvas','webgpu',...(process.argv.includes('--resident')?['resident']:[])]){
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  try{
   await reviewNavigate(p,origin+'?relief='+room+'&profile=1&diagnostics=0&gpu='+(mode==='canvas'?'bench':mode==='resident'?'resident':'1'));
   await p.waitForSelector('#light-trial:enabled');
   await p.waitForFunction(mode=>JSON.parse(document.querySelector('#game').dataset.heroArt).ready&&
    document.querySelector('#renderer-hud').textContent.startsWith(mode),'canvas'===mode?'Canvas':mode==='resident'?'WebGPU scene':'WebGPU');
   await p.waitForTimeout(1800);
   await p.evaluate(()=>window.frameProfile.reset());
   for(const key of ['ArrowRight','ArrowLeft','ArrowRight','ArrowLeft']){
    await p.keyboard.down(key);
    await p.evaluate(()=>new Promise(resolve=>{
     let frames=75;
     function tick(){if(--frames)requestAnimationFrame(tick);else resolve()}
     requestAnimationFrame(tick);
    }));
    await p.keyboard.up(key);
   }
   const {cpu,interval,samples}=await p.evaluate(()=>window.frameProfile.report());
   assert.ok(samples>=295);
   const pass=cpu.p95<=1000/60&&interval.p95<=17&&interval.p99<=34;
   console.log(room,mode,JSON.stringify({cpu,interval,samples,pass}));
   if(!pass)failures.push([room,mode]);
  }finally{await p.close()}
 }
 if(process.argv.includes('--gate'))assert.deepEqual(failures,[]);
}finally{await browser.close();server.close()}
