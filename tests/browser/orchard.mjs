import {orchardServer} from '../../tools/dev/orchard.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=orchardServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const phone=process.argv.includes('--phone'), zoom=phone?1.5:process.argv.includes('--close')?2:1;
const dir='output/orchard/'+(phone?'mobile/':zoom===2?'close/':'');
fs.mkdirSync(dir,{recursive:true});
const errors=[];
try{
 const p=await browser.newPage({viewport:phone?{width:844,height:390}:{width:1280,height:720},hasTouch:phone,isMobile:phone});
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.argv.includes('--offline')?new URL('../../output/orchard/Clockwork-Orchard.html',import.meta.url).href:'http://127.0.0.1:'+server.address().port);
 const state=()=>p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.state));
 const until=async fn=>{
  const start=Date.now();
  for(;;){
   const s=await state();if(fn(s))return;
   if(Date.now()-start>5200)throw Error(String(fn)+JSON.stringify(s));
   await p.waitForTimeout(25);
  }
 };
 const shot=async name=>{
  await p.evaluate(()=>document.dispatchEvent(new Event('review-pause')));
  await p.screenshot({path:dir+name+'.png'});
  const camera=await p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.camera));
  fs.writeFileSync(dir+name+'.json',JSON.stringify({camera,skin:'imagegen90',source:'assets/vikings173/rest.png',state:await state()},null,2));
  await p.evaluate(()=>document.dispatchEvent(new Event('review-resume')));
 };
 const key=k=>{
  if(!phone||k==='Enter')return p.keyboard.press(k);
  if(k==='z')return p.locator('#zoom').tap();
  if(k==='1'||k==='2')return p.locator('nav button').nth(Number(k)-1).tap();
  return p.locator('[data-k='+(k==='Space'?'act':'use')+']').tap();
 };
 const touch=await p.context().newCDPSession(p);
 const hold=async(k,fn)=>{
  if(!phone){await p.keyboard.down(k);await until(fn);await p.keyboard.up(k);return}
  const b=await p.locator('[data-k='+k.slice(5).toLowerCase()+']').boundingBox();
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
  await until(fn);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 const right=x=>hold('ArrowRight',s=>s.crew[s.active].x>x||s.crew[s.active].away);
 await p.waitForFunction(()=>document.querySelector('#game').dataset.state);
 if(zoom>1)await key('z');if(zoom===2)await key('z');
 await until(s=>s.time>.6);await shot('transform');await until(s=>s.time>1.65);
 await p.waitForTimeout(450);await shot('room');
 assert.equal(await p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.camera).zoom),zoom);
 if(!phone){
  for(const i of [0,1,2]){
   await key(String(i+1));await p.keyboard.down('ArrowLeft');
   await p.waitForTimeout(153);await shot('left'+i);
   await p.keyboard.up('ArrowLeft');await p.keyboard.down('ArrowRight');await p.waitForTimeout(156);await p.keyboard.up('ArrowRight');
   await p.waitForTimeout(225);
  }
 }
 await hold('ArrowUp',s=>s.crew[2].y<480);await shot('ladder');
 await hold('ArrowUp',s=>s.crew[2].y===151);await right(289);
 for(let i=1;i<=3;i++){
  await key('Space');await until(s=>s.dig===i);await shot('dig'+i);await until(s=>!s.crew[2].action);
 }
 await key('1');await right(881);await shot('wheel');
 for(let i=0;i<5;i++){
  await key('Space');await p.waitForTimeout(220);await shot('jump'+i);
  await until(s=>s.crew[0].ride!==null||s.crew[0].y===795||s.bell==='held');
  if((await state()).crew[0].ride!==null)break;
  await p.waitForTimeout(200);
 }
 await until(s=>s.crew[0].ride!==null);await shot('riding');
 await until(s=>s.crew[0].y<420);await shot('high');
 await key('Space');await until(s=>s.bell==='held');await shot('collect');
 await right(1040);await until(s=>s.crew[0].y===795);await key('e');await until(s=>s.bell==='shrine');
 await key('2');await right(1298);await shot('tether');await key('Space');
 await until(s=>s.cut);await shot('cut');await until(s=>s.gate===1);await shot('gate');
 await hold('ArrowRight',s=>s.crew[1].away);
 await hold('ArrowRight',s=>s.crew[0].away);
 await hold('ArrowDown',s=>s.crew[2].y===795);
 await hold('ArrowRight',s=>s.won);
 await shot('won');if(zoom!==1){assert.deepEqual(errors,[]);console.log('route complete',zoom);process.exitCode=0}else{await key('Enter');await until(s=>s.time<1);
 await until(s=>s.time>=1.65);
 await key('z');await p.waitForTimeout(620);await shot('zoom15');
 await key('z');await p.waitForTimeout(620);await shot('zoom2');
 await p.setViewportSize({width:844,height:390});await key('z');await key('z');await p.waitForTimeout(500);await shot('phone');}
 assert.deepEqual(errors,[]);console.log('Orchard route complete');
}finally{await browser.close();server.close()}
