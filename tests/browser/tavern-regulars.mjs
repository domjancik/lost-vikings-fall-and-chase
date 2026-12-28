import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {readManifest,rewriteModule} from '../../tools/build/manifest.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const mode=process.argv[2]||'after';
if(!['after','motion','original','handoff'].includes(mode))throw Error('Use after, motion, original or handoff');
const out='output/regulars/'+(process.argv[3]||mode);
fs.mkdirSync(out,{recursive:true});
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 if(mode==='original'){
  const mapping=new Map((await readManifest()).modules.map(m=>[m.source,m.output]));
  const path='src/levels/chair/home.js';
  const old=rewriteModule(execFileSync('git',['show','6dfdc8c:'+path],{encoding:'utf8'}),path,mapping);
  await p.route('**/chair-home.js*',r=>r.fulfill({contentType:'text/javascript',body:old}));
  await p.route('**/patrons-native.png*',r=>r.fulfill({path:'assets/alehall135/patrons-native.png'}));
 }
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('function loop(now){','function loop(now){return;')+`
 window.shot=async(z,x,t)=>{
  zoom=z;cameraTime=0;
  if(${process.argv.includes('--unlit')}) (await import('./sprite-light.js')).settings.strength=0;
  if(t<0){
   s=(await seekStage(11,-t)).state;
   const pos=cameraTarget({...s.heroes[0],x,y:760},viewportSize(canvas.clientWidth,canvas.clientHeight,z),cameraBounds(viewport));
   cameraX=pos.x;cameraY=pos.y;syncHeroArt();
  }
  else if(x===0){const c=await seekStage(20,172.3);s=c.state;round=20;document.querySelector("#rounds").textContent="16/16 · "+s.level.name;syncHeroArt()}
  else{
   s.time=t;s.machine.dialogue=null;
   const view=viewportSize(canvas.clientWidth,canvas.clientHeight,z);
   const pos=cameraTarget({...s.heroes[0],x,y:760},view,cameraBounds(view));cameraX=pos.x;cameraY=pos.y;
  }
  draw();
 };
 advanceLevelTransitions(ENTRY_DURATION);draw();
 `}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?relief=alehall');
 await p.waitForLoadState('networkidle');
 if(mode==='handoff'){
  await p.setViewportSize({width:844,height:390});
  for(let i=0;i<15;i++){
   await p.evaluate(t=>window.shot(1.5,1000,-t),2.35+i/12);
   await p.screenshot({path:out+'/'+String(i).padStart(2,'0')+'.png'});
  }
 }else if(mode==='motion'){
  await p.setViewportSize({width:844,height:390});
  for(const [name,x,start,count] of [['tavern',1000,1.85,24],['practice',1440,7,36]]){
   for(let i=0;i<count;i++){
    await p.evaluate(([x,t])=>window.shot(1.5,x,-t),[x,start+i/12]);
    await p.screenshot({path:out+'/'+name+String(i).padStart(2,'0')+'.png',clip:{x:225,y:118,width:390,height:114}});
   }
  }
 }else for(const z of [1,2,1.5]){
  await p.setViewportSize(z===1.5?{width:844,height:390}:{width:1280,height:720});
  for(const x of mode==='original'?[0]:[440,1000,1480,0]){

   await p.evaluate(([z,x])=>window.shot(z,x,2.1),[z,x]);
   await p.waitForLoadState('networkidle');
   await p.evaluate(([z,x])=>window.shot(z,x,2.1),[z,x]);
   await p.screenshot({path:out+'/'+z+'-'+x+'.png'});
  }
  await p.reload({waitUntil:'networkidle'});
 }
 if(errors.length)throw Error(errors.join(','));
}finally{await browser.close();server.close()}
