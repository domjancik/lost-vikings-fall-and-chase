import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {nightRun} from '../routes/nightshift.js';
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
 const {commands,milestones}=nightRun();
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
    window.frozen=true;lightControls(s.level.mechanic);
    window.scene=(batch,x,y)=>{
     loadLevel('fall',19);advanceLevelTransitions(ENTRY_DURATION);
     window.focusX=x;window.focusY=y;
     for(const {id,...input} of batch){s.active=id;step(s,input,SIM_STEP)}
     draw();
    };
    window.redraw=draw;
    window.walkTrial=batch=>{
     const start=performance.now();
     for(const {id,...input} of batch){s.active=id;step(s,input,SIM_STEP);draw()}
     return (performance.now()-start)/batch.length;
    };
    window.capture=()=>{draw();return surface.toDataURL()};
   `}));
  await reviewNavigate(p,origin+'?relief=1');
  await p.waitForFunction(()=>document.querySelector('#light-trial')?.disabled===false,null,{timeout:7000});
  for(const [name,x,y] of [['start',228,1200],['press',422,1200],['fuse',780,1210],['motor',1190,1190],['lifting',1640,770],['break',1390,330],['arc',1490,330],['bridge',2220,650],['return',2780,1160]]){
   const frame=milestones.find(m=>m.name===name).frame;
   await p.evaluate(([batch,x,y])=>window.scene(batch,x,y),[commands.slice(0,frame),x,y]);
   await p.waitForFunction(()=>{window.redraw();const d=document.querySelector('#game').dataset;return JSON.parse(d.heroArt).ready&&JSON.parse(d.cycleArt).ready});
   const shots=[];
   for(const on of [false,true]){
    if(zoom===1.5)await p.locator('#light-trial').tap();
    else await p.keyboard.press('l');
    assert.equal(await p.locator('#light-trial').getAttribute('aria-pressed'),String(on));
    const data=Buffer.from((await p.evaluate(()=>window.capture())).split(',')[1],'base64');
    const base=dir+zoom+'-'+name+'-'+Number(on);
    fs.writeFileSync(base+'.png',data);shots.push(PNG.sync.read(data));
    if(on)await p.screenshot({path:base+'-play.png'});
   }
   const [a,b]=shots;
   let pixels=0;
   for(let j=0;j<a.data.length;j+=4)if(a.data.readUInt32BE(j)!==b.data.readUInt32BE(j))pixels++;
   console.log(zoom,name,pixels,'of',a.width*a.height);
   assert.ok(pixels>0&&pixels<a.width*a.height*.4);
   if(name==='start'){
    const adjust=p.locator('#light-adjust');
    if(zoom===1.5)await adjust.tap();else await adjust.click();
    await p.screenshot({path:dir+zoom+'-panel.png'});
    const slider=async(id,value)=>{
     await p.locator('#light-'+id).fill(String(value));
     return PNG.sync.read(Buffer.from((await p.evaluate(()=>window.capture())).split(',')[1],'base64'));
    };
    const rimHeroes=await slider('heroFill',0);
    const bothRim=await slider('fill',0);
    const rimWorld=await slider('heroFill',15);
    assert.ok(!rimHeroes.data.equals(b.data));
    assert.ok(!rimWorld.data.equals(b.data));
    for(let i=0;i<b.data.length;i+=4){
     const full=b.data.readUInt32BE(i),hero=rimHeroes.data.readUInt32BE(i);
     const world=rimWorld.data.readUInt32BE(i);
     if(hero!==full&&world!==full)assert.fail('Both interior sliders changed the same pixel');
     if(bothRim.data.readUInt32BE(i)!==(hero===full?world:hero))assert.fail('Coupled interior lighting');
    }
    await slider('fill',22);
    const environment=await slider('heroes',0);
    assert.ok((await slider('heroFill',17)).data.equals(environment.data));
    const counts=await p.evaluate(()=>{
     const {heroes,camera}=document.querySelector('#game').dataset;
     const cam=JSON.parse(camera);
     return JSON.parse(heroes).map(h=>[Math.round((h.x-cam.x)/2),Math.round((h.y-cam.y)/2)]);
    });
    let scenery=0;
    for(let i=0;i<b.data.length;i+=4){
     const x=(i/4)%b.width,y=Math.floor(i/4/b.width);
     if(counts.some(([cx,cy])=>Math.abs(cx-x)<=40&&Math.abs(cy-y)<=50))continue;
     if(environment.data.readUInt32BE(i)!==b.data.readUInt32BE(i))assert.fail('Viking strength changed scenery');
     if(rimHeroes.data.readUInt32BE(i)!==b.data.readUInt32BE(i))assert.fail('Viking interior changed scenery');
     if(rimWorld.data.readUInt32BE(i)!==b.data.readUInt32BE(i))scenery++;
    }
    assert.ok(scenery>0,'Environment slider must change scenery away from the crew');
    const changed=counts.map(([x,y])=>{
     let total=0;
     for(let v=y-20;v<y+21;v++)for(let u=x-12;u<x+12;u++){
      const i=(v*b.width+u)*4;
      if(environment.data.readUInt32BE(i)!==b.data.readUInt32BE(i))total++;
     }
     return total;
    });
    console.log('Viking highlights',changed);
    assert.ok(changed.every(n=>n>0));
    assert.ok((await slider('strength',0)).data.equals(a.data));
    await slider('strength',100);
    assert.ok(!(await slider('fill',0)).data.equals(environment.data));
    await p.locator('#light-panel footer button').click();
    await adjust.click();
   }
   if(name==='motor'){
    for(const on of [false,true]){
     await p.keyboard.press('l');
     await p.evaluate(batch=>window.scene(batch,1190,1040),commands.slice(0,frame));
     for(let i=0;i<6;i++){
      const ms=await p.evaluate(batch=>window.walkTrial(batch),commands.slice(frame+i*19,frame+(i+1)*19));
      if(i===4)console.log('motor ms',on,ms);
      const snap=await p.evaluate(()=>window.capture());
      fs.writeFileSync(dir+zoom+'-motion-'+Number(on)+'-'+i+'.png',Buffer.from(snap.split(',')[1],'base64'));
     }
    }
   }
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }
 const p=await browser.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const requests=[];p.on('request',r=>{if(r.url().includes('relief.bin'))requests.push(r.url())});
 await reviewNavigate(p,origin);
 assert.equal(await p.locator('#light-trial').count(),0);
 assert.equal(requests.length,0);
 await p.evaluate(()=>localStorage.setItem('night-light-settings',JSON.stringify({fill:35})));
 await reviewNavigate(p,origin+'?relief=1');
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&!document.querySelector('#light-trial').disabled);
 assert.equal(await p.locator('#game').getAttribute('data-round'),'19');
 assert.equal(requests.length,1);
 await p.locator('#light-adjust').click();
 assert.equal(await p.locator('#light-heroFill').inputValue(),'35');
 await p.locator('#light-heroFill').fill('13');
 await p.reload();
 await p.waitForFunction(()=>document.querySelector('#light-trial')?.disabled===false);
 assert.equal(await p.locator('#light-fill').inputValue(),'35');
 assert.equal(await p.locator('#light-heroFill').inputValue(),'13');
 await p.keyboard.press('l');
 assert.equal(await p.locator('#light-trial').getAttribute('aria-pressed'),'false');
 await p.locator('#light-trial').click();
 assert.equal(await p.locator('#light-trial').getAttribute('aria-pressed'),'true');
 assert.deepEqual(errors,[]);
 await p.close();
}finally{await browser.close();server.close()}
