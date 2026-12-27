import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
// Optional deterministic native-frame captures for before/after renderer checks.
const samples=process.env.RELIEF_SAMPLES;
if(samples&&!/^[a-z0-9_-]+$/i.test(samples))throw Error('Expected a short capture name');
const dir='output/night-relief/'+(samples?samples+'/':'');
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
  .replace('withLights,lightingEnabled,lightingActive','gpuStatus,withLights,lightingEnabled,lightingActive')
  .replace('function loop(now){','function loop(now){if(window.frozen)return;')+`
  window.frozen=true;window.gpuStats=gpuStatus;
  window.snap=z=>{zoom=z;cameraTime=0;draw();return surface.toDataURL()};
  advanceLevelTransitions(ENTRY_DURATION);
  window.runInputs=commands=>{
   if(!commands.length){cameraTime=0;cameraX=0;cameraY=0;}
   let i=0;
   for(const {id,slot,...input} of commands){
    s.active=id;
    if(slot!==undefined)s.heroes[id].itemSlot=slot;
    step(s,input,SIM_STEP);
    if(++i%36===0){cameraTime=performance.now()-50;draw()}
   }
   cameraTime=0;draw();
   return {won:s.won,failed:s.failed,room:s.level.mechanic,lit:lightingEnabled(),gpu:gpuStatus.active,hits:gpuStatus.hits};
  };
  draw();
 `}));
 for(const [room,commands] of Object.entries(routes)){
  if(process.argv.length>2&&!process.argv.slice(2).includes(room))continue;
  console.log('loading',room);
  await reviewNavigate(p,origin+'?relief='+room+(process.env.WEBGPU==='resident'?'&gpu=resident':process.env.WEBGPU?'&gpu=1':''));
  await p.waitForFunction(()=>{
   window.runInputs([]);
   const d=document.querySelector('#game').dataset;
   return !document.querySelector('#light-trial').disabled&&JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready;
  });
  const supported=['momentum','warden','orbit','observatory','freight','clockwork'].includes(room);
  if(process.env.WEBGPU&&supported)await p.waitForFunction(()=>window.gpuStats.backend==='webgpu');
  await p.evaluate(()=>window.runInputs([]));
  const stops=samples?6:4;
  for(let i=0;i<stops;i++){
   const batch=commands.slice(Math.floor(i*commands.length/stops),Math.floor((i+1)*commands.length/stops));
   const result=await p.evaluate(batch=>window.runInputs(batch),batch);
   console.log(room,i,result);
   assert.deepEqual(await p.evaluate(()=>[...window.unlit||[]]),[],room+' missing lighting sources');
   assert.equal(result.room,room);
   assert.ok(result.lit&&!result.failed);
   if(process.env.WEBGPU==='resident'&&i===stops-1){
    const stats=await p.evaluate(()=>window.gpuStats);
    console.log(stats);
    assert.ok(stats.residentSprites>0);
   }
   if(process.env.WEBGPU&&i===stops-1){
    assert.equal(result.hits>0,supported,room+' unexpected lighting backend');
   }
   if(i===stops-1)assert.ok(result.won);
   else if(samples){
    if(i===2)await p.screenshot({path:dir+room+'-route-'+i+'.png'});
    for(const zoom of [1,1.5,2]){
     const data=await p.evaluate(z=>window.snap(z),zoom);
     fs.writeFileSync(dir+room+'-'+i+'-'+zoom+'.png',Buffer.from(data.split(',')[1],'base64'));
    }
    await p.evaluate(()=>window.snap(1.5));
   }
   else await p.screenshot({path:dir+room+'-route-'+i+'.png'});
  }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
