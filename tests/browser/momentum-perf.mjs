import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer();
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const origin='http://localhost:'+server.address().port+'/';
const game=fs.readFileSync('src/app/game.js','utf8')
 .replace('function loop(now){','function loop(now){return;')
 .replace('const camera=cameraAxis(cameraX,0,right),vertical=cameraAxis(cameraY,top,bottom);',
 'const camera=cameraAxis(window.focusX-viewWidth/2,0,right),vertical=cameraAxis(window.focusY-sceneHeight/2,top,bottom);cameraX=camera;cameraY=vertical;');
import {execFileSync} from 'node:child_process';
// Keep the measured scene fixed while alternating pre-fix and current modules.
// One presentation readback per 12 draws. Timings exclude simulation and vsync.
// --profile isolates the individual passes in the unoptimized renderer.
fs.mkdirSync('output/night-relief',{recursive:true});
const file='src/levels/momentum/render.js';
const old=execFileSync('git',['show','191774f:'+file],{encoding:'utf8'});
const variants=process.argv.includes('--profile')?
 {old,noRails:old.replace("of ['upper','lower']","of []"),noLaser:old.replace("for(let y=242;y<508","for(let y=242;y<242"),noHeat:old.replaceAll('drawHeat(ctx','void(ctx'),noFilter:old.replaceAll('ctx.filter=', 'void ')}:
 {old,current:fs.readFileSync(file,'utf8')};
const pages={};
try{
 for(const [name,body] of Object.entries(variants)){
  const p=pages[name]=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  p.on('pageerror',e=>console.error(e.message));
  if(name!=='current')for(const module of ['sprite-light','terrain-render','connection-render']){
   const code=execFileSync('git',['show','191774f:src/render/'+module+'.js'],{encoding:'utf8'});
   await p.route('**/render/'+module+'.js*',r=>r.fulfill({contentType:'text/javascript',body:code}));
  }
  await p.route('**/levels/momentum/render.js*',r=>r.fulfill({contentType:'text/javascript',body}));
  await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:game+`
   advanceLevelTransitions(ENTRY_DURATION);
   const m=s.machine;
   window.frame=(i,scene='live')=>{
    window.focusX=scene==='rail'?1210:2210+i*1.5;
    window.focusY=scene==='rail'?860:430;
    s.time=32+i/60;
    m.highReached=scene!=='rail';m.clock=scene==='live'?3.23+i/60:scene==='charge'?2.64:1;
    m.fireClock=scene==='live'?2.81+i/60:0;
    Object.assign(m.ball,{mode:'caught',x:1800,y:664});
    Object.assign(s.heroes[0],{x:window.focusX,y:scene==='rail'?716:464,ground:true});
    s.shots=scene==='live'?[{kind:'fire',x:2428-i*220/60,y:454,v:-220,age:i/60}]:[];
    draw();
   };
   window.frame(0);`}));
  await reviewNavigate(p,origin+'?relief=momentum');
  await p.waitForFunction(()=>{window.frame(0);const d=document.querySelector('#game').dataset;return !document.querySelector('#light-trial').disabled&&JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready});
  await p.evaluate(async()=>{
   const {setLighting}=await import('/src/render/sprite-light.js');
   window.batch=(scene,lit,n)=>{
    setLighting(lit);
    const t=performance.now();
    for(let i=0;i<12;i++)window.frame((i+n*5)%40,scene);
    document.querySelector('#game').getContext('2d').getImageData(0,0,1,1);
    return (performance.now()-t)/12;
   };
  });
 }
 const order=Object.keys(pages);
 for(const scene of ['off','live'])for(const lit of [false,true]){
  const values=Object.fromEntries(order.map(k=>[k,[]]));
  for(let n=0;n<13;n++){
   for(const k of order){
    const ms=await pages[k].evaluate(args=>window.batch(...args),[scene,lit,n]);
    if(n>=2)values[k].push(ms);
   }
   order.reverse();
  }
  for(const [k,v] of Object.entries(values))console.log(scene,lit,k,v.sort((a,b)=>a-b)[5].toFixed(2),v.at(-1).toFixed(2));
 }
 if(pages.current){
  // Guard the actual work rather than a noisy millisecond threshold.
  const rebuilds=await pages.current.evaluate(async()=>{
   const {setLighting}=await import('/src/render/sprite-light.js');
   const proto=CanvasRenderingContext2D.prototype,clear=proto.clearRect;
   let count=0;
   proto.clearRect=function(...args){
    if(this.canvas.width===1700&&this.canvas.height===640)count++;
    return clear.apply(this,args);
   };
   try{
    setLighting(true);
    for(let i=0;i<40;i++)window.frame(i,'live');
    return count;
   }finally{proto.clearRect=clear}
  });
  assert.equal(rebuilds,0,'Distant hazard lights rebuilt the full rail');
  const captures=async page=>page.evaluate(async()=>{
   const {setLighting}=await import('/src/render/sprite-light.js'),images=[];
   for(const z of [1,1.5,2]){
    for(let attempt=0;attempt<3&&JSON.parse(document.querySelector('#game').dataset.camera).zoom!==z;attempt++){document.querySelector('#zoom').click();window.frame(0)}
    if(JSON.parse(document.querySelector('#game').dataset.camera).zoom!==z)throw Error('Zoom did not change');
    for(const lit of [false,true])for(const scene of ['rail','off','charge','live']){
     setLighting(lit);
     for(const i of [0,17,39]){window.frame(i,scene);images.push(document.querySelector('#game').toDataURL())}
    }
   }
   return images;
  });
  const a=await captures(pages.old),b=await captures(pages.current);
  for(const i of [0,22,46,70]){
   for(const [key,images] of [['old',a],['current',b]])fs.writeFileSync('output/night-relief/dragon-'+key+i+'.png',Buffer.from(images[i].split(',')[1],'base64'));
  }
  assert.deepEqual(a.flatMap((x,i)=>x===b[i]?[]:[i]),[]);
  console.log(a.length,'exact frames');
 }
}finally{await browser.close();server.close()}
