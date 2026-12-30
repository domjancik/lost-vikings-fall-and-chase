import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
import {simulateObservatoryRoute} from '../routes/observatory.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/observatory/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 const {commands,milestones}=simulateObservatoryRoute();
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await traceArtwork(p,'/assets/observatory/');
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);',"if(s.round!==17)step(s,consumeGameControls(),SIM_STEP);")+ `
 window.playFrames=batch=>{for(const {id,...input} of batch){s.active=id;step(s,input,1/120)}return [s.time,s.won]};`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="17"]').click({timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready,null,{timeout:8000});
 // Verify native pixels before browser scaling, with fractional camera offset.
 const pixels=await p.evaluate(async()=>{
  const {vectorHero}=await import('/observatory-render.js');
  const c=document.createElement('canvas');c.width=c.height=96;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.setTransform(.5,0,0,.5,-126.25,-631.75);
  const counts=[];
  for(const id of [0,1,2])for(const angle of [0,.44,1.21,Math.PI/2]){
   g.clearRect(0,0,2000,2000);
   vectorHero(g,{machine:{lens:824},time:1},{x:348,y:1338,id,form:id,angle,animTime:angle,changed:0,thrust:true},()=>{});
   const data=g.getImageData(0,0,96,96).data;
   if(data.some(v=>v!==0&&v!==255))throw Error('Antialiased vector');
   counts.push(data.filter(v=>v===255).length);
   if(id===2){
    // A vertical scan through the saucer center crosses four horizontal edges.
    const rows=Array.from({length:96},(_,y)=>data[(y*96+48)*4+3]);
    if(rows.filter(Boolean).length!==4||rows.some((a,j)=>a&&rows[j+1]))throw Error('Saucer stroke width');
   }
  }
  return counts;
 });
 assert.ok(pixels.every(n=>n>0));
 // Compare black coverage, so colored sparks alone cannot pass for a
 // moving edge. Render the entry well twice with a locked native camera.
 const changes=await p.evaluate(async()=>{
  const {drawObservatory}=await import('/observatory-render.js');
  const {setup,fields}=await import('/observatory-campaign.js');
  const state={heroes:[0,1,2].map(id=>({id})),active:0};setup(state);
  const [x,y,w,h]=fields(state.machine)[0],camera={x:x-20,y:y-20};
  const view={width:w+40,height:h+40},c=document.createElement('canvas');
  c.width=view.width/2;c.height=view.height/2;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.setTransform(.5,0,0,.5,-camera.x/2,-camera.y/2);
  function sample(time){
   state.time=time;
   if(!drawObservatory(g,state,camera,view).ready)throw Error('Missing Observatory layers');
   return new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer);
  }
  const a=sample(0),b=sample(.11);
  const count=[0,0,0,0,0];
  for(let i=0;i<a.length;i++){
   if((a[i]===0xff000000)===(b[i]===0xff000000))continue;
   const u=i%c.width,v=Math.floor(i/c.width);
   if(v<18||v>=c.height-18)count[v<18?0:1]++;
   else if(u<18||u>=c.width-18)count[u<18?2:3]++;
   else count[4]++;
  }
  return count;
 });
 assert.ok(changes.slice(0,4).every(n=>n>40),JSON.stringify(changes));
 assert.equal(changes[4],0);
 const sky=await p.evaluate(async()=>{
  const {drawObservatory,panes}=await import('/observatory-render.js');
  const {setup,fields}=await import('/observatory-campaign.js');
  const state={heroes:[0,1,2].map(id=>({id})),active:0,time:0};setup(state);
  const c=document.createElement('canvas');c.width=780;c.height=654;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.setTransform(.5,0,0,.5,-100,-110);
  function capture(lens){
   state.machine.lens=lens;
   // Measure the field before fixed machinery and the sight cover stars
   // in the narrow lane. Keep the full composite as the review capture.
   panes(g,state,{x:200,y:220},{width:1560,height:1308});
   return fields(state.machine).map(([x,y,w,h])=>{
    const pixels=g.getImageData((x-200)/2+8,(y-220)/2+8,w/2-16,h/2-16);
    const points=[],steps=new Map();
    for(const [i,pixel] of new Uint32Array(pixels.data.buffer).entries()){
     if(pixel!==0xff666666&&pixel!==0xffeeeeee)continue;
     const u=i%pixels.width,v=Math.floor(i/pixels.width);
     for(const [a,b] of points){
      const d=(v-b)*1024+u-a;
      steps.set(d,(steps.get(d)||0)+1);
     }
     points.push([u,v]);
    }
    if(points.length<3||Math.max(...steps.values())>Math.max(3,points.length*.2))
     throw Error('Missing or regularly repeating stars in field at '+y);
    return points;
   });
  }
  const first=capture(824);
  drawObservatory(g,state,{x:200,y:220},{width:1560,height:1308});
  const image=c.toDataURL();
  if(JSON.stringify(first.at(-1))!==JSON.stringify(capture(1128).at(-1)))throw Error('Lens stars shifted');
  return image;
 });
 fs.writeFileSync(dir+'fields.png',Buffer.from(sky.split(',')[1],'base64'));
 let n=0,result;
 for(const {name,frame} of milestones){
  result=await p.evaluate(batch=>window.playFrames(batch),commands.slice(n,frame));n=frame;
  await p.waitForTimeout(690);
  if(name==='opening'||name==='hatch')assert.equal(await p.locator('#game').getAttribute('data-mechanism-inset'),name==='hatch'?'hatch':'gate');
  await p.screenshot({path:dir+name+'.png'});console.log(name);
 }
 assert.ok(result[1]);assert.deepEqual(errors,[]);
 fs.writeFileSync(dir+'draws.json',JSON.stringify(await p.evaluate(()=>window.readArtDraws())));
}finally{await browser.close();server.close()}
