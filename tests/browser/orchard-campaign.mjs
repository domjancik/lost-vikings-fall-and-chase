import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const phone=process.argv.includes('--phone'),zoom=phone?1.5:process.argv.includes('--close')?2:1;
const dir='output/orchard/campaign-'+zoom+'/';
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
 await traceArtwork(p,'/assets/orchard/');
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="13"]').click();
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready);
 const tap=async b=>phone?b.tap():b.click();
 const key=async k=>phone?tap(p.locator('[data-key='+k+']')):p.keyboard.press(k==='primary'?'Space':k==='interact'?'e':k==='item'?'q':'d');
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
 const layers=()=>p.locator('#game').evaluate(c=>JSON.parse(c.dataset.cycleArt).layers);
 const start=await layers();
 assert.deepEqual((await state()).h.map(h=>h.form),[-1,-1,-1]);
 await walk(2,171);await shot('cross');
 await walk(2,252);await shot('lemming');
 assert.equal((await state()).h[2].form,2);
 await walk(2,98);assert.equal((await state()).h[2].form,-1);await shot('return');
 for(const id of [0,1]){
  await walk(id,254);
  await hold('up',s=>s.h[id].y<494);
  const stopped=(await state()).h[id].y;
  await wait(220);assert.equal((await state()).h[id].y,stopped);
  await shot(id?'samurai':'dizzy');
  await hold('down',s=>s.h[id].y>560);
  await hold('up',s=>s.h[id].y===108);
  await hold('down',s=>s.h[id].y===750);
  await walk(id,205);
 }
 await walk(2,252);
 await hold('up',s=>s.h[2].y<450);await shot('ladder');
 await hold('up',s=>s.h[2].y===108);
 await hold('left',s=>s.h[2].x<=238);await wait(150);await shot('post');
 assert.equal((await state()).h[2].x,238);
 await hold('right',s=>s.h[2].x>=330);await wait(150);await shot('cheek');
 assert.equal((await state()).h[2].x,330);
 const high=await layers();
 assert.ok(start.far.y-high.far.y>start.middle.y-high.middle.y&&start.middle.y>high.middle.y);
 for(let i=1;i<=3;i++){
  await key('item');await until(s=>s.m.dig===i);await shot('dig'+i);await wait(250);
 }
 await wait(300);await shot('flow');
 await walk(2,254);await hold('down',s=>s.h[2].y>215);
 await until(s=>s.m.speed===0);await shot('closed');
 await hold('up',s=>s.h[2].y===108);await until(s=>s.m.speed<-.5);
 await walk(0,908);await shot('wheel');
 for(let i=0;i<8;i++){
  await key('primary');await wait(200);if(!i)await shot('jump');
  await until(s=>s.h[0].ground);
  if((await state()).h[0].support==='scoop')break;
  await wait(100);
 }
 await until(s=>s.h[0].support==='scoop');await shot('ride');
 await until(s=>s.h[0].y+44<340);await key('primary');await until(s=>s.m.bell==='held');await shot('bell');
 await until(s=>s.h[0].ground);
 await walk(0,1062);await key('interact');await until(s=>s.m.bell==='shrine');await shot('shrine');await until(s=>s.m.wind>0);await shot('strike');
 await walk(1,1356);await shot('knot');await key('secondary');await until(s=>s.m.cut);await shot('slash');
 if((await state()).m.gate<=.1){
  await select(0);await key('interact');await until(s=>s.m.wind>0);
 }
 await until(s=>s.m.gate===1);await shot('open');
 await walk(1,1558);await shot('restored');
 const end=await layers();
 assert.ok(end.far.x-start.far.x>end.middle.x-start.middle.x&&end.middle.x>start.middle.x);
 assert.equal((await state()).h[1].form,-1);
 await walk(0,1540);await walk(2,254);await hold('down',s=>s.h[2].y===750);
 await walk(2,1580);await until(s=>s.won);await shot('won');assert.deepEqual((await state()).h.map(h=>h.form),[-1,-1,-1]);
 const draws=await p.evaluate(()=>window.readArtDraws());
 fs.writeFileSync(dir+'draws.json',JSON.stringify(draws,null,2));
 assert.ok(draws.some(d=>d.asset.endsWith('/hoist.png')));
 assert.deepEqual(draws.filter(d=>d.smoothing||d.dest.some((n,i)=>n!==d.crop[i+2])),[]);
 await p.locator('#next-round').waitFor({state:'visible'});
 await tap(p.locator('#next-round'));
 await p.waitForFunction(()=>document.querySelector('#game').dataset.round==='15');
 assert.deepEqual(errors,[]);
} catch(err){await p.screenshot({path:dir+'failed.png'});throw err}
finally{await browser.close();server.close()}
