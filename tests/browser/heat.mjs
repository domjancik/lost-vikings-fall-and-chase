import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {runMomentumRoute} from '../routes/momentum-route.js';
import {simulateFreightRoute} from '../routes/freight-route109.js';
import {chairRun} from '../routes/chair.js';
import {reviewNavigate} from './review-skin.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');

const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const {commands,milestones}=chairRun();
const home=commands.slice(0,milestones.find(m=>m.name==='home').frame);
const momentum=[];let launch;
runMomentumRoute(120,(s,input)=>{
 momentum.push({id:s.active,...input});
 if(!launch&&s.machine.fireClock>=3.02)launch=momentum.length;
});
const burner=simulateFreightRoute().commands.flatMap(({frames,...input})=>Array(frames).fill(input));
const routes={return:home,banquet:commands.slice(0,11*120),burner:burner.slice(0,9000),furnace:momentum.slice(0,launch)};
const scenes=[
 // Name, campaign ID, camera focus, time, machine overrides and a fireball.
 ['hearth',11,1150,620],['wick',11,1850,630],
 ['lamps',10,350,600],['furnace',2,2340,418],
 ['burner',7,2390,330],
 ['lantern',19,1502,520],['chandelier',20,460,972,1],['ice',20,460,972,9],
 ['banquet',20,2298,1160,11],
 ['drop',10,350,600],['return',20,2150,-580],
 ['pub',0,330,420],['candles',3,330,380],['forge',5,1060,440,3,{dragonShotAt:2.9},[1120,586]],
 ['oven',6,1050,470,3,{ovenMode:1},[848,586]],['magic',7,650,450]
];
try{
 for(const zoom of process.argv.length>2?process.argv.slice(2).map(Number):[1,2,1.5]){
  const dir='output/heat/'+zoom+'/';fs.mkdirSync(dir,{recursive:true});
  const p=await browser.newPage(zoom===1.5?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  // Hold the simulation and all non-thermal animation at the same instant.
  await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
   .replace('function loop(now){','function loop(now){if(window.frozen)return;')
   .replace('const camera=cameraAxis(cameraX,0,right),vertical=cameraAxis(cameraY,top,bottom);',
    'const camera=cameraAxis(window.focusX-viewWidth/2,0,right),vertical=cameraAxis(window.focusY-sceneHeight/2,top,bottom);cameraX=camera;cameraY=vertical;')
   +`\nwindow.frozen=true;window.focusX=320;window.focusY=450;
    window.scene=(route,name,campaign,n,x,y,t=3,m={},ball)=>{
     loadLevel(campaign,n);advanceLevelTransitions(ENTRY_DURATION);
     window.focusX=x;window.focusY=y;
     if(route){
      window.playInputs=batch=>{for(const {id,...input} of batch){s.active=id;step(s,input,SIM_STEP)}};
      window.playInputs(route.slice(0,-60));
     }
     else{s.time=t;Object.assign(s.machine,m)}
     if(ball)s.shots.push({x:ball[0],y:ball[1],v:-240,kind:'fire'});
     if(n===10&&campaign==='fall'){
      for(let i=0;i<1200;i++){
       step(s,{},SIM_STEP);
       if(name==='lamps'&&i===239)break;
       if(name==='drop'&&s.machine.globe.made===0&&s.machine.globe.phaseTime>1.22)break;
      }
     }
     draw();
    };
    window.advance=batch=>{window.playInputs(batch);draw();return s.shots.filter(p=>p.kind==='fire').length};
    let saved;
    window.shutOff=()=>{
     saved={safety:s.machine.safety,shots:s.shots};
     s.machine.safety=true;s.shots=[];return window.frame(false);
    };
    window.relight=()=>{s.machine.safety=saved.safety;s.shots=saved.shots};
    window.frame=(disable,dt=0)=>{
     window.noHeat=disable;window.dt=dt;window.plumes=[];draw();
     return window.plumes;
    };`}));
  await p.route('**/heat.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/heat.js','utf8')
   .replace(' const t=c.getTransform',' if(window.noHeat)return null;time+=window.dt||0;const t=c.getTransform')
   .replace(' const {region:r,strips}', ' window.plumes?.push([x,base,width,height]);const {region:r,strips}')}));
  await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
  await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/');
  await p.waitForFunction(()=>window.scene!==undefined,null,{timeout:6000});
  for(const [name,...args] of scenes){
   const route=routes[name];
   await p.evaluate(([route,name,campaign,args])=>window.scene(route,name,campaign,...args),[route,name,['pub','candles','forge','oven','magic'].includes(name)?'arcade':'fall',args]);

   await p.waitForFunction(()=>{window.frame(false);const d=document.querySelector('#game').dataset;return JSON.parse(d.heroArt).ready&&(d.campaign==='arcade'?d.parallax&&JSON.parse(d.parallax).every(l=>l.ready)&&JSON.parse(d.backgroundEffects).ready:d.cycleArt&&JSON.parse(d.cycleArt).ready)});
   if(route){
    if(name!=='return')await p.screenshot({path:dir+name+'-approach.png'});
    const shots=await p.evaluate(batch=>window.advance(batch),route.slice(-60));
    if(name==='burner'||name==='furnace')assert.ok(shots,name);
   }
   const stats=await p.evaluate(()=>{
    const c=document.querySelector('#game'),ctx=c.getContext('2d');
    const sample=()=>new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer);
    window.frame(true);const cold=sample();const plumes=window.frame(false);const hot=sample();
    window.frame(false,.33);const later=sample();window.frame(false);const replay=sample();
    let delta=0,motion=0,unstable=0;
    for(let j=0;j<cold.length;j++){delta+=hot[j]!==cold[j];motion+=hot[j]!==later[j];unstable+=hot[j]!==replay[j]}
    return {plumes:plumes.length,centers:plumes.map(p=>p[0]),delta,motion,unstable};
   });
   const {centers,...report}=stats;
   console.log(zoom,name,report);
   if(name==='ice')assert.ok(!centers.includes(300));
   if(name==='chandelier')assert.ok(centers.includes(300));
   if(name==='drop')assert.ok(centers.some(x=>x>350&&x<470));
   if(name==='burner'||name==='furnace'){
    const cold=await p.evaluate(()=>window.shutOff());
    assert.deepEqual(cold,[]);
    await p.evaluate(()=>window.relight());
   }
   assert.ok(stats.plumes&&stats.delta&&stats.motion,name);assert.equal(stats.unstable,0,name);
   for(const [tag,off,dt] of [['before',true,0],['after',false,0],['next',false,.33]]){
    await p.evaluate(([off,dt])=>window.frame(off,dt),[off,dt]);
    await p.screenshot({path:dir+name+'-'+tag+'.png'});
   }
   if(route&&name!=='return'){
    const all=name==='banquet'?commands:name==='burner'?burner:momentum;
    await p.evaluate(batch=>window.advance(batch),all.slice(route.length,route.length+60));
    await p.screenshot({path:dir+name+'-aftermath.png'});
   }
  }
  assert.deepEqual(errors,[]);await p.close();
 }
}finally{await browser.close();server.close();}
