import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await browser.newPage();
 await p.goto('http://127.0.0.1:'+server.address().port+'/?campaign=fall&skin=imagegen90');
 const film=await p.evaluate(async()=>{
  const {orchardHero,orchardPortrait}=await import('/orchard-render.js');
  const {createState,step}=await import('/engine.js');
  const reel=document.createElement('canvas');reel.width=16*64;reel.height=10*48;
  const c=reel.getContext('2d');c.imageSmoothingEnabled=false;
  const s=createState(13,'cycle');
  for(let i=0;i<100&&!orchardPortrait(c,0);i++)await new Promise(r=>setTimeout(r,50));
  function frame(h,i,j){
   const x=i*64,y=j*48;
   c.save();c.fillStyle=i%2?'#4c4358':'#42384c';c.fillRect(x,y,64,48);
   c.beginPath();c.rect(x,y,64,48);c.clip();
   c.setTransform(.5,0,0,.5,x+32-Math.round(h.x/2),y+43-Math.round((h.y+44)/2));
   orchardHero(c,s,h,()=>{throw Error('missing form')});c.restore();
  }
  for(const h of s.heroes){
   s.active=h.id;h.x=600;
   for(let j=0;j<2;j++){
    const k=j?{left:true}:{right:true};
    for(let i=0;i<16;i++){
     for(let n=0;n<10;n++)step(s,i<13?k:{},1/120);
     frame(h,i,h.id*2+j);
    }
   }
   for(let i=0;i<16;i++){
    for(let n=0;n<(h.id===0?8:5);n++)step(s,{jump:i===0&&n===0},1/120);
    frame(h,i,6+h.id);
   }
  }
  const h=s.heroes[2];h.x=254;
  for(let i=0;i<16;i++){
   for(let n=0;n<10;n++)step(s,i<9?{up:true}:i<11?{}:{down:true},1/120);
   frame(h,i,9);
  }
  return reel.toDataURL();
 });
 assert.ok(film.length>10000);fs.mkdirSync('output/orchard',{recursive:true});
 fs.writeFileSync('output/orchard/engine-motion.png',Buffer.from(film.split(',')[1],'base64'));
}finally{await browser.close();server.close()}
