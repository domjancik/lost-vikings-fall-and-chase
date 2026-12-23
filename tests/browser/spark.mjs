import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {PNG} from 'pngjs';
import {nightRun} from '../routes/nightshift.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/spark/'+(process.argv[3]||'final')+'/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 const {commands,milestones}=nightRun();
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
 .replace('step(s,consumeGameControls(),SIM_STEP);','if(s.round!==19)step(s,consumeGameControls(),SIM_STEP);')+`
 window.replay=batch=>{
  for(const {id,...input} of batch){s.active=id;step(s,input,1/120)}
  renderAlpha=1;cameraTime=0;draw();
 };
 window.sample=()=>{
  const {x,y}=s.machine.spark,cam=JSON.parse(canvas.dataset.camera);
  const a=document.createElement('canvas');a.width=180;a.height=108;
  const g=a.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(surface,Math.round((x-cam.x)/2)-90,Math.round((y-cam.y)/2)-54,180,108,0,0,180,108);
  return a.toDataURL();
 };`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="19"]').click({timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready,null,{timeout:8000});
 const probe=await p.evaluate(async()=>{
  const {drawSpark,refractSpark}=await import('/spark-optics.js');
  function layer(w,h){
   const a=document.createElement('canvas');a.width=w;a.height=h;
   const c=a.getContext('2d');c.imageSmoothingEnabled=false;c.scale(.5,.5);return c;
  }
  const c=layer(160,120);
  for(let i=0;i<160;i++){c.fillStyle=i%2?'#128':'#fed';c.fillRect(i*2,0,2,240)}
  const before=c.getImageData(0,0,160,120).data;
  const strips=refractSpark(c,160,120,.5,true);
  const after=c.getImageData(0,0,160,120).data;
  let changed=0,outside=0;
  for(let i=0;i<before.length;i+=4)if(before[i]!==after[i]){
   changed++;if(Math.hypot(i/4%160-80,Math.floor(i/640)-60)>42)outside++;
  }
  const strip=layer(576,192),frames=[];
  for(let i=0;i<25;i++){
   const g=layer(48,48);drawSpark(g,48,48,i/12);frames.push(g.canvas.toDataURL());
   for(let row=0;i<24&&row<2;row++){
    const x=i%12*96,y=(Math.floor(i/12)+row*2)*96;
    strip.fillStyle=row?'#9bd4ef':'#0a1834';strip.fillRect(x,y,96,96);
    strip.save();strip.beginPath();strip.rect(x,y,96,96);strip.clip();
    drawSpark(strip,x+48,y+48,i/12);strip.restore();
   }
  }
  return {strips,outside,changed,off:refractSpark(c,-100,0,0),repeat:frames[0]===frames[24],
   unique:new Set(frames).size,png:strip.canvas.toDataURL()};
 });
 const {png,...stats}=probe;console.log(stats);
 assert.ok(stats.changed>500&&stats.strips<=80&&stats.strips>0&&stats.repeat);
 assert.equal(stats.unique,24);assert.equal(stats.off+stats.outside,0);
 fs.writeFileSync(dir+'cycle.png',Buffer.from(png.split(',')[1],'base64'));
 const samples=[];
 const frame=name=>milestones.find(m=>m.name===name).frame;
 const steps=[frame('motor')-52,frame('break')-125,frame('break')-40,frame('break'),frame('arc'),frame('roof'),frame('wait'),frame('bridge'),frame('quiet'),frame('return')-106];
 let prev=0;
 for(const target of steps){
  await p.evaluate(batch=>window.replay(batch),commands.slice(prev,target));prev=target;
  await p.waitForTimeout(460);
  const read=()=>p.evaluate(()=>window.sample());
  const a=await read();
  samples.push(PNG.sync.read(Buffer.from(a.split(',')[1],'base64')));
 }
 const sheet=new PNG({width:360,height:540});
 samples.forEach((p,i)=>PNG.bitblt(p,sheet,0,0,180,108,i%2*180,Math.floor(i/2)*108));
 fs.writeFileSync(dir+'review.png',PNG.sync.write(sheet));assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
