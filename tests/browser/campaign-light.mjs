import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';
import {PNG} from 'pngjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const dir='output/night-relief/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
// Reproduce the production hostname prefix without sending requests off the machine.
const origin='http://vikings.localhost:'+server.address().port+'/';
try{
 const scenes=[
  ['momentum',2180,454],['warden',1590,740],['alehall',1166,704],
  ['orbit',1110,674],['lode',2100,724],['observatory',824,1340],['chair',300,1200]
 ];
 for(const [room,x,y] of scenes.filter(([room])=>process.argv.length===2||process.argv.slice(2).includes(room)))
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
    window.frozen=true;
    window.focusX=${x};window.focusY=${y};
    advanceLevelTransitions(ENTRY_DURATION);
    const m=s.machine;
    switch(s.level.mechanic){
     case 'momentum':
      s.shots=[{kind:'fire',enemy:true,x:2100,y:454,v:-220,life:3}];
      Object.assign(m,{highReached:true,clock:3.5,fireClock:2.6});
      break;
     case 'warden':
      m.laser={phase:'fire',age:.12,target:{x:1490,y:940}};
      m.waves=[{x:1360,dir:-1,age:.24}];break;
     case 'orbit':
      Object.assign(m.plates[0],{x:1120,y:674,angle:.42,phase:'orbit',charge:1});
      break;
     case 'lode':m.plates[1].angle=.65;break;
     case 'observatory':m.shots=[{x:828,y:1296,vx:0,vy:300}];break;
    }
    window.capture=()=>{draw();return surface.toDataURL()};
    draw();
   `}));
  await reviewNavigate(p,origin+'?relief='+room);
  await p.waitForFunction(()=>{window.capture();const d=document.querySelector('#game').dataset;return !document.querySelector('#light-trial').disabled&&JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready},null,{timeout:12000});
  assert.deepEqual(await p.locator('#light-panel input').evaluateAll(els=>els.map(e=>+e.value)),[100,22,200,15]);
  const pair=[];
  for(const on of [false,true]){
   await p.keyboard.press('l');
   assert.equal(await p.locator('#light-trial').getAttribute('aria-pressed'),String(on));
   const data=Buffer.from((await p.evaluate(()=>window.capture())).split(',')[1],'base64');
   fs.writeFileSync(dir+['trial',room,zoom,+on].join('-')+'.png',data);
   pair.push(PNG.sync.read(data));
  }
  const [a,b]=pair;
  let changed=0;
  for(let i=0;i<a.data.length;i+=4)if(a.data.readUInt32BE(i)!==b.data.readUInt32BE(i))changed++;
  console.log(room,zoom,changed);
  assert.ok(changed>0,room+' has no lit pixels');
  assert.deepEqual(errors,[]);
  await p.close();
 }
}finally{await browser.close();server.close()}
