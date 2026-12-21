import {traceArtwork} from './art-trace.mjs';
import {reviewNavigate} from './review-skin.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright'),errors=[];
fs.mkdirSync('output/return',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const phone=process.argv.includes("--phone");
const server=await createDevServer({built:true});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
 page.setDefaultTimeout(25000);
 page.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(String(e));});
 await traceArtwork(page,'/assets/echo/keepsakes');
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="11"]').click();
 await page.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&window.readArtDraws().length);
 if(phone){
  await page.waitForTimeout(750);
  await page.screenshot({path:'output/return/erik.png'});
  const clear=await page.evaluate(()=>{
   const right=document.querySelector('.crew').getBoundingClientRect().left;
   const lines=JSON.parse(document.querySelector('canvas[data-labels]').dataset.labels).filter(l=>l.kind==='speech');
   return lines.length>0&&lines.every(l=>l.x+l.w<=right);
  });
  assert.ok(clear,'dialogue must leave room for the picker');
 }
 await page.keyboard.press('3');
 await page.waitForTimeout(1200);
 for(let i=0;i<(phone?1:3);i++){
  await page.waitForTimeout(450);
  const cam=await page.locator('#game').evaluate(el=>JSON.parse(el.dataset.camera));
  const file='output/return/'+(phone?'phone-':'')+cam.zoom;
  await page.screenshot({path:file+'.png'});
  fs.writeFileSync(file+'.json',JSON.stringify(await page.evaluate(()=>window.readArtDraws())));
  if(!phone)await page.locator('#zoom').click();
 }
 if(!phone){
 const film=await page.evaluate(async()=>{
  const {createState}=await import('/engine.js'),{drawCycleWorld}=await import('/cycle-render.js');
  const {drawSewerDarkness}=await import('/sewer-render.js');
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=800;
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  const shots=[
   [11,1240,670,{seatAt:1}],[10,466,654,{globe:{phase:'make',made:0,x:424,y:716,legs:1,distance:216,phaseTime:.56}}],
   [4,1840,840,{waterY:940,pailAt:4}],[2,620,630,{ball:{x:600,y:664,angle:0,branch:'upper'}}],
   [3,560,720,{joined:true,half:{mode:'joined'},wheel:{mode:'rolling',x:560,y:720,angle:0}}],
   [7,2550,438,{streetAt:2}],[5,1860,800,{release:1}],[8,1100,532,{}],
   [9,3050,496,{banked:true,copyAt:2}],[0,1490,284,{pauseAt:4}],
   [13,732,484,{angle:1.19}],[12,1080,1000,{open:1,openedAt:3,loaded:true}],
   [7,2550,438,{}],[7,2550,438,{streetAt:-4}],
   [8,1100,532,{}],[13,732,484,{angle:1.19,rang:true}]
  ];
  for(let pass=0;pass<2;pass++){
   for(const [i,[id,x,y,m]] of shots.entries()){
    const s=createState(id,'cycle');s.time=id===8?(i===7?0:2):5;Object.assign(s.machine,m);
    const cam={x:x-300,y:Math.max(0,y-200),zoom:1},view={width:600,height:400};
    c.save();c.setTransform(.5,0,0,.5,i%4*300-cam.x/2,Math.floor(i/4)*200-cam.y/2);
    c.beginPath();c.rect(cam.x,cam.y,600,400);c.clip();
    drawCycleWorld(c,s,cam,view);
    if(id===10)drawSewerDarkness(c,s,cam,view);
    c.restore();
   }
   if(!pass)await new Promise(r=>setTimeout(r,1600));
  }
  return canvas.toDataURL();
 });
 fs.writeFileSync('output/return/chapters.png',Buffer.from(film.split(',')[1],'base64'));
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
