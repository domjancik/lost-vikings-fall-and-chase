import {createRequire} from 'node:module';
import fs from 'node:fs';
import {createDevServer} from '../../tools/dev/server.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await browser.newPage();
 await p.goto('http://127.0.0.1:'+server.address().port+'/?campaign=fall&skin=imagegen90');
 const data=await p.evaluate(async()=>{
  const {echoHero,variantReady}=await import('/echo-render.js');
  const {orchardHero,orchardPortrait}=await import('/orchard-render.js');
  const {createState,step}=await import('/engine.js');
  const reel=document.createElement('canvas');reel.width=48*20;reel.height=48*3*6;
  const c=reel.getContext('2d');c.imageSmoothingEnabled=false;
  for(let i=0;i<240&&(!orchardPortrait(c,0)||!variantReady());i++)await new Promise(r=>setTimeout(r,30));
  c.clearRect(0,0,reel.width,reel.height);
  for(const [index,[id,actor]] of [[15,0],[13,2],[13,0]].entries()){
   const s=createState(id,'cycle'),h=s.heroes[actor];s.active=actor;
   Object.assign(h,{x:600,y:s.level.floors[0].y-44,ground:true,form:actor});
   for(let t=0;t<240;t++){
    step(s,t<12||t>=192?{}:t<90?{right:true}:{left:true},1/120);
    if(t%2)continue;
    const x=(t/2%20)*48,y=(index+3*Math.floor(t/40))*48;
    c.save();c.fillStyle='#575362';c.fillRect(x,y,48,48);
    c.setTransform(.5,0,0,.5,x+24-Math.round(h.x/2),y+45-Math.round((h.y+44)/2));
    (id===15?echoHero:orchardHero)(c,s,h,()=>{throw Error('missed field')});
    c.restore();
   }
  }
  return reel.toDataURL();
 });
 fs.mkdirSync('output/regulars',{recursive:true});
 fs.writeFileSync('output/regulars/reversal.png',Buffer.from(data.split(',')[1],'base64'));
 fs.writeFileSync('output/regulars/reversal.html',`<!doctype html><title>Campaign movement review</title><style>body{background:#262233;color:white;font:18px system-ui;text-align:center}canvas{image-rendering:pixelated;width:min(95vw,816px)}button{font:inherit}</style><h2>Start, reverse, stop</h2><canvas width="144" height="48"></canvas><p><button onclick="speed=1">Real time</button> <button onclick="speed=.25">Quarter speed</button></p><script>let img=new Image(),speed=1,k=0,prev=0,c=document.querySelector('canvas').getContext('2d');img.src="${data}";function go(t){k=(k+(t-prev)*.06*speed)%120;prev=t;for(let i=0;i<3;i++)c.drawImage(img,Math.floor(k%20)*48,(Math.floor(k/20)*3+i)*48,48,48,i*48,0,48,48);requestAnimationFrame(go)}img.onload=()=>requestAnimationFrame(go)</script>`);
}finally{await browser.close();server.close()}
