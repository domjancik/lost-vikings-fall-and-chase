import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const series=process.env.HEADLAND_SERIES||'';
if(!/^[a-z0-9_-]*$/i.test(series))throw Error('Expected a capture label');
const dir='output/headland/'+(series?series+'/':'');
const sequence=process.argv.includes('--sequence');
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
// Reproduce the production hostname prefix without sending requests off the machine.
const origin='http://vikings.localhost:'+server.address().port+'/';

import {simulateFreightRoute} from '../routes/freight-route109.js';
import {runClockworkRoute} from '../routes/clockwork-route.js';
import {simulateSewerRoute} from '../routes/sewer-route125.js';
import {nightRun} from '../routes/nightshift.js';

import {simulateAlehallRoute} from '../routes/alehall135-route.js';
import {simulateOrbitRoute} from '../routes/orbit-route113.js';
import {simulateLodeRoute} from '../routes/lode-route123.js';
import {simulateObservatoryRoute} from '../routes/observatory.js';
import {runWardenRoute} from '../routes/warden-route.js';
import {runMomentumRoute} from '../routes/momentum-route.js';
import {chairRun} from '../routes/chair.js';

import {runWaterRoute} from '../routes/water-route.js';
// Exercise the actual built renderer on a native 80px cell. Compare every
// phase to the dry chamber so moving pixels cannot leak onto brass or pipes.
async function checkGlass(p){
 const result=await p.evaluate(async()=>{
  const {headland,worksReady}=await import('/headland.js');
  for(let i=0;i<180&&!worksReady();i++)await new Promise(requestAnimationFrame);
  if(!worksReady())throw Error('Missing jacket');
  const layer=document.createElement('canvas');
  layer.width=layer.height=80;
  const c=layer.getContext('2d',{willReadFrequently:true});
  c.imageSmoothingEnabled=false;c.setTransform(.5,0,0,.5,40-1068,80-270);
  function render(frame,drainPose){
   c.clearRect(2056,380,160,160);
   headland(c,{time:frame/12,level:{mechanic:'water',exit:{x:2400,y:540}},machine:{drainPose}});
   return new Uint32Array(c.getImageData(0,0,80,80).data.buffer);
  }
  const dry=render(0,0),wet=render(0,1),moving=new Set();
  let leaks=0;
  for(let f=0;f<36;f++){
   for(const fill of [0,.25,.5,.75,1]){
    const pixels=render(f,fill);
    pixels.forEach((pixel,i)=>{
     const x=i%80,y=Math.floor(i/80);
     const pad=y===37?2:y===56?3:y===38||y===55?1:0;
     if(pixel!==dry[i]&&(!fill||y<37||y>56||x<35+pad||x>45-pad))leaks++;
     if(fill===1&&pixel!==wet[i])moving.add(i);
    });
   }
  }
  return {leaks,moving:moving.size};
 });
 console.log('glass',result);
 assert.equal(result.leaks,0);
 assert.ok(result.moving>150);
}
try{
 const clockwork=[],sewer=[];
 runClockworkRoute(120,(s,input)=>clockwork.push({id:s.active,...input}));
 simulateSewerRoute(120,(s,input)=>sewer.push({id:s.active,slot:s.heroes[s.active].itemSlot,...input}));
 const freight=simulateFreightRoute().commands.flatMap(({frames,...c})=>Array(frames).fill(c));
 const expand=r=>r.commands.flatMap(({frames,...c})=>Array(frames).fill(c));
 const replay=run=>{
  const commands=[];
  run(120,(s,input)=>commands.push({id:s.active,...input}));
  return commands;
 };
 const routes={momentum:replay(runMomentumRoute),warden:replay(runWardenRoute),alehall:expand(simulateAlehallRoute()),
  orbit:expand(simulateOrbitRoute()),lode:simulateLodeRoute().commands,observatory:simulateObservatoryRoute().commands,
  chair:chairRun().commands,freight,clockwork,sewer,nightshift:nightRun().commands};

 const mobile=process.argv.includes('--mobile');
 const p=await browser.newPage(mobile?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1120,height:576}});
 await p.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(image.src?.includes('headland/works.png')&&args.length===8){
    const {a,b,c,d}=this.getTransform();
    (window.worksDraws??=[]).push({asset:'assets/headland/works.png',crop:args.slice(0,4),
     dest:[Math.round(Math.hypot(a,b)*args[6]),Math.round(Math.hypot(c,d)*args[7])],smoothing:this.imageSmoothingEnabled});
   }
   return draw.call(this,image,...args);
  };
 });
 const errors=[];
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
 .replace('function loop(now){','function loop(now){return;')+`
 window.start=(z,id)=>{zoom=z;document.querySelector("#zoom").textContent=z+"×";loadLevel('fall',id);advanceLevelTransitions(ENTRY_DURATION);draw()};
 window.ready=()=>{draw();return JSON.parse(canvas.dataset.cycleArt||'{}').ready&&JSON.parse(canvas.dataset.heroArt).ready};
 window.field=()=>{cameraTime=0;cameraX=1120-surface.width;cameraY=674-surface.height;draw()};
 window.glass=(t,fill)=>{
  s.time=t;
  if(s.level.mechanic==='water')s.machine.drainPose=fill;
  window.inspect(...(s.level.mechanic==='water'?[2136,474]:[552,1194]));
 };
 window.inspect=(x,y)=>{cameraTime=0;cameraX=x-surface.width;cameraY=y-surface.height;draw()};
 window.finish=({commands,water})=>{
  if(water) Object.assign(s,water);
  else for(const {id,slot,...input} of commands){s.active=id;if(slot!==undefined)s.heroes[id].itemSlot=slot;step(s,input,SIM_STEP)}
  if(!s.won)throw Error('Unfinished '+s.level.mechanic);
  const target=cameraTarget(s.heroes[s.active],viewportSize(canvas.clientWidth,canvas.clientHeight,zoom),s.level);
  cameraX=target.x;cameraY=target.y;cameraTime=0;beginPortalTransit(performance.now());
  return completion.method.kind;
 };
 window.walkThrough=()=>{
  const events=[];
  for(let i=0;i<186;i++){
   advanceLevelTransitions(1/60);
   if(i%4===0||i===102)draw();
   updatePortalTransit(performance.now());
   const next=[round,arrival?.phase||completion?.phase||'idle'].join('/');
   if(events.at(-1)!==next)events.push(next);
  }
  return events;
 };
 window.frame=t=>{
  window.worksDraws=[];const trip=arrival||completion;trip.elapsed=t;draw();updatePortalTransit(performance.now());return round;
 };
 `}));
 await reviewNavigate(p,origin+'?relief=momentum');
 if(process.argv.includes('--glass'))await checkGlass(p);
 const ids=[11,10,4,2,3,7,5,8,9,13];
 for(const z of mobile?(process.argv.includes('--all-zooms')?[1,1.5,2]:[1.5]):[1,2]){
  for(const [i,room] of ['alehall','sewer','water','momentum','clockwork','freight','warden','orbit','lode'].entries()){
   const selected=process.argv.slice(2).filter(a=>!a.startsWith('--'));
   if(selected.length&&!selected.includes(room))continue;
   console.log(z,room);
   await p.evaluate(a=>window.start(...a),[z,ids[i]]);
   await p.waitForFunction(()=>window.ready(),null,{timeout:9000});
   if(process.argv.includes('--glass')){
    assert.ok(['water','lode'].includes(room));
    for(const [time,fill] of (room==='water'?[[0,0],[.5,.5]]:[]).concat([[1,1],[1.5,1]])){
     await p.evaluate(a=>window.glass(...a),[time,fill]);
     await p.screenshot({path:dir+room+'-'+z+'-glass-'+time+'.png'});
    }
    continue;
   }
   if(room==='lode'&&mobile){
    const gap=await p.evaluate(()=>{
     const canvas=document.querySelector('#game'),box=canvas.getBoundingClientRect();
     const cam=JSON.parse(canvas.dataset.camera);
     const feet=Math.max(...JSON.parse(canvas.dataset.heroes).map(h=>h.y+44));
     return document.querySelector('.movement-pad').getBoundingClientRect().top-
      (box.top+(feet-cam.y)*box.height/cam.height);
    });
    assert.ok(gap>=4,'Lode crew must clear the movement pad by at least 4px, got '+gap);
   }
   const snap=async(t,label)=>{const round=await p.evaluate(t=>window.frame(t),t);await p.screenshot({path:dir+room+'-'+z+'-'+label+'.png'});return round};
   if(sequence){
    await p.screenshot({path:dir+room+'-'+z+'-spawn.png'});
   }
   if(room==='clockwork'||room==='momentum'){
    await p.evaluate(x=>window.inspect(...x),room==='clockwork'?[1760,940]:[3070,380]);
    await p.screenshot({path:dir+room+'-race-'+z+'.png'});
   }
   if(room==='orbit'){
    await p.evaluate(()=>window.field());
    await p.screenshot({path:dir+'sorting-'+z+'.png'});
   }
   const kind=await p.evaluate(arg=>window.finish(arg),{commands:routes[room],water:i===2?runWaterRoute().s:null});
   if(room==='lode')await snap(.02,'aperture');
   if(process.argv.includes('--motion')&&i<8){
    const events=await p.evaluate(()=>window.walkThrough());
    assert.deepEqual(events,[ids[i]+'/exit',ids[i+1]+'/entry',ids[i+1]+'/idle']);
    console.log('motion',events);
    continue;
   }
   await snap(.4,'out');
   if(i>=2&&i<8){
    const draws=await p.evaluate(()=>window.worksDraws);
    assert.ok(draws.length);
    for(const d of draws){assert.deepEqual(d.dest,d.crop.slice(2));assert.equal(d.smoothing,false)}
    fs.writeFileSync(dir+room+'-'+z+'-out.json',JSON.stringify(draws));
   }
   if(sequence&&i>=2&&i<8){
    for(const t of [.56,1.14,1.4])await snap(t,'exit'+t);
   }else if(i===4||i===6)await snap(1.16,'lift');
   if(i===8){assert.equal(kind,'portal');continue}
   assert.equal(await p.evaluate(()=>window.frame(1.71)),ids[i+1]);
   await p.waitForFunction(()=>window.ready(),null,{timeout:9000});
   if(sequence&&i>=2)for(const t of [.19,.38])await snap(t,'entry'+t);
   await snap(.68,'in');
   if(sequence&&i>=2)await snap(1.16,'settle');
  }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
