import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
import routes from '../../src/app/debug-routes.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const dir='output/gardens/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 const commands=routes[15].flatMap(([count,id,,input])=>Array(count).fill({id,...input}));
 const milestones=Object.entries({entry:0,grip:3210,steps:4380,ride:8520,flight:8990,gate:9370,bank:10290,climb:10590,plates:10890,spikes:11020,edge:11178,hang:11280,click:11370,release:11420,bed:11850,tank:11891,pass:11910,crown:11942,roof:12240,finish:commands.length}).map(([name,frame])=>({name,frame}));
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 await traceArtwork(p,'/assets/');
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);',"if(s.round!==15)step(s,consumeGameControls(),SIM_STEP);")+ `
 // Exercise DOM input bindings while keeping simulation ticks deterministic.
 const pressed=new Set(),keys={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:' ',action:'d',item:'q',sword:' ',altHeld:'d'};
 function dispatch(k,on){
  if(${phone}){
   const el=document.querySelector('[data-key="'+({jump:'primary',action:'secondary',sword:'primary',altHeld:'secondary'}[k]||k)+'"]');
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
  return [s.time,s.won,s.machine.unlocked,s.active,s.heroes.map(h=>[Math.round(h.x),Math.round(h.y),h.support]),s.machine.catchTravel];
 };`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="15"]').click({timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready,null,{timeout:8000});
 // Grip poses must leave the space around the silhouette transparent.
 await p.evaluate(async()=>{
  const {traveller}=await import('./echo-render.js');
  const sheet=new Image();sheet.src='assets/echo/prince.png';await sheet.decode();
  const c=new OffscreenCanvas(160,160).getContext('2d');
  c.imageSmoothingEnabled=false;
  function coverage(){
   const pixels=c.getImageData(0,0,160,160).data;
   let n=0;
   for(let i=3;i<pixels.length;i+=4)if(pixels[i])n++;
   c.clearRect(0,0,160,160);
   return n;
  }
  for(const face of [-1,1])for(const [pull,frame] of [[0,10],[.2,16],[.4,17],[.6,18],[.9,19]]){
   c.drawImage(sheet,frame%4*44,(frame>>2)*44,44,44,0,0,44,44);
   const expected=coverage();
   for(const ring of pull?[false]:[true,false]){
    c.save();c.scale(.5,.5);
    traveller(c,{hanging:{x:160,y:160,face,pull,ring}},1,160,160);
    c.restore();
    if(!expected||coverage()!==expected)throw Error('Unexpected paint outside Prince pose '+frame);
   }
  }
 });
 // Ignore the chapter picker, where Orchard uses the full garden strip.
 await p.evaluate(()=>window.resetArtDraws());
 let n=0,result;
 const pawl=[];
 for(const {name,frame} of milestones){
  result=await p.evaluate(batch=>window.playFrames(batch),commands.slice(n,frame));n=frame;
  if(['edge','hang','click'].includes(name)){
   const travel=Math.round(64*result[5]);
   const width=10+Math.round(13*travel/64);
   await p.waitForFunction(width=>window.readArtDraws().some(d=>d.asset==='assets/echo/bower.png'&&d.crop.join(',')==='110,42,'+width+',16'),width,{timeout:3000});
   pawl.push(width);
  }
  await p.waitForTimeout(690);
  await p.screenshot({path:dir+name+'.png'});console.log(name,result);
 }
 assert.ok(result[1]);assert.deepEqual(errors,[]);
 assert.ok(pawl[0]===10&&pawl[1]>10&&pawl[1]<23&&pawl[2]===23,'pawl extends through a partial stroke before seating');
 const draws=await p.evaluate(()=>window.readArtDraws().filter(d=>/assets\/(echo|suncrane|observatory)\//.test(d.asset)||d.asset==='assets/orchard/garden.png'));
 const floor=draws.filter(d=>d.asset==='assets/orchard/garden.png');
 assert.ok(floor.length&&floor.every(({crop:[x,y,w,h]})=>x>=162&&x+w<=712&&y===0&&h===20),'only the continuous tread can be repeated over deeper masonry');
 assert.ok(draws.some(d=>d.asset==='assets/echo/bower.png'&&d.crop.join(',')==='62,46,48,39'),'both scrolls and lower collar fit the 78-unit lip');
 assert.ok(draws.length>=20);
 assert.deepEqual(draws.filter(d=>d.smoothing||d.dest.some((v,i)=>v!==d.crop[i+2])),[]);
 fs.writeFileSync(dir+'draws.json',JSON.stringify(draws));
}finally{await browser.close();server.close()}
