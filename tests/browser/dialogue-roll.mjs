import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {

 for(const [id,zoom,phone] of [[11,1,false],[19,1.5,true],[20,2,false]]){
  const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(z=>localStorage.setItem('last-call-zoom',z),String(zoom));
  await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  const play=page.locator('#start-picker .level-card[data-round="'+id+'"]');
  if(phone)await play.tap();else await play.click();
  await page.evaluate(()=>{
   window.readLine=()=>JSON.parse(document.querySelector('#game-labels').dataset.labels||'[]').find(l=>l.kind==='speech');
   window.sounds=()=>JSON.parse(document.querySelector('#game').dataset.audio||'{}').foley?.sampled.filter(x=>x.startsWith('talk'))||[];
  });
  await page.waitForFunction(()=>{
   const line=window.readLine();
   return line&&line.shown.length>6&&line.shown.length<line.text.length&&window.sounds().length;
  },null,{timeout:10000});
  const first=await page.evaluate(()=>window.readLine());
  await page.screenshot({path:'output/dialogue-'+id+'.png'});
  await page.waitForFunction(()=>window.readLine().shown.length>=window.readLine().text.length*.5);
  await page.screenshot({path:'output/dialogue-'+id+'-half.png'});
  await page.waitForFunction(t=>{
   const line=window.readLine();
   return line?.text===t&&line.shown===t;
  },first.text,{timeout:6000});
  const [last,cues]=await page.evaluate(()=>[window.readLine(),window.sounds()]);
  await page.screenshot({path:'output/dialogue-'+id+'-complete.png'});
  assert.ok(cues.length>=2);
  assert.equal(first.w,last.w);
  assert.equal(first.h,last.h);
  assert.deepEqual(errors,[]);
  console.log(id,zoom,last.text,cues.length);
  await page.close();
 }
}finally{await browser.close();server.close()}
