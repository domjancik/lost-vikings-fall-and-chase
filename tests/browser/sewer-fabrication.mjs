import {execFileSync} from 'node:child_process';
import {readManifest,validateManifest,rewriteModule} from '../../tools/build/manifest.mjs';
import {reviewNavigate} from './review-skin.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright'),errors=[];
fs.mkdirSync('output/fabrication',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const phone=process.argv.includes("--phone");
const server=await createDevServer({built:true});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
 page.setDefaultTimeout(25000);
 page.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(String(e));});
 const baseline=process.argv.includes('--baseline');
 const exitBaseline=process.argv.includes('--exit-baseline');
 const previous=process.argv.includes('--previous');
 if(baseline||previous||exitBaseline){
  const entries=validateManifest(await readManifest());
  const mapping=new Map(entries.map(a=>[a.source,a.output]));
  for(const f of entries.filter(a=>a.source.startsWith('src/levels/sewer/')&&a.kind==='module')){
   const source=execFileSync('git',['show',(exitBaseline?'5804814:':previous?'5b9b138:':'53757b3:')+f.source],{encoding:'utf8'});
   await page.route('**/'+f.output+'*',route=>route.fulfill({contentType:'text/javascript',body:rewriteModule(source,f.source,mapping)}));
  }
 }
 const zoom=Number(process.argv[2]||1.5);
 await page.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="10"]').click();
 const prefix='output/fabrication/'+(exitBaseline?'exitPrior':previous?'prior':baseline?'A':'B')+(phone?'mobile':'desktop')+'-'+zoom;
 if(!baseline){
  await page.evaluate(previous=>{
   const game=document.querySelector('#game'),strip=document.createElement('canvas');
   strip.width=960;strip.height=680;
   const ctx=strip.getContext('2d');
   const frames=previous?[[.07,.12,.16,.21],[.02,.05,.09,.13]]:[[.09,.18,.26,.38,.45],[.03,.08,.16,.22,.26]];
   const rows=[['settle',frames[0],328],['hop',[.02,.10,.20],328], [previous?'run':'crouch',frames[1],418],['vault',[.008,.04,.08],418],['make',[.76,.85,.94,1.03,1.12,1.21,1.30,1.38],450]];
   function capture(){
    const g=JSON.parse(game.dataset.puzzle).machine.globe,cam=JSON.parse(game.dataset.camera);
    if(g.phase==='gone')return;
    if(g.made===3&&g.phase==='run'){
     const i=Math.min(7,Math.floor((g.x-578)/11));
     ctx.drawImage(game,570-cam.x,652-cam.y,120,120,i*120,560,120,120);
    }
    rows.forEach(([phase,times,x],i)=>{
     if(g.phase!==phase||g.made>0)return;
     const y=i===4?460:652,h=i===4?320:120;
     times.forEach((t,j)=>{
      if(t>g.phaseTime)return;
      times[j]=Infinity;
      ctx.drawImage(game,x-60-cam.x,y-cam.y,120,h,120*(j+(i%2?5:0)),120*Math.floor(i/2),120,h);
     });
    });
    requestAnimationFrame(capture);
   }
   window.motionStrip=strip;requestAnimationFrame(capture);
  },previous);
 }
 async function phase(name,t){
  await page.waitForFunction(([name,t])=>{
   const g=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
   return g.phase===name&&g.phaseTime>t;
  },[name,t]);
  await page.screenshot({path:prefix+'-'+name+'.png'});
 }
 await phase('run',.01);
 if(!baseline)await phase('vault',.17);
 for(const [n,label] of ['lamp','oil','lens'].entries()){
  if(!baseline){
   await page.waitForFunction(n=>{
    const g=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
    return g.phase==='make'&&g.made===n&&g.phaseTime>.14;
   },n);
   await page.screenshot({path:prefix+'-'+label+'-assembling.png'});
  }
  await page.waitForFunction(n=>{
   const orb=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
   return orb.phase==='make'&&orb.made===n&&orb.phaseTime>.46;
  },n);
  const state=await page.locator('#game').evaluate(c=>({pose:JSON.parse(c.dataset.cycleArt).contacts.find(a=>a.kind==='creation-globe').work,zoom:JSON.parse(c.dataset.camera).zoom}));
  assert.equal(state.zoom,zoom);assert.equal(state.pose.n,n);
  await page.screenshot({path:prefix+'-'+label+'.png'});
  if(!baseline&&n===0){
   const pos=()=>page.locator('#game').evaluate(c=>JSON.parse(c.dataset.heroes)[0].x);
   const x=await pos();
   await page.keyboard.down('ArrowRight');
   await page.waitForFunction(x=>JSON.parse(document.querySelector('#game').dataset.heroes)[0].x>x+6,x,{timeout:1600});
   await page.keyboard.up('ArrowRight');
  }
  if(!baseline){
   await page.waitForFunction(n=>{
    const g=JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe;
    return g.made===n&&g.phaseTime>1.05;
   },n);
   await page.screenshot({path:prefix+'-'+label+'-released.png'});
  }
 }
 if(!baseline){await phase('escape',.23);await phase('detach',.24);}
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.puzzle).machine.globe.phase==='gone');
 await page.screenshot({path:prefix+'-ready.png'});
 if(!baseline)fs.writeFileSync(prefix+'-motion.png',Buffer.from(await page.evaluate(()=>window.motionStrip.toDataURL().split(',')[1]),'base64'));
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
