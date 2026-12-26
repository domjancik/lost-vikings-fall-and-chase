import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';
import {PNG} from 'pngjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const dir='output/night-relief/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
// Reproduce the production hostname prefix without sending requests off the machine.
const origin='http://vikings.localhost:'+server.address().port+'/';
try{
 for(const [room,x,y] of [['nightshift',1502,480],['freight',2270,360],['sewer',280,725],['clockwork',250,765],['clockwork',3090,476]])
 for(const zoom of [2,1,1.5]){
  const errors=[];
  const p=await browser.newPage(zoom===1.5?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1404,height:790}});
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addInitScript(z=>localStorage.setItem('last-call-zoom',z),String(zoom));
  await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
   .replace('function loop(now){','function loop(now){if(window.frozen)return;')
   .replace('const camera=cameraAxis(cameraX,0,right),vertical=cameraAxis(cameraY,top,bottom);',
   'const camera=cameraAxis(window.focusX-viewWidth/2,0,right),vertical=cameraAxis(window.focusY-sceneHeight/2,top,bottom);cameraX=camera;cameraY=vertical;')
   +`
    window.frozen=true;
    if(s.level.mechanic==='clockwork')s.machine.exitLatched=${x===3090};
    window.focusX=${x};window.focusY=${y};
    advanceLevelTransitions(ENTRY_DURATION);
    if(s.level.mechanic==='sewer'){
     for(let i=0;i<920;i++)step(s,{},SIM_STEP);
     s.heroes[0].inventory[0]='inspectionLamp';s.machine.lamp.lit=true;
    }
    const [start,floor]=({sewer:[230,760],freight:[2110,360],clockwork:[130,800],nightshift:[0,0]})[s.level.mechanic];
    s.heroes.forEach((h,i)=>{
     if(!floor)return;
     const x=start+i*(floor===360?150:64),y=floor-44;
     Object.assign(h,{x,y,prevX:x,prevY:y,ground:true,face:1});
    });
    window.capture=(shot)=>{
     if(s.level.mechanic==='freight')s.shots=shot?[{kind:'fire',enemy:true,x:shot,y:336,v:-240,life:3}]:[];
     draw();return surface.toDataURL();
    };
    draw();
   `}));
  await reviewNavigate(p,origin+'?relief='+room);
  await p.waitForFunction(()=>{window.capture();const d=document.querySelector('#game').dataset;return !document.querySelector('#light-trial').disabled&&JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready},null,{timeout:12000});
  assert.deepEqual(await p.locator('#light-panel input').evaluateAll(els=>els.map(e=>+e.value)),[100,22,200,15]);
  const cam=await p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.camera));
  const frames=[];
  for(const shot of room==='freight'?[0,2320,2170,2050,0]:[0]){
   const pair=[];
   for(const on of [false,true]){
    await p.keyboard.press('l');
    assert.equal(await p.locator('#light-trial').getAttribute('aria-pressed'),String(on));
    const data=Buffer.from((await p.evaluate(n=>window.capture(n),shot)).split(',')[1],'base64');
    fs.writeFileSync(dir+[x===3090?'clock-gate':room,zoom,shot,+on].join('-')+'.png',data);
    pair.push(PNG.sync.read(data));
   }
   const [a,b]=pair;
   function pixels(x1,y1,x2,y2){
    let n=0;
    for(let i=0;i<a.data.length;i+=4){
     const x=cam.x+2*((i/4)%a.width),y=cam.y+2*Math.floor(i/4/a.width);
     if(x>=x1&&x<x2&&y>=y1&&y<y2&&a.data.readUInt32BE(i)!==b.data.readUInt32BE(i))n++;
    }
    return n;
   }
   const changed=pixels(-1000,-1000,4000,2000);
   const actors=[2110,2260,2410].map(cx=>pixels(cx-20,292,cx+20,360));
   const floor=pixels(shot-96,360,shot+96,420);
   console.log(room,zoom,shot,changed,actors,floor);
   if(room==='clockwork'&&x===250||room==='freight'&&!shot)assert.equal(changed,0,room+' scenery spill');
   else assert.ok(changed>0,room);
   if(shot)assert.ok(floor>0);
   frames.push({actors,b});
  }
  if(room==='freight'){
   const [base,right,mid,left,end]=frames;
   assert.ok(base.b.data.equals(end.b.data));
   for(const [i,near,far] of [[0,left,right],[1,mid,left],[2,right,left]])
    assert.ok(near.actors[i]>far.actors[i],'moving light '+i);
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }
}finally{await browser.close();server.close()}
