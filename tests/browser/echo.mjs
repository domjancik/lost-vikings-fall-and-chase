import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const phone=process.argv.includes('--phone'),zoom=phone?1.5:process.argv.includes('--close')?2:1;
const round=Number(process.argv.find(k=>/^(?:1[456]|3|7)$/.test(k))||14);
const study=process.argv.includes('--mantle');
const dir='output/echo/'+round+'-'+zoom+(study?'-mantle':'')+'/';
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
async function play(){
 await traceArtwork(p,'/assets/echo/');
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign='+([14,16].includes(round)?'deleted':'fall'));
 await p.locator('#start-picker .level-card[data-round="'+round+'" ]').click();
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready);
 const tap=async b=>phone?b.tap():b.click();
 const key=async k=>phone?tap(p.locator('[data-key='+k+']')):p.keyboard.press(k==='primary'?'Space':k==='item'?'q':'d');
 const select=async id=>{await tap(p.locator('[data-hero="'+id+'"]'));await until(s=>s.id===id)};
 const touch=await p.context().newCDPSession(p);
 const hold=async(k,fn)=>{
  const code=k==='secondary'?'d':'Arrow'+k[0].toUpperCase()+k.slice(1);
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
 if(round<14){assert.deepEqual(errors,[]);return;}

 await p.evaluate(round=>{
  const canvas=document.querySelector('#game'),strip=document.createElement('canvas');
  strip.width=1024;strip.height=800;
  const ctx=strip.getContext('2d');
  const counts=[0,0,0,0],last=[-1,-1,-1,-1];
  window.motion=strip;
  function capture(){
   const h=JSON.parse(canvas.dataset.heroes)[round===14?1:0],t=+canvas.dataset.simTime;
   const m=JSON.parse(canvas.dataset.puzzle).machine;
   const row=round===14?(m.engaged?(m.ferry>760?h.vx<0?3:2:1):h.form===1&&h.vx>120?0:-1):
    h.support==='lip'&&h.y<1002?3:h.support==='lip'?1:h.support==='ring'?2:h.form===0&&h.vx>60?0:-1;
   if(row>=0&&counts[row]<8&&t-last[row]>(row===3?.048:.068)){
    last[row]=t;
    const cam=JSON.parse(canvas.dataset.camera);
    ctx.drawImage(canvas,Math.round(h.x-cam.x)-64,Math.round(h.y-cam.y)-74,128,200,128*counts[row]++,200*row,128,200);
   }
   if(!canvas.dataset.won||canvas.dataset.won!=='true')requestAnimationFrame(capture);
  }
  requestAnimationFrame(capture);
 },round);
 const item=()=>key('item'),act=()=>key('primary'),alt=()=>key('secondary');
 assert.deepEqual((await state()).h.map(h=>h.form),[-1,-1,-1]);
 if(round===14){
  await walk(1,730);await walk(2,754);await shot('matched');await walk(2,718);await shot('boarding');
  await walk(0,308);await act();await wait(960);await shot('hook');
  await act();await wait(960);await act();await until(s=>s.m.hook===1);await shot('sluice');await until(s=>s.m.surface===780);await shot('crank');
  await select(1);
  if(phone){
   const points=await Promise.all(['down','primary'].map(async(k,id)=>{
    const b=await p.locator('[data-key='+k+']').boundingBox();return {id,x:b.x+b.width/2,y:b.y+b.height/2};
   }));
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});
   await until(s=>s.m.engaged);await wait(850);await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{await p.keyboard.down('ArrowDown');await act();await until(s=>s.m.engaged);await wait(850);await p.keyboard.up('ArrowDown')}
  const trip=hold('right',s=>s.m.ferry===1650);
  await until(s=>s.m.ferry>925);
  for(let n=0;n<4;n++){await shot('drive'+n);await wait(100)}
  await trip;await shot('spillway');
  await walk(2,1792);await item();await until(s=>s.m.drain>.48);await shot('drain');
  await until(s=>s.m.gate===1);await select(1);await hold('left',s=>s.m.ferry===760);
  await walk(0,718);await shot('return');await select(1);await hold('right',s=>s.m.ferry===1650);await alt();
 }else if(round===15){
  if(!study){await walk(2,1248);await shot('dock');await walk(1,230);
  for(const x of [320,442,320,442,564,686,884]){
   await act();await walk(1,x);await until(s=>s.h[1].ground);
  }
  await shot('ballast');}await walk(0,792);await act();await hold('right',s=>s.h[0].support==='lip');await shot('grip');await wait(700);
  await hold('up',s=>s.h[0].ground);
  if(study){await shot('planted');fs.writeFileSync(dir+'pull.png',Buffer.from(await p.evaluate(()=>window.motion.toDataURL().split(',')[1]),'base64'));return}
  await walk(0,978);await act();await hold('right',s=>s.m.latch);await until(s=>s.m.basket>.08);await shot('brake');
  await select(2);await until(s=>s.m.basket>.4);await shot('turn');await until(s=>s.m.basket===1);await shot('lift');
  await item();await hold('right',s=>s.h[2].x>1570);await shot('float');
  await hold('right',s=>s.h[2].x>1900);await until(s=>s.m.flower);await shot('landing');
 }else{
  await walk(1,858);await shot('rope');await alt();await wait(188);await shot('cutting');await until(s=>s.m.lower===1);await shot('strike');await walk(0,504);await hold('secondary',s=>s.m.charged);await shot('charge');await until(s=>s.m.heat===1);
  await walk(2,1188);await item();await until(s=>s.m.cut>.25);await shot('bash');
 }
 await until(s=>s.m.gate===1);await shot('open');
 if(round===15){
  await walk(0,2512);
  for(const x of [2592,2840,3096]){
   if(x!==2592)await walk(0,x-90);
   await act();await hold('right',s=>s.h[0].support==='lip');
   await hold('up',s=>s.h[0].ground);
  }
  if(phone){
   const points=await Promise.all(['secondary','right'].map(async(k,id)=>{
    const b=await p.locator('[data-key='+k+']').boundingBox();return {id,x:b.x+b.width/2,y:b.y+b.height/2};
   }));
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});
   await until(s=>s.h[0].x>=3287);await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await p.keyboard.down('d');await hold('right',s=>s.h[0].x>=3287);await p.keyboard.up('d');
  }
  await hold('down',s=>s.m.unlocked);await shot('latch');await hold('down',s=>s.h[0].support!=='lip');
  await until(s=>s.h[0].ground);
  for(let i=0;i<3;i++){
   await walk(i,3530);await until(s=>!s.m.ride,15000);
   await walk(i,3640);await until(s=>s.m.ride===1,15000);await walk(i,3880);
  }
 }else for(let i=0;i<3;i++)await walk(i,round===14?2070:1564);
 await until(s=>s.won);await shot('won');
 fs.writeFileSync(dir+'motion.png',Buffer.from(await p.evaluate(()=>window.motion.toDataURL().split(',')[1]),'base64'));
 fs.writeFileSync(dir+'draws.json',JSON.stringify(await p.evaluate(()=>window.readArtDraws()),null,2));
 assert.deepEqual(errors,[]);
}
try{await play()} catch(err){await p.screenshot({path:dir+'failed.png'});throw err}
finally{await browser.close();server.close()}
