import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(10000);
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="17"]').click();
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle');
 const read=()=>p.evaluate(()=>{
  const d=document.querySelector('#game').dataset;
  const id=Number(d.activeHero),heroes=JSON.parse(d.heroes);
  const {lens,shots,hatch,struck,sound}=JSON.parse(d.puzzle).machine;
  return {id,heroes,h:heroes[id],time:Number(d.simTime),won:d.won==='true',lens,shots,hatch,struck,sound};
 });
 async function until(check,limit=18000){
  // Under software rasterization the fixed-step loop caps long frames.
  // Keep the gameplay deadline and a separate wall-clock stall guard.
  const end=Date.now()+6*limit,deadline=(await read()).time+limit/1000;
  for(;;){
   const s=await read();
   if(check(s))return s;
   if(s.time>deadline||Date.now()>end)throw Error(String(check)+' '+JSON.stringify({id:s.id,h:s.h,lens:s.lens,sound:s.sound,time:s.time,errors}));
   await p.waitForTimeout(10);
  }
 }
 async function select(id){
  await p.keyboard.press(String(id+1));
  await until(s=>s.id===id,1500);
 }
 async function hold(direction,check,limit){
  const key=direction==='Thrust'?'d':'Arrow'+direction;
  await p.keyboard.down(key);
  try{return await until(check,limit)}finally{await p.keyboard.up(key)}
 }
 async function walk(id,target,brake=[14,10,8][id]){
  await select(id);
  const atRest=()=>until(s=>s.won||s.h.vx===0,2000);
  await hold('Right',s=>s.won||s.h.x>=target-brake);
  let s=await atRest();
  // Correct overshoot at the narrow ladder mouths before pressing Up.
  if(!s.won&&[824,1340,1650].includes(target)&&s.h.form<0){
   for(let i=0;i<3&&Math.abs(s.h.x-target)>22;i++){
    await p.keyboard.press(s.h.x>target?'ArrowLeft':'ArrowRight',{delay:100});
    s=await atRest();
   }
   assert.ok(Math.abs(s.h.x-target)<26,'missed ladder '+target);
  }
  console.log('walk',id,Math.round(s.h.x),Math.round(s.time));
 }
 await walk(1,1650);
 await hold('Up',s=>s.h.form===1);
 await walk(0,360);
 await p.keyboard.press('Space');
 await hold('Thrust',s=>s.h.y===338);
 // Measure the hold from the actual keydown and sample every render.
 // Polling from Node can overshoot the ship's narrow steering detent.
 async function rotate(duration){
  await p.evaluate(()=>window.addEventListener('keydown',()=>{
   window.turnStart=Number(document.querySelector('#game').dataset.simTime);
  },{once:true}));
  await p.keyboard.down('ArrowRight');
  try{
   await p.waitForFunction(t=>Number(document.querySelector('#game').dataset.simTime)-window.turnStart>=t,duration);
  }finally{await p.keyboard.up('ArrowRight')}
 }
 await rotate(.43);
 await p.waitForTimeout(120);
 async function fire(){
  await p.keyboard.press('Space');
  await until(s=>s.shots.some(p=>p.bored),1600);
  return until(s=>!s.shots.length,3500);
 }
 const miss=await fire();
 assert.equal(miss.hatch,0);
 assert.equal(miss.sound.name,'arrow');
 console.log('miss');
 await walk(2,824);
 await hold('Up',s=>s.h.form===2);
 await walk(2,1140,22);
 await select(0);
 const hit=await fire();
 assert.equal(hit.sound.name,'break');
 console.log('hit',hit.lens);
 await walk(1,2400);
 await until(s=>s.hatch===1);
 await select(0);
 await rotate(.43);
 await hold('Thrust',s=>s.h.ground);
 await walk(2,1340,22);
 await walk(0,1340);
 await hold('Up',s=>s.h.form===0&&s.h.y<1220);
 await rotate(.89);
 await p.waitForTimeout(90);
 await hold('Thrust',s=>s.h.y<370);
 await hold('Right',s=>s.h.ground);
 if(!(await read()).struck){
  await p.keyboard.press('Space');
  await hold('Right',s=>s.h.x>=1570);
 }
 await until(s=>s.struck);
 console.log('bell');
 await select(2);
 await p.keyboard.press('Space');
 await until(s=>s.h.y===1496);
 await select(0);
 await hold('Left',s=>s.h.x<1440);
 await until(s=>s.h.y===1496);
 await walk(0,2730);
 await walk(1,2780);
 await walk(2,2710);
 const final=await until(s=>s.won,2000);
 assert.deepEqual(final.heroes.map(h=>h.hp),[3,3,3]);
 assert.deepEqual(errors,[]);
 console.log('Keyboard win',final.time);
}finally{
 await browser?.close();
 server.close();
}
