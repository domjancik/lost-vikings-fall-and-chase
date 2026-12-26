import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 for(const [width,height,dpr,zoom] of [[1280,720,1,2],[1280,720,1.25,1],[1366,768,1.5,1.5],[844,390,3,2],[430,780,2,2]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<900,hasTouch:true});
  await page.addInitScript(z=>localStorage.setItem('last-call-zoom',z),String(zoom));
  await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  await page.locator('#start-picker .level-card[data-round="20"]').tap();
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-labels').dataset.labels||'[]').some(l=>l.cells&&l.shown===l.text));
  const report=await page.evaluate(()=>{
   const canvas=document.querySelector('#game-labels'),game=document.querySelector('#game');
   const panel=JSON.parse(canvas.dataset.labels).find(l=>l.cells);
   const {step}=panel.cells;
   const {width:w,height:h}=canvas;
   const d=canvas.getContext('2d').getImageData(0,0,w,h).data;
   const ink=i=>d[i]===255&&d[i+1]===242&&d[i+2]===207&&d[i+3]===255;
   const runs=new Set();
   for(let y=0;y<h;y++){
    let n=0;
    for(let x=0;x<w;x++){
     if(ink(4*(y*w+x)))n++;
     else if(n){runs.add(n);n=0}
    }
   }
   return {runs:[...runs],step,pitch:panel.k*game.height/canvas.clientHeight,
    fits:panel.x+panel.w<=canvas.clientWidth&&panel.y+panel.h<=canvas.clientHeight};
  });
  console.log(width,height,dpr,zoom,report);
  assert.ok(report.fits);
  assert.ok(report.runs.includes(report.step)&&report.runs.every(n=>n%report.step===0));
  assert.ok(Math.abs(report.pitch-Math.round(report.pitch))<1e-6);
  await page.screenshot({path:'output/night-relief/dialogue-'+dpr+'.png'});
  await page.close();
 }
}finally{await browser.close();server.close()}
