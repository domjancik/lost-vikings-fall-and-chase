import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('function loop(now){','function loop(now){return;')+`
 window.stages=stages;
 window.order=campaignOrder(campaign,levels.length);
 window.legacy=id=>{
  debugLoad(id);
  advanceLevelTransitions(ENTRY_DURATION);
  for(let n=0;n<60;n++)step(s,{},SIM_STEP);
  cameraTime=0;draw();
  return s.level.name;
 };
 window.pan=f=>{
  const view=viewportSize(canvas.clientWidth,canvas.clientHeight,zoom);
  cameraX=Math.max(0,(s.level.width-view.width)*f)||0;
  return window.measure()[1];
 };
 window.openStage=async(id,seconds)=>{
  if(!debugDialog.open)document.querySelector('#debug').click();
  debugSelect.value=id;stageOptions();stageSelect.value=seconds;
  await loadStage(stageSelect.value);
  if(debugDialog.open||s.round!==id||s.failed||s.won||elapsed!==seconds)throw Error('Invalid checkpoint '+id+' '+seconds);
 };
 window.ready=()=>{cameraTime=0;draw();return JSON.parse(canvas.dataset.heroArt||'{}').ready&&JSON.parse(canvas.dataset.cycleArt||'{}').ready};
 window.measure=()=>{
  const samples=[];
  for(let i=0;i<6;i++){
   const start=performance.now();
   for(let n=0;n<6;n++){cameraTime=0;draw()}
   canvas.getContext('2d').getImageData(0,0,1,1);
   if(i)samples.push((performance.now()-start)/6);
  }
  return [s.level.mechanic,+samples.sort((a,b)=>a-b)[2].toFixed(2)];
 };
 `}));
 const navigate=campaign=>reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign='+campaign);
 if(!process.env.LEGACY_ONLY){
 await navigate('fall');
 const stages=await p.evaluate(()=>window.stages);
 assert.equal(Object.keys(stages).length,18);
 for(const [id,points] of Object.entries(stages)){
  for(const [seconds,name] of points){
   await p.evaluate(([id,t])=>window.openStage(+id,t),[id,seconds]);
   await p.waitForFunction(()=>window.ready(),null,{timeout:12000});
   console.log(id,seconds,...await p.evaluate(()=>window.measure()),name);
  }
 }
 }
 for(const campaign of ['cycle','story','arcade']){
  await navigate(campaign);
  for(const id of await p.evaluate(()=>window.order)){
   const name=await p.evaluate(id=>window.legacy(id),id);
   await p.waitForLoadState('networkidle');
   console.log(campaign,id,name,...await p.evaluate(()=>[0,.5,1].map(window.pan)));
  }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
