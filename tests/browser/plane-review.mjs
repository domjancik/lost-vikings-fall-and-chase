import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const base=process.argv[2]||'63707a2';
const rounds=process.argv.slice(3).map(Number);
const planes={0:['cycle52/scene'],4:['water92/scene-native'],5:['warden89/scene-native'],
 12:['nursery/grid'],13:['orchard/valley','orchard/aqueduct'],14:['echo/distance','echo/arcades','orchard/valley'],
 15:['echo/distance','echo/arcades'],16:['echo/distance','echo/arcades'],17:['observatory/sky','observatory/arcade'],
 18:['suncrane/sky','suncrane/twilight','suncrane/middle','chair/dawn'],20:['chair/dawn']};
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 for(const zoom of [1.5,1,2]){
  const phone=zoom===1.5,dir=(process.env.PLANE_REVIEW_DIR||'output/plane-review')+'/'+zoom+'/';
  fs.mkdirSync(dir,{recursive:true});
  const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
  await traceArtwork(p,'/assets/');
  await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);','if(!window.frozen)step(s,consumeGameControls(),SIM_STEP);')}));
  // Re-grade the cached Warden panorama when swapping the source plate.
  await p.route('**/warden-render.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/warden-render.js','utf8').replace('if(map.has(filter))','if(image!==scene&&map.has(filter))')}));
  for(const id of rounds.length?rounds:Object.keys(planes).map(Number)){
   const assets=planes[id].map(n=>'assets/'+n+'.png');
   for(const file of assets)await p.route('**/'+file+'*',r=>r.fulfill({contentType:'image/png',path:file}));
   await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
   await p.locator('#start-picker .level-card[data-round="'+id+'"]').click({timeout:12000});
   await p.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.transition==='idle'&&+d.simTime>1.2&&JSON.parse(d.heroArt||'{}').ready});
   await p.keyboard.down('ArrowRight');await p.waitForTimeout(620);await p.keyboard.up('ArrowRight');
   await p.waitForTimeout(400);
   // Replay the same frame with only the panorama textures substituted.
   await p.evaluate(async files=>{
    window.frozen=true;
    const old=new Map(),draw=CanvasRenderingContext2D.prototype.drawImage;
    for(const [file,url] of files){
     const img=new Image();img.src=url;await img.decode();old.set('/'+file,img);
    }
    CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
     if(window.baseline&&img.src?.startsWith('http'))img=old.get(new URL(img.src).pathname)||img;
     return draw.call(this,img,...args);
    };
    window.resetArtDraws();
   },assets.map(file=>[file,'data:image/png;base64,'+execFileSync('git',['show',base+':'+file],{maxBuffer:8000000}).toString('base64')]));
   await p.waitForFunction(files=>window.readArtDraws().some(d=>files.includes(d.asset)),assets);
   const draws=await p.evaluate(()=>window.readArtDraws());
   const relevant=draws.filter(d=>assets.includes(d.asset));
   assert.ok(relevant.length);
   assert.deepEqual(relevant.filter(d=>d.smoothing||d.dest.some((v,i)=>v!==d.crop[i+2])),[]);
   fs.writeFileSync(dir+id+'.json',JSON.stringify(relevant));
   await p.screenshot({path:dir+id+'.png'});
   await p.evaluate(()=>window.baseline=true);
   await p.waitForTimeout(220);
   await p.screenshot({path:dir+id+'-old.png'});
   assert.deepEqual(errors,[]);
   console.log(zoom,id);
  }
  await p.close();
 }
}finally{await browser.close();server.close()}
