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
  const {echoHero,echoPortrait,traveller}=await import('/echo-render.js');
  const {createState,step}=await import('/engine.js');
  const reel=document.createElement('canvas');reel.width=16*64;reel.height=14*52;
  const c=reel.getContext('2d');c.imageSmoothingEnabled=false;
  const sample=createState(14,'cycle');
  for(let i=0;i<100&&!echoPortrait(c,sample,0);i++)await new Promise(r=>setTimeout(r,50));
  function frame(s,h,i,j){
   const x=i*64,y=j*52;
   c.save();c.fillStyle=i%2?'#504659':'#40374a';c.fillRect(x,y,64,52);
   c.fillStyle='#967c58';c.fillRect(x,y+47,64,2);
   c.beginPath();c.rect(x,y,64,52);c.clip();
   c.setTransform(.5,0,0,.5,x+32-Math.round(h.x/2),y+47-Math.round((h.y+44)/2));
   if(s.round===12)traveller(c,h,3,h.x,h.y+44,h.roll);
   else echoHero(c,s,h,()=>{throw Error('missing echo')});
   c.restore();
  }
  for(const [row,id] of [14,15,16,12].entries()){
   for(let phase=0;phase<3;phase++){
    const s=createState(id,'cycle'),h=s.heroes[0];
    const start=id===12?{x:phase===1?796:592,y:496,form:0}:{x:id===16&&phase===2?466:640,y:id===14?1096:s.level.floors[0].y-44,form:0};
    Object.assign(h,start,{ground:true});s.active=0;
    if(id===14)h.x=phase===1?560:310;
    for(let i=0;i<16;i++){
     for(let n=0;n<8;n++){
      const moving=i>=1&&i<(id===12?11:13);
      const keys=phase===2?{jump:i===1&&!n,action:id===12&&i===13&&!n,right:id===12&&moving&&i<7,left:id===12&&moving&&i>=7}:{right:phase===0&&moving,left:phase===1&&moving};
      if(id===16&&phase===2){
       keys.jump=false;keys.altHeld=i>0&&i<12;
       if(i===12&&!n&&!s.machine.charged)throw Error('missed charge');
      }
      step(s,keys,1/120);
     }
     if(id===15&&phase!==2&&!h.ground)throw Error('Prince walk probe missed the floor');
     frame(s,h,i,row*3+phase);
    }
   }
  }
  const s=createState(15,'cycle'),egg=s.heroes[1];
  Object.assign(egg,{x:308,y:s.level.floors[0].y-44,ground:true,form:1});s.active=1;
  for(let i=0;i<16;i++){
   for(let n=0;n<8;n++)step(s,{sword:i===1&&!n,right:i>0&&i<10,action:i===10&&!n},1/120);
   frame(s,egg,i,12);
  }
  const prince=s.heroes[0];s.active=0;
  Object.assign(prince,{x:640,y:s.level.floors[0].y-44,ground:true,form:0});
  for(let i=0;i<16;i++){
   for(let n=0;n<8;n++)step(s,{right:i<14,altHeld:i<11},1/120);
   if(!prince.ground||prince.form!==0)throw Error('bad step transition');
   frame(s,prince,i,13);
  }
  return reel.toDataURL();
 });
 assert.ok(film.length>10000);fs.mkdirSync('output/echo',{recursive:true});
 fs.writeFileSync('output/echo/motion.png',Buffer.from(film.split(',')[1],'base64'));
}finally{await browser.close();server.close()}
