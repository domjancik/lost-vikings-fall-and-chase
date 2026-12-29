import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {stages} from '../../src/app/debug-stages.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const [label,first='1',last='16',scales='1,2,1.5']=process.argv.slice(2);
assert.match(label,/^[\w-]+$/);
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const errors=[];
try{
 const body=fs.readFileSync('dist/game.js','utf8').replace('function loop(now){','function loop(now){return;')+`
 window.sampleScene=async(id,z,seconds)=>{
  zoom=z;document.querySelector('#zoom').textContent=z+'×';
  loadLevel('fall',id);advanceLevelTransitions(ENTRY_DURATION);
  const checkpoint=await seekStage(id,seconds);
  s=checkpoint.state;elapsed=checkpoint.seconds;accumulator=0;renderAlpha=1;
  syncHeroArt();select(s.active);
  const v=orbitViewport(s,viewportSize(canvas.clientWidth,canvas.clientHeight,zoom));
  const target=cameraTarget(orbitCameraFocus(s,clockworkView(s,v).focus),v,cameraBounds(v));
  for(let i=0;i<240;i++){
   cameraX=target.x;cameraY=target.y;cameraTime=0;window.crops=new Set();draw();
   if(JSON.parse(canvas.dataset.cycleArt||'{}').ready&&JSON.parse(canvas.dataset.heroArt||'{}').ready)
    return {crops:[...window.crops],name:s.level.name,time:s.time,active:s.active};
   await new Promise(requestAnimationFrame);
  }
  throw Error('Art did not settle '+id);
 };`;
 for(const z of scales.split(',').map(Number)){
  assert.ok([1,1.5,2].includes(z));
  const p=await browser.newPage(z===1.5?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1120,height:576}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
  await p.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
   proto.drawImage=function(img,...args){
    if(window.crops&&img.src&&args.length===8){
     const [x,y,w,h]=args;
     if(x<0||y<0||x+w>img.naturalWidth+.001||y+h>img.naturalHeight+.001)
      window.crops.add([new URL(img.src).pathname,x,y,w,h,img.naturalWidth,img.naturalHeight].join(' '));
    }
    return draw.call(this,img,...args);
   };
  });
  await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body}));
  await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?relief=momentum');
  await p.waitForFunction(()=>typeof window.sampleScene==='function',null,{timeout:90000}).catch(e=>{throw new Error(errors.join('\n')||e.message)});
  for(const [index,id] of campaignOrder('fall',22).entries()){
   const chapter=index+1;
   if(chapter<+first||chapter>+last)continue;
   const dir='output/sweep/'+label+'/'+chapter+'/';
   fs.mkdirSync(dir,{recursive:true});
   const report=[];
   for(const [time,stage] of [[1,'Arrival'],...stages[id],['exit','Departure']]){
    const sample=await p.evaluate(args=>window.sampleScene(...args),[id,z,time]);
    const path=dir+z+'x-'+time+'.png';
    await p.screenshot({path,animations:'disabled'});
    report.push({id,stage,path,...sample});
    fs.writeFileSync(dir+z+'x.json',JSON.stringify(report,null,2));
   }
   console.log(chapter,z,report.length,'captures',new Set(report.flatMap(a=>a.crops)).size,'suspect crops');
  }
  await p.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
