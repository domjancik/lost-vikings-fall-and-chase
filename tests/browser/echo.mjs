import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const phone=process.argv.includes('--phone'),zoom=phone?1.5:process.argv.includes('--close')?2:1;
const round=Number(process.argv.find(k=>/^1[456]$/.test(k))||14);
const dir='output/echo/'+round+'-'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.setDefaultTimeout(10000);
const wait=n=>p.waitForTimeout(n),shot=async name=>{await p.screenshot({path:dir+name+'.png'});console.log(name)};
const state=()=>p.locator('#game').evaluate(c=>({m:JSON.parse(c.dataset.puzzle).machine,h:JSON.parse(c.dataset.heroes),id:+c.dataset.activeHero,won:c.dataset.won==='true'}));
async function until(fn,limit=9500){
 const start=Date.now();
 for(;;){
  const s=await state();if(fn(s))return;
  if(Date.now()-start>limit)throw Error(String(fn)+' '+JSON.stringify(s));
  await wait(20);
 }
}
try{
 await traceArtwork(p,'/assets/echo/');
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="'+round+'" ]').click();
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready);
 const tap=async b=>phone?b.tap():b.click();
 const key=async k=>phone?tap(p.locator('[data-key='+k+']')):p.keyboard.press(k==='primary'?'Space':k==='item'?'q':'d');
 const select=async id=>{await tap(p.locator('[data-hero="'+id+'"]'));await until(s=>s.id===id)};
 const touch=await p.context().newCDPSession(p);
 const hold=async(k,fn)=>{
  const code='Arrow'+k[0].toUpperCase()+k.slice(1);
  if(!phone){await p.keyboard.down(code);await until(fn,14500);await p.keyboard.up(code);return}
  const b=await p.locator('[data-key='+k+']').boundingBox();
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
  await until(fn,14500);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 async function walk(id,x){
  if((await state()).id!==id)await select(id);
  const right=(await state()).h[id].x<x;
  await hold(right?'right':'left',s=>s.won||(s.h[id].x-x)*(right?1:-1)>=-8);
  await wait(230);
 }
 for(let i=0;i<3;i++){
  if(await p.locator('#game').evaluate(c=>JSON.parse(c.dataset.camera).zoom)===zoom)break;
  await tap(p.locator('#zoom'));await wait(210);
 }
 await p.evaluate(()=>window.resetArtDraws());await wait(460);await shot('entry');

 const item=()=>key('item'),act=()=>key('primary'),alt=()=>key('secondary');
 assert.deepEqual((await state()).h.map(h=>h.form),[-1,-1,-1]);
 if(round===14){
  await walk(2,310);await item();await until(s=>s.m.stairs===9);await shot('build');
  await walk(0,650);await act();await shot('hook');await until(s=>s.m.hook===1);
  await walk(1,954);await act();await shot('tow');await walk(1,590);
  await walk(2,902);await select(2);await item();await until(s=>s.m.drain>.45);await shot('drain');
 }else if(round===15){
  await walk(0,371);await act();await walk(0,506);await until(s=>s.h[0].y===640);
  await act();await walk(0,668);await until(s=>s.h[0].y===530);
  await act();await until(s=>s.m.latch);await shot('leap');
  await walk(1,330);await act();await walk(1,545);await alt();await until(s=>s.m.roll===1);await shot('roll');
  await walk(2,828);await until(s=>s.m.basket===1);await shot('lift');
  await item();await hold('right',s=>s.h[2].x>1010);await shot('float');
  await hold('right',s=>s.h[2].x>1224);await until(s=>s.m.flower);
 }else{
  await walk(1,904);await walk(0,504);
  for(let i=0;i<8&&!(await state()).m.charged;i++){await act();await wait(500)}
  await until(s=>s.m.charged);await shot('charge');
  await alt();await select(1);await until(s=>s.m.shot>794);await act();
  await until(s=>s.m.reflected);await shot('strike');await until(s=>s.m.heat===1);
  await walk(2,1188);await item();await until(s=>s.m.cut>.25);await shot('bash');
 }
 await until(s=>s.m.gate===1);await shot('open');
 for(let i=0;i<3;i++)await walk(i,1564);
 await until(s=>s.won);await shot('won');
 fs.writeFileSync(dir+'draws.json',JSON.stringify(await p.evaluate(()=>window.readArtDraws()),null,2));
 assert.deepEqual(errors,[]);
} catch(err){await p.screenshot({path:dir+'failed.png'});throw err}
finally{await browser.close();server.close()}
