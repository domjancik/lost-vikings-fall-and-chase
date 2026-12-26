import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const dir='output/night-relief/'+(process.argv[2]||'palette')+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
// Reproduce the production hostname prefix without sending requests off the machine.
const origin='http://vikings.localhost:'+server.address().port+'/';
try{
 for(const [room,x,y] of [[18,1320,872],[20,838,1110],[19,640,1180]])
 for(const zoom of [2,1,1.5]){
  const errors=[];
  const p=await browser.newPage(zoom===1.5?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1404,height:790}});
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addInitScript(z=>localStorage.setItem('last-call-zoom',z),String(zoom));
  await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
   .replace('function loop(now){','function loop(now){if(window.frozen)return;')
   .replace('const camera=cameraAxis(cameraX,0,right),vertical=cameraAxis(cameraY,top,bottom);',
   'const camera=cameraAxis(window.focusX-viewWidth/2,0,right),vertical=cameraAxis(window.focusY-sceneHeight/2,top,bottom);cameraX=camera;cameraY=vertical;')
   +`
   window.frozen=true;window.focusX=${x};window.focusY=${y};
   loadLevel('fall',${room});advanceLevelTransitions(ENTRY_DURATION);
   window.capture=()=>{draw();return surface.toDataURL()};
   `}));
  await reviewNavigate(p,origin);
  await p.waitForFunction(()=>{window.capture();const d=document.querySelector('#game').dataset;return JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready},null,{timeout:10000});
  const data=Buffer.from((await p.evaluate(()=>window.capture())).split(',')[1],'base64');
  fs.writeFileSync(dir+room+'-'+zoom+'.png',data);
  assert.deepEqual(errors,[]);
  await p.close();
 }
}finally{await browser.close();server.close()}
