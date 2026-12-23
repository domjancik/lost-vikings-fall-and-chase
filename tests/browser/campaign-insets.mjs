import {cycleLevels} from '../../src/campaigns/machines/cycle-campaign.js';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/insets/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
 // Exercise the shipped renderer with deterministic remote mechanisms. The
 // full gameplay routes separately prove the triggers can be reached.
 const samples={
  11:['door.open','door.pose',.6],10:['rope.cut','gates.0.pose',.5],
  4:['valveClosed','valvePose',.25],2:['safety','safety',true],
  3:['chainCut','half.y',560],7:['shutter','shutter',.5],
  5:['disabled','release',.45],8:['ropeCut.1','exitPose',.45],
  9:['bridgeWanted','plates.1.angle',.7],0:['damperReleased','damper',.44],
  13:['wind','gate',.2],12:['open','open',.6],
  14:['draining','drain',.6],15:['flower','gate',.21],16:['gate','gate',.32],
  17:['released','hatch',.55],18:['gate','gate',.7],19:['live','gate',.7],20:['phase','bottom',668]
 };
 await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:
  fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);','if(!window.frozen)step(s,consumeGameControls(),SIM_STEP);')+
  '\nimport {stepWithReveals} from "./cycle-reveals.js"; import {revealMechanism} from "./mechanism.js";'+
  'window.showSample='+function([trigger,path,value]){
   window.frozen=true;
   function set(key,v){
    const parts=key.split('.'),last=parts.pop();
    parts.reduce((m,p)=>m[p],s.machine)[last]=v;
   }
   stepWithReveals(s,{},0,()=>{set(trigger,true);set(path,value)});
   if(s.round===20){s.machine.phase='hoist';revealMechanism(s,'brake',2,{x:1056,y:740,width:248,height:224,track:true});}
   if(s.round===19)revealMechanism(s,'shutter',2,{x:1072,y:1062,width:256,height:236});
   if(s.round===18)revealMechanism(s,'passage',2,{x:2510,y:1040,width:360,height:280});
   if(s.round===17)revealMechanism(s,'gate',2,{x:2470,y:1312,width:286,height:244});
   s.time+=.4;
   return s.machine.reveal;
  }.toString()}));
 for(const id of campaignOrder('fall',cycleLevels.length)){
  if(process.argv.length>3&&!process.argv.slice(3).includes(String(id)))continue;
  await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  await p.locator('#start-picker .level-card[data-round="'+id+'"]').click({timeout:8000});
  await p.waitForFunction(round=>{
   const d=document.querySelector('#game').dataset;
   return Number(d.round)===round&&Number(d.simTime)>(round===10?4:1.3)&&d.transition==='idle'&&JSON.parse(d.cycleArt||'{}').ready;
  },id,{timeout:20000});
  const event=await p.evaluate(sample=>window.showSample(sample),samples[id]);
  assert.ok(event,id+' did not trigger');
  await p.waitForTimeout(350);
  assert.deepEqual(errors,[]);
  const info=await p.locator('#game').evaluate(c=>({name:c.dataset.mechanismInset,cam:JSON.parse(c.dataset.camera)}));
  const {cam}=info,f=event.focus;
  if(id===12&&zoom===2)assert.equal(info.name,undefined);
  if(f.x>cam.x+cam.width||f.x+f.width<cam.x||f.y>cam.y+cam.height||f.y+f.height<cam.y)assert.ok(info.name,'missing inset '+id);
  await p.screenshot({path:dir+id+'.png'});
  console.log(id,info.name||'local');
 }
}finally{await browser.close();server.close()}
