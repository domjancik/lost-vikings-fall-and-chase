import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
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
fs.mkdirSync('output/night-relief',{recursive:true});
const compare=process.argv.includes('--gpu'),phone=process.argv.includes('--phone');
const rooms=process.argv.slice(2).filter(a=>!a.startsWith('--'));
async function scene(room,x,y,source,gpu=false){
  const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1404,height:790}});
  p.on('pageerror',e=>console.error(e.message));
  await p.addInitScript(()=>localStorage.setItem('last-call-zoom',location.search.includes('phone')?'1.5':'1'));
  if(source==='previous'){
   for(const file of ['render/light-gpu.js','render/sprite-light.js','levels/orbit/raster.js','levels/freight/hardware-render.js','levels/nightshift/light-controls.js']){
    let body=execFileSync('git',['show','09ed8e2:src/'+file],{encoding:'utf8'});
    if(file==='render/sprite-light.js')body+='\nexport function lightingScene(c,room,draw,lights){return withLights(c,room,()=>draw(c),lights)}';
    if(file.endsWith('light-controls.js'))body+='\nexport function updateRendererHUD(){}';
    await p.route('**/src/'+file+'*',r=>r.fulfill({contentType:'text/javascript',body}));
   }
  }else if(source){
   let body=fs.readFileSync(source,'utf8');
   // Pre-optimization modules used the toggle for this nonzero gain check.
   if(!body.includes('lightingActive'))body+='\nexport {lightingEnabled as lightingActive};';
   await p.route('**/sprite-light.js*',r=>r.fulfill({contentType:'text/javascript',body}));
  }
  await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:game+`
    window.focusX=${x};window.focusY=${y};
    advanceLevelTransitions(ENTRY_DURATION);
    const m=s.machine;
    switch(s.level.mechanic){
     case 'nightshift':Object.assign(m,{broken:true,live:true,turn:1,east:true});break;
     case 'warden':
      m.laser={phase:'fire',age:.12,target:{x:1490,y:940}};
      m.waves=[{x:1360,dir:-1,age:.24}];break;
     case 'orbit':Object.assign(m.plates[0],{x:1120,y:674,angle:.42,phase:'orbit',charge:1});break;
     case 'sewer':
      m.introTime=10;s.heroes[0].inventory[0]='inspectionLamp';
      Object.assign(s.heroes[0],{x:2050,y:716,face:1,ground:true});
      m.hatch.open=true;m.hatch.pose=1;m.lamp.lit=true;break;
    }
    window.frame=i=>{
     s.time=10+i/60;
     if(s.level.mechanic==='freight')s.shots=[{kind:'fire',enemy:true,x:1710-i*4,y:480,v:-240,life:3}];
     if(s.level.mechanic==='sewer')s.heroes[0].x=2050+i%80;
     if(s.level.mechanic==='orbit')m.plates[0].angle=.42+i*.01;
     draw();
    };
    window.lightingEnabled=lightingEnabled;
    window.toPNG=()=>surface.toDataURL();
    window.flush=()=>ctx.getImageData(0,0,surface.width,surface.height).data;
    draw();
  `}));
  await reviewNavigate(p,origin+'?relief='+room+(gpu?(process.argv.includes('--resident')?'&gpu=resident':'&gpu=probe'):'')+(phone?'&phone':''));
  await p.waitForFunction(()=>{window.frame(0);const d=document.querySelector('#game').dataset;return !document.querySelector('#light-trial').disabled&&JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready},null,{timeout:12000});

  await p.evaluate(async()=>{
   const {setLighting,settings,gpuStatus}=await import('/src/render/sprite-light.js');
   window.stats=gpuStatus;
   window.runBatch=(enabled,batch)=>{
    setLighting(enabled);
    if(window.lightingEnabled()!==enabled)throw Error('Lighting toggle mismatch');
    const start=performance.now();
    for(let i=0;i<12;i++)window.frame(batch*12+i);
    window.flush();
    return (performance.now()-start)/12;
   };
   window.sampleURL=i=>window.samples(i);
   window.samples=async(image=-1)=>{
    setLighting(true);
    const samples=[];
    for(const [i,strength,fill,heroes,heroFill] of [[0,100,22,200,15],[15,100,22,200,15],[80,100,22,200,15],[30,500,100,300,100],[64,85,0,150,0]]){
     Object.assign(settings,{strength,fill,heroes,heroFill});
     window.frame(i);window.frame(i);
     if(samples.length===image)return window.toPNG()
     samples.push(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',window.flush()))));
    }
    return samples;
   };
   for(let i=0;i<2;i++)window.runBatch(true,i);
  });
  if(gpu)await p.waitForFunction(()=>window.stats.backend==='webgpu'||window.stats.error);
  return p;
}
// RELIEF_BASELINE optionally supplies the older sprite-light.js for a matched
// comparison. Alternate the order of timed batches to reduce scheduling bias.
// Report median milliseconds per draw over 11 batches of 12 real scene draws.
// One readback per batch flushes the native surface. No simulation or vsync.
try{
 for(const [room,x,y] of [['freight',1510,480],['nightshift',1030,1060],['alehall',1166,704],['warden',1590,740],['orbit',1110,674],['sewer',2050,716]]){
  if(rooms.length&&!rooms.includes(room))continue;

  const current=await scene(room,x,y);
  const old=process.env.RELIEF_BASELINE&&await scene(room,x,y,process.env.RELIEF_BASELINE);
  const candidate=compare&&await scene(room,x,y,null,true);
  if(compare){
   const stats=await candidate.evaluate(()=>window.stats);
   console.log(room,stats);
   assert.equal(stats.backend,'webgpu',stats.error);
  }
  const previous=process.argv.includes('--previous')&&await scene(room,x,y,'previous',true);
  const runs=[['off',current],['lit',current]];
  if(compare)runs.push(['gpu',candidate]);
  if(previous)runs.push(['previousGPU',previous]);
  if(old)runs.push(['baseline',old]);
  const results={};
  for(let i=-2;i<11;i++){
   for(const [name,page] of runs){
    const ms=await page.evaluate(([enabled,batch])=>window.runBatch(enabled,batch),[name!=='off',Math.max(0,i)]);
    if(i>=0)(results[name]??=[]).push(ms);
   }
   runs.reverse();
  }
  for(const key of Object.keys(results)){
   const times=results[key].sort((a,b)=>a-b);
   results[key]=+times[5].toFixed(3);
   results[key+'Worst']=+times[10].toFixed(3);
  }
  if(old){
   assert.deepEqual(await current.evaluate(()=>window.samples()),await old.evaluate(()=>window.samples()),room+' lighting drift');
   await old.close();
  }
  if(previous){
   assert.deepEqual(await current.evaluate(()=>window.samples()),await previous.evaluate(()=>window.samples()),room+' old branch drift');
   await previous.close();
  }
  if(candidate){
   const a=await current.evaluate(()=>window.samples()),b=await candidate.evaluate(()=>window.samples());
   const stats=await candidate.evaluate(()=>window.stats);
   results.matches=a.map((v,i)=>v.every((n,k)=>n===b[i][k]));
   if(results.matches.includes(false)){
    for(let i=0;i<5;i++)if(!results.matches[i]){
     const [a,b]=await Promise.all([current,candidate].map(p=>p.evaluate(i=>window.sampleURL(i),i)));
     for(const [key,url] of Object.entries({a,b}))fs.writeFileSync('output/night-relief/'+room+key+i+'.png',Buffer.from(url.split(',')[1],'base64'));
    }
   }
   if(previous)assert.ok(results.matches.every(Boolean),room+' GPU pixel mismatch');
   assert.ok(stats.hits>0&&stats.backend==='webgpu','GPU batch did not run');
   console.log(stats);
   await candidate.close();
  }
  console.log(room,results);
  await current.close();
 }
}finally{await browser.close();server.close()}
