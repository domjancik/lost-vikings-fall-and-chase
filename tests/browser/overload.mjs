import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const dir='output/headland/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
// Reproduce the production hostname prefix without sending requests off the machine.
const origin='http://vikings.localhost:'+server.address().port+'/';

import {runOverload} from '../routes/overload.js';
try{
 const mobile=process.argv.includes('--mobile');
 const scale=Number(process.argv.find(a=>a.startsWith("--zoom="))?.slice(7)||1.5);
 const p=await browser.newPage(mobile?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1120,height:576}});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
 .replace('function loop(now){','function loop(now){return;')+`

 window.batch=commands=>{
  advanceLevelTransitions(ENTRY_DURATION);
  let frame=0;
  for(const {id,...input} of commands){
   if(s.active!==id)select(id);
   const keys={left:input.left,right:input.right,up:input.up,down:input.down,
    primary:input.jump||input.sword,secondary:input.action||input.altHeld,interact:input.interact};
   for(const [key,on] of Object.entries(keys)){
    if(on)controls.press(key,key);else controls.release(key);
   }
   step(s,consumeGameControls(),SIM_STEP);
   // Keep the rendered shield collision ellipse current during the ride.
   if(s.machine.speed&&frame++%8===0)draw();
  }
  zoom=${scale};
  const aim=cameraTarget(s.heroes[s.active],viewportSize(canvas.clientWidth,canvas.clientHeight,zoom),s.level);
  cameraX=aim.x;cameraY=aim.y;cameraTime=0;renderAlpha=1;
  updateActionLabels();draw();
  return {won:s.won,room:s.level.mechanic,hp:s.heroes.map(h=>h.hp),blocks:s.machine.blocks,x:cameraX,y:cameraY};
 };
 draw();
 `}));
 await reviewNavigate(p,origin+'?overload=1');
 await p.waitForLoadState('networkidle');
 await p.waitForFunction(()=>{window.batch([]);return JSON.parse(document.querySelector('#game').dataset.heroArt).ready});
 const {commands,marks}=runOverload();
 Object.assign(marks,{brake:720,open:1000,hold:6380,slide:7200,launch:7980,flight:8153,miss:8520,well:11200,lift:11590,stop:12250,midcam:16203});
 let k=0;
 for(const [label,n] of Object.entries({start:0,...marks,won:commands.length}).sort((a,b)=>a[1]-b[1])){
  const state=await p.evaluate(cmd=>window.batch(cmd),commands.slice(k,n));k=n;
  console.log(n,state);
  assert.equal(state.room,'overload');
  await p.screenshot({path:dir+(mobile?'phone-':'')+(scale===1.5?'':scale+'x-')+'overload-'+label+'.png'});
  if(n===commands.length)assert.ok(state.won&&state.hp.every(n=>n===3)&&state.blocks>=3&&state.x>3100);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
