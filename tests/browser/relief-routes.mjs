import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const dir='output/night-relief/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
// Reproduce the production hostname prefix without sending requests off the machine.
const origin='http://vikings.localhost:'+server.address().port+'/';

import {simulateFreightRoute} from '../routes/freight-route109.js';
import {runClockworkRoute} from '../routes/clockwork-route.js';
import {simulateSewerRoute} from '../routes/sewer-route125.js';
import {nightRun} from '../routes/nightshift.js';

import {simulateAlehallRoute} from '../routes/alehall135-route.js';
import {simulateOrbitRoute} from '../routes/orbit-route113.js';
import {simulateLodeRoute} from '../routes/lode-route123.js';
import {simulateObservatoryRoute} from '../routes/observatory.js';
import {runWardenRoute} from '../routes/warden-route.js';
import {runMomentumRoute} from '../routes/momentum-route.js';
import {chairRun} from '../routes/chair.js';

try{
 const clockwork=[],sewer=[];
 runClockworkRoute(120,(s,input)=>clockwork.push({id:s.active,...input}));
 simulateSewerRoute(120,(s,input)=>sewer.push({id:s.active,slot:s.heroes[s.active].itemSlot,...input}));
 const freight=simulateFreightRoute().commands.flatMap(({frames,...c})=>Array(frames).fill(c));
 const expand=r=>r.commands.flatMap(({frames,...c})=>Array(frames).fill(c));
 const replay=run=>{
  const commands=[];
  run(120,(s,input)=>commands.push({id:s.active,...input}));
  return commands;
 };
 const routes={momentum:replay(runMomentumRoute),warden:replay(runWardenRoute),alehall:expand(simulateAlehallRoute()),
  orbit:expand(simulateOrbitRoute()),lode:simulateLodeRoute().commands,observatory:simulateObservatoryRoute().commands,
  chair:chairRun().commands,freight,clockwork,sewer,nightshift:nightRun().commands};
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const errors=[];
 // Audit the actual sources seen in play, including the children of cached assemblies.
 await p.route('**/sprite-light.js*',route=>route.fulfill({contentType:'text/javascript',
  body:fs.readFileSync('dist/sprite-light.js','utf8').replace('const source=sources.get(image);',`
   if(!image.src&&!surfaces.has(image)&&!sources.has(image)) (window.unlit??=new Set()).add('unregistered canvas '+w+'x'+h);
   const source=sources.get(image);`).replace('const sheet=assembly?assembledSheet(image,assembly):atlas.sheets[sheetKey(image.src)];',`
   const sheet=assembly?assembledSheet(image,assembly):atlas.sheets[sheetKey(image.src)];
   if(!sheet||image.width!==sheet.width||image.height!==sheet.height)(window.unlit??=new Set()).add(sheetKey(image.src));`)}));
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
  .replace('function loop(now){','function loop(now){if(window.frozen)return;')+`
  window.frozen=true;
  advanceLevelTransitions(ENTRY_DURATION);
  window.runInputs=commands=>{
   let i=0;
   for(const {id,slot,...input} of commands){
    s.active=id;
    if(slot!==undefined)s.heroes[id].itemSlot=slot;
    step(s,input,SIM_STEP);
    if(++i%36===0){cameraTime=performance.now()-50;draw()}
   }
   draw();
   return {won:s.won,failed:s.failed,room:s.level.mechanic,lit:lightingEnabled()};
  };
  draw();
 `}));
 for(const [room,commands] of Object.entries(routes)){
  if(process.argv.length>2&&!process.argv.slice(2).includes(room))continue;
  console.log('loading',room);
  await reviewNavigate(p,origin+'?relief='+room);
  await p.waitForFunction(()=>{
   window.runInputs([]);
   const d=document.querySelector('#game').dataset;
   return !document.querySelector('#light-trial').disabled&&JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready;
  });
  for(let i=0;i<4;i++){
   const batch=commands.slice(Math.floor(i*commands.length/4),Math.floor((i+1)*commands.length/4));
   const result=await p.evaluate(batch=>window.runInputs(batch),batch);
   console.log(room,i,result);
   assert.deepEqual(await p.evaluate(()=>[...window.unlit||[]]),[],room+' missing lighting sources');
   assert.equal(result.room,room);
   assert.ok(result.lit&&!result.failed);
   if(i===3)assert.ok(result.won);
   else await p.screenshot({path:dir+room+'-route-'+i+'.png'});
  }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
