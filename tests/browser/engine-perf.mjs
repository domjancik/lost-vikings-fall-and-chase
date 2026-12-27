import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {simulateFreightRoute} from '../routes/freight-route109.js';
import {simulateOrbitRoute} from '../routes/orbit-route113.js';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer();
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const origin='http://localhost:'+server.address().port+'/';
const old='38a6758';
const baseline=new Map();
for(const file of execFileSync('git',['diff','--name-only',old,'--','src'],{encoding:'utf8'}).trim().split(/\r?\n/)){
 if(!file.endsWith('.js')||!execFileSync('git',['ls-tree',old,'--',file]).length)continue;
 baseline.set('/'+file,execFileSync('git',['show',old+':'+file],{encoding:'utf8'}));
}
const mobile=!process.argv.includes('--desktop');
const runResident=process.argv.includes('--resident');
const root='output/engine-perf/';
fs.mkdirSync(root,{recursive:true});
async function setup(room,variant,commands){
 const before=variant==='prior',profiling=variant==='profile';
 const p=await browser.newPage(mobile?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1404,height:790}});
 p.on('pageerror',e=>console.error(e.message));
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',z),mobile?'1.5':'1');
 await p.route('**/src/**/*.js*',route=>{
  const path=new URL(route.request().url()).pathname;
  let body=before&&baseline.get(path);
  if(path==='/src/app/game.js'){
   body=(body||fs.readFileSync(path.slice(1),'utf8'))
    .replaceAll('requestAnimationFrame(loop);','')
    .replace('function consumeGameControls(){','function consumeGameControls(){if(window.input){const input=window.input;window.input=window.second;return input;}')+`
   advanceLevelTransitions(ENTRY_DURATION);
   window.ready=()=>{
    draw();
    return heroesReady()&&!document.querySelector('#light-trial').disabled;
   };
   window.run=(inputs,render)=>{
    const times=[];
    for(let i=0;i<inputs.length;i+=2){
     const a=inputs[i],b=inputs[i+1];
     if(!a)break;
     const t=performance.now();
     if(render){
      window.input=a;window.second=b;
      if(s.active!==a.id)select(a.id);
      cameraTime=t-100;
      last=t;
      accumulator=2*SIM_STEP;
      loop(t);
      times.push(performance.now()-t);
     }else{
      s.active=a.id;step(s,a,SIM_STEP);
      if(b){s.active=b.id;step(s,b,SIM_STEP)}
     }
    }
    return times;
   };
   window.capture=()=>surface.toDataURL();
   window.report=()=>window.frameProfile?.report();
   `;
  }
  return body?route.fulfill({contentType:'text/javascript',body}):route.continue();
 });
 await reviewNavigate(p,origin+'?relief='+room+'&gpu='+(variant==='resident'?'resident':variant==='canvas'?'0':'1')+'&diagnostics=0'+(profiling?'&profile':''));
 await p.waitForFunction(()=>window.ready?.());
 await p.evaluate(async variant=>{
  const m=await import('/src/render/sprite-light.js');
  if(variant==='canvas'){m.setLighting(true);return}
  if(m.prepareGPU)await m.prepareGPU();
  if(m.gpuStatus.backend!=='webgpu')throw Error(m.gpuStatus.error||'no GPU');
 },variant);
 return p;
}
function stats(times){
 const sorted=times.slice().sort((a,b)=>a-b),q=p=>+sorted[Math.ceil(sorted.length*p)-1].toFixed(3);
 return {frames:times.length,median:q(.5),p95:q(.95),p99:q(.99),over16:times.filter(t=>t>16.667).length};
}
try{
 for(const room of ['orbit','freight']){
  const commands=(room==='orbit'?simulateOrbitRoute():simulateFreightRoute()).commands.flatMap(({frames,...c})=>Array(frames).fill(c));
  const names=['prior','canvas','hybrid',...(runResident?['resident']:[])];
  const pages=[],times={},failed=[];
  for(const name of names){
   const page=await setup(room,name,commands);
   pages.push({name,page});times[name]=[];
  }
  let cursor=0;
  for(let n=0;n<5;n++){
   const start=Math.floor((commands.length-240)*n/5),end=start+240;
   const reference={};
   for(const {name,page} of pages){
    await page.evaluate(inputs=>window.run(inputs,false),commands.slice(cursor,start));
    const sample=await page.evaluate(inputs=>window.run(inputs,true),commands.slice(start,end));
    times[name].push(...sample.slice(20));
    const data=await page.evaluate(()=>window.capture());
    if(!reference.image)reference.image=data;
    if(reference.image!==data)failed.push([n,name]);
    fs.writeFileSync(root+room+'-'+name+n+'.png',Buffer.from(data.split(',')[1],'base64'));
   }
   pages.reverse();cursor=end;
  }
  for(const {name,page} of pages){
   const gpu=await page.evaluate(async()=>({...((await import('/src/render/sprite-light.js')).gpuStatus)}));
   console.log(room,name,JSON.stringify(stats(times[name])),JSON.stringify(gpu));
   if(name==='resident')assert.ok(gpu.residentSprites>0);
   await page.close();
  }
  console.log(room,'image differences',JSON.stringify(failed));
  const p=await setup(room,'profile',commands);
  await p.evaluate(inputs=>window.run(inputs,true),commands.slice(0,400));
  console.log(room,'profile',JSON.stringify(await p.evaluate(()=>window.report())));
  await p.close();
  assert.equal(failed.length,0);
 }
}finally{await browser.close();server.close()}
