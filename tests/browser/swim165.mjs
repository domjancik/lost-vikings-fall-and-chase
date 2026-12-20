import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate,REVIEW_SHEETS} from './review-skin.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out='output/gait-review/'+(process.argv[2]||'165e');fs.mkdirSync(out,{recursive:true});
const server=await createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
try{
for(const [name,width,height,zoom] of [['1x',1440,900,1],['2x',1440,900,2],['mobile',430,780,1.5]]){
 if(process.argv[3]&&!process.argv[3].includes(name))continue; const page=await browser.newPage({viewport:{width,height},isMobile:name==='mobile',hasTouch:name==='mobile'});
 const errors=[],sheets={};
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',async r=>{const url=new URL(r.url()).pathname;if(/\/(erik|olaf|baleog|erik-swim)-native.png/.test(url))sheets[url]=createHash('sha256').update(await r.body()).digest('hex');});
 await page.addInitScript(z=>{localStorage.setItem('last-call-zoom',String(z));localStorage.setItem('last-call-story-cards','off');localStorage.setItem('last-call-sound','off')},zoom);
 await page.route('**/src/app/game.js*',async route=>{
 const response=await route.fetch(),body=(await response.text()).replace('function loop(now){','function loop(now){if(window.lockGait){draw();requestAnimationFrame(loop);return;}');
 await route.fulfill({response,body:body+'\nwindow.gait=()=>({s,draw});'});
 });
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="4"]').click();
 await page.waitForFunction(z=>{const d=document.querySelector('#game').dataset;return window.gait&&d.round==='4'&&d.transition==='idle'&&JSON.parse(d.heroArt||'{}').ready&&JSON.parse(d.cycleArt||'{}').ready&&JSON.parse(d.camera).zoom===z;},zoom,{timeout:25000}).catch(async e=>{console.log(errors,await page.evaluate(()=>{const d=document.querySelector('#game').dataset;return [d.round,d.transition,d.heroArt,d.cycleArt?.slice(0,180),d.camera]}));throw e});

 await page.evaluate(()=>{
  window.lockGait=true; const {s}=gait();s.active=0;
  Object.assign(s.heroes[0],{x:560,prevX:560,y:750,prevY:750,ground:false,swimming:true,underwater:true,vy:0,land:0});
 });
 await page.waitForTimeout(700);
 const result=await page.evaluate(()=>{
  const {s,draw}=gait(),h=s.heroes[0],c=document.querySelector('#game'),o=document.createElement('canvas');
  o.width=8*116;o.height=2*96;const g=o.getContext('2d');
  for(const face of [1,-1])for(let i=0;i<8;i++){
   Object.assign(h,{face,swimDistance:i*28,vx:face*100});draw();
   const d=c.dataset,cam=JSON.parse(d.camera),pose=JSON.parse(d.animations)[0];
   if(pose.pose!=='swim'||pose.frame!==i)throw Error(JSON.stringify(pose));
   g.drawImage(c,h.x-cam.x-58,h.y-cam.y-48,116,96,i*116,face===1?0:96,116,96);
  }
  return o.toDataURL().split(',')[1];
 });
 for(const path of [...REVIEW_SHEETS,'assets/vikings166/erik-swim-native.png']){
  assert.equal(sheets['/'+path],createHash('sha256').update(fs.readFileSync(path)).digest('hex'));
 }
 fs.writeFileSync(out+'/'+name+'-swim.json',JSON.stringify({sheets,zoom,errors},null,2));
 assert.deepEqual(errors,[]);
 fs.writeFileSync(out+'/'+name+'-swim.png',Buffer.from(result,'base64'));
 await page.screenshot({path:out+'/'+name+'-pool.png'});
 await page.close();
}
}finally{await browser.close();server.close();}
