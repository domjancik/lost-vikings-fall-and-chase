import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
import {nightRun} from '../routes/nightshift.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/nightshift/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 const {commands,milestones}=nightRun();
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await traceArtwork(p,'/assets/nightshift/');
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);',"if(s.round!==19)step(s,consumeGameControls(),SIM_STEP);")+ `
 // Exercise DOM input bindings while keeping simulation ticks deterministic.
 const pressed=new Set(),keys={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:' ',action:'d',item:'q',interact:'e'};
 function dispatch(k,on){
  if(${phone}){
   const el=document.querySelector('[data-key="'+({jump:'primary',action:'secondary'}[k]||k)+'"]');
   el.setPointerCapture=()=>{}; // synthetic contacts cannot own browser capture
   el.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{pointerType:'touch',pointerId:Object.keys(keys).indexOf(k)+1}));
  }else window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:keys[k]||k,code:keys[k]||k}));
 }
 window.playFrames=batch=>{
  for(const {id,...input} of batch){
   for(const k of pressed)if(!input[k]){dispatch(k,false);pressed.delete(k)}
   if(s.active!==id){
    if(${phone})document.querySelector('[data-hero="'+id+'"]').click();
    else{dispatch(String(id+1),true);dispatch(String(id+1),false)}
   }
   for(const k in input)if(!pressed.has(k)){dispatch(k,true);pressed.add(k)}
   step(s,consumeGameControls(),1/120);
  }
  return [s.time,s.won,s.machine.build,s.active];
 };`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="19"]').click({timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready,null,{timeout:8000});
 let n=0,result;
 for(const {name,frame} of milestones){
  result=await p.evaluate(batch=>window.playFrames(batch),commands.slice(n,frame));n=frame;
  await p.waitForTimeout(690);
  if(name==='spring'&&zoom===2)assert.equal(await p.locator('#game').getAttribute('data-mechanism-inset'),'latch');
  if(name==='fuse'){
   const labels=await p.evaluate(()=>Array.from(document.querySelectorAll('canvas[data-labels]')).flatMap(c=>JSON.parse(c.dataset.labels)));
   assert.ok(labels.some(l=>l.text==='3'),'Visible fuse count');
  }
  await p.screenshot({path:dir+name+'.png'});console.log(name);
 }
 assert.ok(result[1],JSON.stringify(result));assert.deepEqual(errors,[]);
 const draws=await p.evaluate(()=>window.readArtDraws());
 assert.ok(draws.length>=20);
 assert.deepEqual(draws.filter(d=>d.smoothing||d.dest.some((v,i)=>v!==d.crop[i+2])),[]);
 fs.writeFileSync(dir+'draws.json',JSON.stringify(draws));
}finally{await browser.close();server.close()}
