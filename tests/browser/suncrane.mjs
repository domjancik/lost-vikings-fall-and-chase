import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
import {sunRun} from '../routes/suncrane.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/suncrane/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 const {commands,milestones}=sunRun();
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 // Also reject a bypass that rotates the original plate in the room
 // while the isolated rotor fixture still passes.
 await p.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.plateSpins=[];
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(image.src?.includes('/assets/suncrane/')&&args.length===8){
    const m=this.getTransform(),crop=args.slice(0,4).join(',');
    if(Math.abs(m.b)>.001&&Math.abs(m.a)>.001&&
       !['29,6,70,46','301,102,72,79'].includes(crop))window.plateSpins.push(crop);
   }
   return draw.call(this,image,...args);
  };
 });
 await traceArtwork(p,'/assets/suncrane/');
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);',"if(s.round!==18)step(s,consumeGameControls(),SIM_STEP);")+ `
 // Exercise DOM input bindings while keeping simulation ticks deterministic.
 const pressed=new Set(),keys={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:' ',action:'d'};
 function dispatch(k,on){
  if(${phone}){
   const el=document.querySelector('[data-key="'+({jump:'primary',action:'secondary'}[k]||k)+'"]');
   el.setPointerCapture=()=>{}; // synthetic contacts cannot own browser capture
   el.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{pointerType:'touch',pointerId:Object.keys(keys).indexOf(k)+1}));
  }else window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:keys[k]||k,code:keys[k]||k}));
 }
 window.playFrames=batch=>{
  for(const {id,...input} of batch){
   for(const k of pressed)if(!input[k]){dispatch(k,false);pressed.delete(k)}
   if(s.active!==id){
    if(${phone})document.querySelector('[data-hero="'+id+'"]').click();
    else{dispatch(String(id+1),true);dispatch(String(id+1),false)}
   }
   for(const k in input)if(!pressed.has(k)){dispatch(k,true);pressed.add(k)}
   step(s,consumeGameControls(),1/120);
  }
  return [s.time,s.won,s.machine.spirit,s.active];
 };`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="18"]').click({timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready,null,{timeout:8000});
 // Independent pixel probes. Align by the moving carriage's axle, then
 // require every fixed pixel to match through a turn and its reversal.
 const proof=await p.evaluate(async()=>{
  const {drawRotor}=await import('/suncrane-render.js');
  const tests=[['runner',0,37],['hoist',6,15],['return',9,18],['tread',11,76],['cartLeft',5,11],['cartRight',5,11]];
  const canvas=document.createElement('canvas');canvas.width=canvas.height=120;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  const sheet=document.createElement('canvas');sheet.width=960;sheet.height=720;
  const preview=sheet.getContext('2d');
  const counts={};
  for(const [row,[name,hub,rim]] of tests.entries()){
   const frames=[];
   for(const [column,angle] of [0,.19,.46,1.25,2.6,-.34,.19,0].entries()){
    g.resetTransform();g.clearRect(0,0,120,120);g.scale(.5,.5);g.imageSmoothingEnabled=false;
    drawRotor(g,name,120,120,angle);
    const pixels=new Uint32Array(g.getImageData(0,0,120,120).data.buffer);
    preview.drawImage(canvas,column*120,row*120);
    if(column){
     let changes=0;
     for(let i=0;i<pixels.length;i++){
      if(column>=6&&pixels[i]!==frames[7-column][i])throw Error(name+' reversal differs');
      if(pixels[i]===frames[0][i])continue;
      const x=i%120-60,y=Math.floor(i/120)-60,d=Math.hypot(x,y);
      if(d<=hub||d>=rim||name==='hoist'&&y<0&&Math.abs(x)<=6)
       throw Error(name+' rotated mount at '+x+','+y);
      changes++;
     }
     if(column===2&&changes<30)throw Error(name+' rotor is frozen');
     if(column===2)counts[name]=changes;
    }
    frames.push(pixels);
   }
  }
  return {counts,image:sheet.toDataURL()};
 });
 console.log(proof.counts);
 fs.writeFileSync(dir+'rotors.png',Buffer.from(proof.image.split(',')[1],'base64'));
 let n=0,result;
 for(const {name,frame} of milestones){
  result=await p.evaluate(batch=>window.playFrames(batch),commands.slice(n,frame));n=frame;
  await p.waitForTimeout(690);
  if(name==='wind')assert.equal(await p.locator('#game').getAttribute('data-mechanism-inset'),'basket');
  await p.screenshot({path:dir+name+'.png'});console.log(name);
 }
 assert.deepEqual(await p.evaluate(()=>window.plateSpins.slice(0,8)),[]);
 assert.ok(result[1]);assert.deepEqual(errors,[]);
 const draws=await p.evaluate(()=>window.readArtDraws());
 assert.ok(draws.length>=20);
 assert.deepEqual(draws.filter(d=>d.smoothing||d.dest.some((v,i)=>v!==d.crop[i+2])),[]);
 fs.writeFileSync(dir+'draws.json',JSON.stringify(draws));
}finally{await browser.close();server.close()}
