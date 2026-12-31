import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {reviewNavigate} from './review-skin.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const label=process.argv[2]||'baseline',result=[];
fs.mkdirSync('output/mobile',{recursive:true});
try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 p.on('pageerror',e=>console.error(e.message));
 await p.addInitScript(()=>localStorage.setItem('last-call-zoom','1.5'));
 // The route advances multiple physics ticks between samples. Settle to
 // the active actor's actual target instead of smoothing across skipped time.
 const code=fs.readFileSync('dist/game.js','utf8').replace('const follow=finale?1:1-Math.exp(-cameraDt*10);','const follow=1;').replace('function loop(now){','function loop(now){return;');
 await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:code+`
 window.runRoom=async(id,commands)=>{
  loadLevel('fall',id);advanceLevelTransitions(ENTRY_DURATION);
  renderAlpha=1;cameraTime=0;
  for(let n=0;n<500;n++){
   draw();
   if(JSON.parse(canvas.dataset.cycleArt||'{}').ready&&JSON.parse(canvas.dataset.heroArt||'{}').ready)break;
   if(n===499)throw Error('unready '+id);
   await new Promise(r=>setTimeout(r,25));
  }
  const samples=[],hashes=[],positions=[],total=commands.reduce((a,c)=>a+c[0],0);
  const interval=Math.max(1,Math.floor(total/(id===15?160:48)));
  let tick=0,sim=0;
  for(const [count,actor,slot,input] of commands){
   for(let n=0;n<count;n++){
    const t=performance.now();
    s.active=actor;s.heroes[actor].itemSlot=slot;
    step(s,{...input},1/120);tick++;
    sim+=performance.now()-t;
    if(s.failed)throw Error('failed '+id+' '+tick);
    if(tick%interval===0){
     elapsed=tick/120;
     const start=performance.now();
     for(let j=0;j<3;j++){cameraTime=0;draw()}
     // Fence the native drawing work. GPU presentation is asynchronous.
     (canvas.dataset.renderer==='webgpu'?ctx:screen).getImageData(0,0,1,1);
     samples.push((performance.now()-start)/3);
     const {x,y}=JSON.parse(canvas.dataset.camera);
     positions.push([x,y]);
     if(id===15||samples.length%8===0){
      const pixels=new Uint32Array(ctx.getImageData(0,0,surface.width,surface.height).data.buffer);
      let hash=0;for(const v of pixels)hash=Math.imul(hash^v,16777619);
      hashes.push(hash);
     }
    }
   }
  }
  const sorted=samples.slice().sort((a,b)=>a-b);
  return {id,name:s.level.name,renderer:canvas.dataset.renderer,won:s.won,tick,sim:Math.round(sim),median:sorted[sorted.length>>1],p95:sorted[Math.floor(sorted.length*.95)],positions,samples,hashes};
 };
 window.routeOrder=campaignOrder('fall',levels.length);`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall&diagnostics=1'+(process.env.TEST_QUERY||''));
 await p.waitForFunction(()=>window.runRoom!==undefined);
 const {default:routes}=await import('../../src/app/debug-routes.js');
 const order=await p.evaluate(()=>window.routeOrder);
 for(const id of [15,...order.filter(x=>x!==15)]){
  const room=await p.evaluate(([id,r])=>window.runRoom(id,r),[id,routes[id]]);
  result.push(room);
  fs.writeFileSync('output/mobile/'+label+'.json',JSON.stringify(result));
  console.log(id,room.name,room.renderer,room.won,room.tick,room.median.toFixed(2),room.p95.toFixed(2));
  if(id===15)assert.ok(Math.max(...room.positions.map(p=>p[0]))>3000);
  assert.ok(room.won,'incomplete '+id);
 }
}finally{await browser.close();server.close()}
