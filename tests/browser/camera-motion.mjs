import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright');
const baseline=process.argv.includes('--baseline');
const server=await createDevServer({built:false});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 page.on('pageerror',error=>console.error(error.message));
 await page.addInitScript(()=>localStorage.setItem('last-call-zoom','1.5'));
 await page.route(/\/src\/(app\/game|render\/view-camera)\.js/,async route=>{
  const response=await route.fetch();
  const path=new URL(route.request().url()).pathname.slice(1);
  let body=baseline?execFileSync('git',['show','9e720e4:'+path],{encoding:'utf8'}):await response.text();
  if(path==='src/app/game.js')body+=`
   window.sampleCamera=(x,y,vx,climbing,startX,startY)=>{
    const h=s.heroes[0];
    Object.assign(h,{x,y,vx,prevX:x,prevY:y,ground:true,climbing});
    if(startX!=null){cameraX=startX;cameraY=startY;}
    cameraTime=performance.now()-1000/60;
    renderAlpha=1;
    draw();
    return JSON.parse(canvas.dataset.camera);
   };`;
  await route.fulfill({response,body});
 });
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="3"]').click();
 await page.waitForFunction(()=>window.sampleCamera&&document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.heroArt).ready);
 const result=await page.evaluate(()=>{
  const {width,height}=JSON.parse(document.querySelector('#game').dataset.camera);
  const right=3300-width;
  const up=[],down=[],edges=[];
  for(const sign of [-1,1]){
   const start=sign<0?850:550;
   sampleCamera(420,start,0,true,0,start+22-height*.57);
   for(let i=1;i<=120;i++){
    (sign<0?up:down).push(sampleCamera(420,start+sign*i*2.5,0,true).y);
   }
   const edge=sign<0?0:right;
   sampleCamera(sign<0?300:3000,700,sign*175,false,edge-sign*.75,400);
   const xs=new Set();
   for(let i=0;i<80;i++)xs.add(sampleCamera((sign<0?300:3000)+sign*i*175/60,700,sign*175,false).x);
   edges.push([...xs]);
  }
  const stats=ys=>{
   const shifts=ys.slice(1).map((y,i)=>y-ys[i]);
   return {peak:Math.max(...shifts.map(Math.abs)),still:shifts.filter(d=>!d).length,travel:ys.at(-1)-ys[0]};
  };
  return {up:stats(up),down:stats(down),edges,right};
 });
 console.log(result);
 if(!baseline){
  for(const dir of [result.up,result.down]){
   assert.ok(dir.peak<=4);assert.ok(dir.still<10);assert.ok(Math.abs(dir.travel)>265);
  }
  assert.deepEqual(result.edges,[[0],[Math.floor(result.right/2)*2]]);
 }
}finally{await browser.close();server.close();}
