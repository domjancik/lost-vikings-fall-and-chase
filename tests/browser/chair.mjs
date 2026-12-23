import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
import {chairRun} from '../routes/chair.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/chair/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 const {commands,milestones}=chairRun();
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await traceArtwork(p,'/assets/chair/');
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);',"if(s.round!==20||window.liveEnding)step(s,consumeGameControls(),SIM_STEP);")+ `
 // Exercise DOM input bindings while keeping simulation ticks deterministic.
 const pressed=new Set(),keys={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:' ',sword:'z',action:'d',item:'q',interact:'e'};
 function dispatch(k,on){
  if(${phone}){
   const el=document.querySelector('[data-key="'+({jump:'primary',sword:'primary',action:'secondary'}[k]||k)+'"]');
   el.setPointerCapture=()=>{}; // synthetic contacts cannot own browser capture
   el.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{pointerType:'touch',pointerId:Object.keys(keys).indexOf(k)+1}));
  }else window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:keys[k]||k,code:keys[k]||k}));
 }
 let frames=0;
 window.playFrames=batch=>{
  for(const {id,...input} of batch){
   for(const k of pressed)if(!input[k]){dispatch(k,false);pressed.delete(k)}
   if(s.active!==id){
    if(${phone})document.querySelector('[data-hero="'+id+'"]').click();
    else{dispatch(String(id+1),true);dispatch(String(id+1),false)}
   }
   for(const k in input)if(!pressed.has(k)){dispatch(k,true);pressed.add(k)}
   step(s,consumeGameControls(),1/120);
   if(s.machine.hits&&['hoist','free'].includes(s.machine.phase)&&++frames%10===0)draw();
  }
  return [s.time,s.won,s.machine.phase,s.active];
 };`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="20"]').click({timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready,null,{timeout:8000});
 let n=0,result;
 for(const {name,frame} of milestones){
  if(name==='finish'){
   await p.evaluate(()=>window.liveEnding=true);
   await p.locator('#win').waitFor({state:'visible',timeout:10000});
   assert.equal(await p.locator('#game').getAttribute('data-won'),'true');
   assert.match(await p.locator('#win p').innerText(),/Orbs kept working/i);
   break;
  }
  result=await p.evaluate(batch=>window.playFrames(batch),commands.slice(n,frame));n=frame;
  await p.waitForTimeout(690);assert.deepEqual(errors,[]);
  await p.screenshot({path:dir+name+'.png'});console.log(name);
 }
 assert.equal(result[2],'dawn');assert.deepEqual(errors,[]);
 const draws=await p.evaluate(()=>window.readArtDraws());
 assert.ok(draws.length>=20);
 assert.deepEqual(draws.filter(d=>d.smoothing||d.dest.some((v,i)=>v!==d.crop[i+2])),[]);
 fs.writeFileSync(dir+'draws.json',JSON.stringify(draws));
 if(phone)await p.locator('#next-round').tap();else await p.keyboard.press('Enter');
 await p.waitForFunction(()=>document.querySelector('#game').dataset.round==='11',null,{timeout:6000});
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
