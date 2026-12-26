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
 const p=await browser.newPage({viewport:{width:1120,height:576}});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
 .replace('function loop(now){','function loop(now){return;')+`

 window.batch=commands=>{
  advanceLevelTransitions(ENTRY_DURATION);
  for(const {id,...input} of commands){s.active=id;step(s,input,SIM_STEP)}
  draw();
  return {won:s.won,room:s.level.mechanic,count:s.machine.count};
 };
 draw();
 `}));
 await reviewNavigate(p,origin+'?overload=1');
 await p.waitForFunction(()=>{window.batch([]);return JSON.parse(document.querySelector('#game').dataset.heroArt).ready});
 const {commands}=runOverload();
 let k=0;
 for(const n of [0,1200,2250,2850,commands.length]){
  const state=await p.evaluate(cmd=>window.batch(cmd),commands.slice(k,n));k=n;
  console.log(n,state);
  assert.equal(state.room,'overload');
  await p.screenshot({path:dir+'overload-'+n+'.png'});
  if(n===commands.length)assert.ok(state.won);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
