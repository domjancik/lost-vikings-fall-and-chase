import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {reviewNavigate} from './review-skin.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
fs.mkdirSync('output/mobile',{recursive:true});
try{
 for(const mode of ['auto','canvas']){
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 p.on('pageerror',e=>console.error(e.message));
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 const code=fs.readFileSync('dist/game.js','utf8').replace('function loop(now){','function loop(now){return;').replace('const follow=finale?1:1-Math.exp(-cameraDt*10);','const follow=1;');
 await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:code+`
 window.scene=async(commands)=>{
  loadLevel('fall',15);advanceLevelTransitions(ENTRY_DURATION);
  renderAlpha=1;
  for(let i=0;i<200;i++){draw();if(JSON.parse(canvas.dataset.cycleArt||'{}').ready&&JSON.parse(canvas.dataset.heroArt||'{}').ready)break;await new Promise(r=>setTimeout(r,20))}
  let tick=0;
  for(const [count,actor,slot,input] of commands)for(let n=0;n<count;n++){
   s.active=actor;s.heroes[actor].itemSlot=slot;step(s,{...input},1/120);if(++tick===15500)return;
  }
 };
 window.pose=z=>{
  for(let n=0;n<3&&zoom!==z;n++)toggleZoom();
  draw();return canvas.dataset.renderer;
 };
 `}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall&renderer='+mode);
 await p.waitForFunction(()=>window.scene!==undefined);
 const {default:routes}=await import('../../src/app/debug-routes.js');
 await p.evaluate(r=>window.scene(r),routes[15]);
 await p.waitForTimeout(600);
 for(const z of [1,1.5,2]){
  const renderer=await p.evaluate(z=>window.pose(z),z);
  console.log(mode,z,renderer);
  if(mode==='canvas')assert.equal(renderer,'canvas');
  assert.equal(await p.locator('#zoom').textContent(),z+'×');
  await p.waitForTimeout(100);
  await p.screenshot({path:'output/mobile/'+mode+z+'.png'});
 }
 console.log(mode,await p.evaluate(async()=>{
  const times=[];let last=0;
  for(let i=0;i<480;i++){
   const t=await new Promise(requestAnimationFrame);
   if(last)times.push(t-last);last=t;window.pose(1.5);
  }
  return {fps:Math.round(times.length*1000/times.reduce((a,b)=>a+b)),renderer:document.querySelector('#game').dataset.renderer};
 }));
 await p.close();
 }
}finally{await browser.close();server.close()}
