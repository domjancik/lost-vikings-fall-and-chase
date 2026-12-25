import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {traceArtwork} from './art-trace.mjs';
import {chairRun} from '../routes/chair.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[2]||1),phone=zoom===1.5;
const standDown=process.argv[3]==='stand-down';
const live=process.argv[3]==='live';
const scoreOnly=process.argv[3]==='score';
const endingOnly=scoreOnly||live||process.argv[3]==='dawn';
const dir='output/chair/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 const {commands,milestones}=chairRun();
 const skyline=[];

 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 if(scoreOnly)await p.addInitScript(()=>{
  const start=AudioBufferSourceNode.prototype.start;
  window.scoreStarts=[];
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer?.numberOfChannels===2&&this.buffer.duration>45)
    window.scoreStarts.push({loop:this.loop,offset:args[1],end:this.loopEnd});
   return start.apply(this,args);
  };
 });
 await traceArtwork(p,'/assets/chair/');
 // Observe the actual lens calls, including orbs outside the current viewport.
 await p.route('**/chair-glass.js*',route=>route.fulfill({contentType:'text/javascript',
  body:fs.readFileSync('dist/chair-glass.js','utf8').replace('function glaze(c,x,y,r,t,hardware,inside){',
    'function glaze(c,x,y,r,t,hardware,inside){if(r===10||r===11)window.orbProbe?.push([x,y,r,t]);')
 }));
 await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8').replace('step(s,consumeGameControls(),SIM_STEP);',"if(s.round!==20||window.liveEnding)step(s,consumeGameControls(),SIM_STEP);")+ `
 // Exercise DOM input bindings while keeping simulation ticks deterministic.
 const pressed=new Set(),keys={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:' ',sword:'z',action:'d',item:'q',interact:'e'};
 function dispatch(k,on){
  if(${phone}){
   if(k==='interact'&&s.machine.phase==='dawn'){
    if(on)canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:40}));
    return;
   }
   const el=document.querySelector('[data-key="'+({jump:'primary',sword:'primary',action:'secondary'}[k]||k)+'"]');
   el.setPointerCapture=()=>{}; // synthetic contacts cannot own browser capture
   el.dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup',{pointerType:'touch',pointerId:Object.keys(keys).indexOf(k)+1}));
  }else window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:keys[k]||k,code:keys[k]||k}));
 }
 window.finaleAge=()=>s.machine.age;
 window.workTime=()=>s.time;
 window.catchRim=async()=>{
  const {drawChair}=await import('/chair-render.js');
  const {sentries}=await import('/chair-volley.js');
  const m=s.machine,i=m.catches.findIndex(Boolean);
  const g=sentries(m,m.bottom-314)[i];
  const centerY=Math.round(g.y/2)*2;
  const view=document.createElement('canvas');view.width=60;view.height=40;
  const ctx=view.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.scale(.5,.5);ctx.translate(60-g.x,40-centerY);
  drawChair(ctx,s,{x:g.x-60,y:centerY-40},{width:120,height:80});
  // Glass rim pixels above and below the arrow's path remain intact.
  return [9,30].map(y=>Array.from(ctx.getImageData(28,y,4,1).data));
 };
 window.parkedView=async()=>{
  const {drawChair}=await import('/chair-render.js');
  const view=document.createElement('canvas');view.width=370;view.height=260;
  const ctx=view.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.scale(.5,.5);ctx.translate(-1040,-220);
  drawChair(ctx,s,{x:1040,y:220},{width:740,height:520});
  return view.toDataURL();
 };
 window.inspectWork=t=>{
  const old=s.time,clock=s.machine.skyTime;
  if(s.machine.phase==='dawn')s.machine.skyTime=t;else s.time=t;
  draw();s.time=old;s.machine.skyTime=clock;
 };
 let frames=0;
 window.playFrames=batch=>{
  for(const {id,...input} of batch){
   for(const k of pressed)if(!input[k]){dispatch(k,false);pressed.delete(k)}
   if(s.active!==id){
    if(${phone})document.querySelector('[data-hero="'+id+'"]').click();
    else{dispatch(String(id+1),true);dispatch(String(id+1),false)}
   }
   for(const k in input)if(!pressed.has(k)){dispatch(k,true);pressed.add(k)}
   step(s,consumeGameControls(),1/120);
   if(!${endingOnly||standDown}&&s.machine.hits&&['hoist','free'].includes(s.machine.phase)&&++frames%10===0)draw();
  }
  return [s.time,s.won,s.machine.phase,s.active];
 };`}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.locator('#start-picker .level-card[data-round="20"]').click({timeout:8000});
 await p.waitForFunction(()=>document.querySelector('#game').dataset.transition==='idle'&&JSON.parse(document.querySelector('#game').dataset.cycleArt||'{}').ready,null,{timeout:8000});
 if(scoreOnly){
  const playing=theme=>p.waitForFunction(t=>document.querySelector('#game').dataset.music===t,theme,{timeout:10000});
  await playing('pursuit');
  let previous=0;
  for(const [mark,theme] of [['rise','resistance'],['arc','resistance'],['release','homecoming'],['walk','homecoming'],['ascent','homecoming'],['after','homecoming'],['trace','homecoming'],['home','homecoming'],['served','homecoming']]){
   const {frame}=milestones.find(v=>v.name===mark);
   const result=await p.evaluate(batch=>window.playFrames(batch),commands.slice(previous,frame));
   previous=frame;
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   await playing(theme);
   console.log(mark,result[2],theme);
  }
  const starts=await p.evaluate(()=>window.scoreStarts);
  assert.deepEqual(starts.map(v=>v.offset),[0,0,0,0,36.95,60]);
  assert.equal(starts[4].end,60);
  assert.equal(starts[5].loop,false);
  assert.deepEqual(errors,[]);
 }else{
 // Inspect the native layer before architecture hides the flanks.
 const pile=await p.evaluate(async()=>{
  const {castoffs}=await import('/chair-render.js');
  let result;
  castoffs({drawImage(canvas,x,y,w,h){
   const {width,height}=canvas;
   const pixels=canvas.getContext('2d').getImageData(0,0,width,height).data;
   let left=width,right=-1,top=height,bottom=-1;
   for(let i=0;i<width*height;i++)if(pixels[i*4+3]){
    left=Math.min(left,i%width);right=Math.max(right,i%width);
    top=Math.min(top,Math.floor(i/width));bottom=Math.max(bottom,Math.floor(i/width));
   }
   result={png:canvas.toDataURL(),margins:[left,width-1-right,top],base:y+(bottom+1)*h/height};
  }});
  return result;
 });
 fs.writeFileSync(dir+'castoffs.png',Buffer.from(pile.png.split(',')[1],'base64'));
 assert.ok(pile.margins.every(v=>v>0),'Cropped workshop pile '+pile.margins);
 assert.equal(pile.base,1300);
 // A live horizontal color ramp must shift at the print front and
 // stay untouched outside the eight native rows of the effect.
 const displaced=await p.evaluate(async()=>{
  const {printFront}=await import('/nursery-field-optics.js');
  const a=document.createElement('canvas');a.width=112;a.height=48;
  const c=a.getContext('2d');c.imageSmoothingEnabled=false;
  c.scale(.5,.5);
  let min=Infinity;
  for(let tick=0;tick<36;tick++){
   for(let i=0;i<48;i++){c.fillStyle='rgb('+i+',0,0)';c.fillRect(0,i*2,224,2)}
   printFront(c,112,48,96,tick/18);
   const data=c.getImageData(0,0,112,48).data;
   let shifted=0;
   for(let y=0;y<48;y++)for(let x=0;x<112;x++){
    const red=data[(112*y+x)*4];
    if(red===y)continue;
    if(x<32||x>=80||y<20||y>=28)throw Error('print front escaped bounds');
    if(red<48)shifted++;
   }
   min=Math.min(min,shifted);
  }
  return min;
 });
 assert.ok(displaced>48);
 // The well has a fixed crown and a retractable pane. Its movement
 // must displace a live stripe without affecting the frame or open air.
 const lenses=await p.evaluate(async()=>{
  const {refractWell}=await import('/nightshift-render.js');
  return [78,62,49].map(pane=>{
   const a=document.createElement('canvas');a.width=96;a.height=80;
   const c=a.getContext('2d');c.scale(.5,.5);c.translate(0,-1100);
   c.fillStyle='black';c.fillRect(0,1100,192,160);
   c.fillStyle='lime';c.fillRect(114,1100,2,160);
   refractWell(c,96,pane,.4);
   const d=c.getImageData(0,0,96,80).data;
   let moved=0;
   for(let y=0;y<80;y++)for(let x=0;x<96;x++){
    const green=d[(y*96+x)*4+1];
    if(green===(x===57?255:0))continue;
    if(x<20||x>=76||y<12||y>=12+pane-30)throw Error('well lens escaped glass');
    if(x>57&&green>200)moved++;
   }
   return moved;
  });
 });
 assert.ok(lenses[0]>lenses[1]&&lenses[1]>lenses[2]&&lenses[2]>0,JSON.stringify(lenses));
 // Check real displacement with a synthetic stripe and an identical unmarked control.
 const probes=await p.evaluate(async()=>{
  const {glaze}=await import('/chair-glass.js');
  return [5,10,11,16,41].map(r=>{
   const stripe=65+Math.round(r*.38);
   function render(mark){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=130;
    const c=canvas.getContext('2d');c.fillRect(0,0,130,130);
    if(mark){c.fillStyle='lime';c.fillRect(stripe,0,1,130)}
    c.scale(.5,.5);glaze(c,130,130,r,0);
    return c.getImageData(0,0,130,130).data;
   }
   const a=render(true),b=render(false);
   let shifted=0,leaked=0;
   for(let i=0;i<a.length;i+=4){
    const x=i/4%130,y=Math.floor(i/520);
    if(x===stripe||a[i+1]===b[i+1])continue;
    if(Math.hypot(x-64.5,y-64.5)>r+.5)leaked++;
    else shifted++;
   }
   return {r,shifted,leaked};
  });
 });
 for(const probe of probes)assert.ok(probe.shifted>0&&!probe.leaked,JSON.stringify(probe));
 let n=0,result;
 for(const {name,frame} of milestones){
  if(standDown&&name!=='rest')continue;
  if(process.argv[3]==='workshop'&&name==='rise')break;
  if(endingOnly&&!['ascent','passing','world','answer','sleep','after','wake','trace','crossing','home','hill','light','usual','four','served','inspect','pause','drink','lowerCup','tomorrow','last','finish'].includes(name))continue;
  if(live&&skyline.length===4&&name!=='finish'){
   // Let the real audio loop observe every step of the two player-driven cues.
   if(name==='wake'||name==='crossing'){
    await p.evaluate(()=>window.liveEnding=true);
    await p.waitForFunction(t=>window.finaleAge()>=t,name==='wake'?18:23.96);
    if(phone)await p.locator('#game').tap();else await p.keyboard.press('e');
   }
   continue;
  }
  if(name==='finish'){
   await p.evaluate(()=>window.liveEnding=true);
   await p.locator('#win').waitFor({state:'visible',timeout:live?60000:10000});
   if(live){
    const {played,state}=await p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.audio));
    console.log(state,played.slice(-20));
    assert.equal(played.slice(played.lastIndexOf('wake')).filter(cue=>cue==='portal').length,1);
    for(const cue of ['wake','lens','portal','hallCreak','embers','hallCups'])assert.ok(played.includes(cue),cue);
   }
   assert.equal(await p.locator('#game').getAttribute('data-won'),'true');
   assert.equal(await p.locator('#win h2').innerText().then(t=>t.toLowerCase()),'four cups.');
   assert.match(await p.locator('#win p').innerText(),/first new light/i);
   break;
  }
  if(name==='world')await p.keyboard.down('ArrowUp');
  if(name==='answer'){await p.keyboard.up('ArrowUp');await p.keyboard.down('ArrowDown')}
  if(name==='sleep')await p.keyboard.up('ArrowDown');
  result=await p.evaluate(batch=>window.playFrames(batch),commands.slice(n,frame));n=frame;
  await p.waitForTimeout(160);assert.deepEqual(errors,[]);
  if(['inspect','pause','drink','lowerCup'].includes(name)){
   const shot=await p.evaluate(async()=>{
    const {gesture}=await import('/chair-cup.js');
    return {...gesture(window.finaleAge()),height:JSON.parse(document.querySelector('#game').dataset.camera).height};
   });
   assert.equal(shot.height,176);
   if(name==='inspect')assert.ok(shot.ear>0);
   if(name==='pause')assert.ok(shot.ear<0&&shot.tilt===0&&shot.y< -38);
   if(name==='drink')assert.ok(shot.ear<0&&shot.tilt===1&&shot.x>=-10);
   if(name==='lowerCup')assert.ok(shot.ear<0&&shot.tilt===0&&shot.y===-38);
  }
  if(['world','answer','sleep','after'].includes(name)){
   const camera=await p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.camera));
   const {x,y,width,height,look}=camera;
   assert.equal(look,0);
   assert.ok(x<2460&&x+width>2870&&y< -770&&y+height> -390,JSON.stringify(camera));
   skyline.push(camera);
  }
  if(['blocked','catch','charged','reversing'].includes(name)){
   const pixels=await p.evaluate(()=>window.catchRim());
   // The additive halo dithers by a channel value or two. Check all
   // eight texels against the lit gold and copper rim, not the backdrop.
   const rim=[[255,242,172,255],[212,142,63,255]];
   for(const [row,values] of pixels.entries()){
    assert.ok(values.every((v,i)=>Math.abs(v-rim[row][i%4])<=2),'Broken glass rim during '+name);
   }
  }
  if(name==='rest'){
   const [now,later]=await p.evaluate(()=>[0,17].map(dt=>{
    window.orbProbe=[];
    window.inspectWork(dt+window.workTime());
    const calls=window.orbProbe;delete window.orbProbe;
    return calls;
   }));
   const parked=await p.evaluate(()=>window.parkedView());
   fs.writeFileSync(dir+'parked.png',Buffer.from(parked.split(',')[1],'base64'));
   assert.equal(now.length,7);
   assert.deepEqual(now.filter(o=>o[2]===11).map(o=>o[1]),[620,620]);
   assert.deepEqual(later,now,'All workshop orbs stay parked with their animation clocks stopped');
  }
  if(name==='start'||name==='after'){
   const stages=new Set();
   for(const t of name==='start'?[1,2,3.4,5,7,9,13,19,22,25]:[18,25,31,46]){
    const data=await p.evaluate(t=>{window.inspectWork(t);return document.querySelector('#game').toDataURL()},t);
    stages.add(data);
    fs.writeFileSync(dir+name+'-'+t+'.png',Buffer.from(data.split(',')[1],'base64'));
   }
   assert.equal(stages.size,name==='start'?10:4);
   await p.waitForTimeout(120);
  }
  await p.screenshot({path:dir+name+'.png'});console.log(name);
 }
 if(!standDown&&process.argv[3]!=='workshop'){
  assert.equal(skyline.length,4);
  assert.equal(result[2],'dawn');assert.deepEqual(errors,[]);
  const draws=await p.evaluate(()=>window.readArtDraws());
  assert.ok(draws.length>=20);
  assert.deepEqual(draws.filter(d=>d.smoothing||d.dest.some((v,i)=>v!==d.crop[i+2])),[]);
  fs.writeFileSync(dir+(endingOnly?'dawn-draws.json':'draws.json'),JSON.stringify(draws));
  if(phone)await p.locator('#next-round').tap();else await p.keyboard.press('Enter');
  await p.waitForFunction(()=>document.querySelector('#game').dataset.round==='11',null,{timeout:6000});
  assert.deepEqual(errors,[]);
 }
 }
}finally{await browser.close();server.close()}
