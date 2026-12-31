import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {stages} from '../../src/app/debug-stages.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const [label,first='1',last='16',scales='1,2,1.5',mode='route']=process.argv.slice(2);
assert.match(label,/^[\w-]+$/);
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const errors=[];
try{
 const body=fs.readFileSync('dist/game.js','utf8').replace('function loop(now){','function loop(now){return;')+`
 window.sampleScene=async(id,z,seconds)=>{
  zoom=z;document.querySelector('#zoom').textContent=z+'×';
  loadLevel('fall',id);advanceLevelTransitions(ENTRY_DURATION);
  const probe=Array.isArray(seconds);
  const missed=window.missRepair;
  const checkpoint=await seekStage(id,missed?11:probe?seconds[0]:seconds);
  s=checkpoint.state;elapsed=checkpoint.seconds;accumulator=0;renderAlpha=1;
  if(missed){
   for(let t=0;t<Math.round((seconds-11)*120);t++)step(s,{},1/120);
   const {tender,inspectors}=s.machine;
   if(seconds<14?!(tender.work>0&&inspectors[2].hp===0):inspectors[2].hp!==1)
    throw Error('Lost gallery repair at '+seconds);
  }
  if(probe){
   const [,x,actor,ticks]=seconds;
   if(typeof x==='string'){
    s.active=actor;
    Object.assign(s.heroes[actor],{x:id===15?560:420,y:s.level.floors[0].y-44,ground:true,vx:0,vy:0});
    step(s,{},1/120);
    for(let i=0;i<ticks;i++)step(s,{[x]:x==='right'||i===0},1/120);
   }else{
   if(x===4540){s.machine.hatch=1;step(s,{},1/120)}
   const ladder=s.level.ladders.find(l=>l.x===x);
   s.active=actor;
   const sole=Math.min(ladder.bottom,x===3008?1390:Infinity);
   Object.assign(s.heroes[actor],{x,y:sole-44,ground:true,vx:0,vy:0});
   for(let n=0;n<ticks;n++)step(s,{up:true},1/120);
   if(!s.heroes[actor].climbing||s.heroes[actor].form<0)throw Error('missed climb '+seconds);
   }
  }
  syncHeroArt();select(s.active);
  const v=orbitViewport(s,viewportSize(canvas.clientWidth,canvas.clientHeight,zoom));
  const target=cameraTarget(orbitCameraFocus(s,clockworkView(s,v).focus),v,cameraBounds(v));
  for(let i=0;i<240;i++){
   cameraX=target.x;cameraY=target.y;cameraTime=0;window.crops=new Set();window.cells=[];draw();
   if(JSON.parse(canvas.dataset.cycleArt||'{}').ready&&JSON.parse(canvas.dataset.heroArt||'{}').ready)
    return {car:s.machine?.car,actorX:s.heroes[s.active].x,cells:window.cells,clear:[...document.querySelectorAll('.clear-view')].map(n=>n.id||n.dataset.hero||n.className),crops:[...window.crops],name:s.level.name,time:s.time,active:s.active};
   await new Promise(requestAnimationFrame);
  }
  throw Error('Art did not settle '+id);
 };`;
 for(const z of scales.split(',').map(Number)){
  assert.ok([1,1.5,2].includes(z));
  const p=await browser.newPage(mode==='portrait'?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:mode==='touch'||z===1.5?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1120,height:576}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
  await p.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
   proto.drawImage=function(img,...args){
    if(window.crops&&img.src&&args.length===8){
     const [x,y,w,h]=args;
     if(/(native-parts|motion|climb|native-poses|prince|stride)\.png/.test(img.src)){
      const m=this.getTransform();
      window.cells.push([new URL(img.src).pathname,x,y,w,h,Math.abs(m.a*args[6]),Math.abs(m.d*args[7]),this.imageSmoothingEnabled]);
     }
     if(!args.every(Number.isFinite)||x<0||y<0||x+w>img.naturalWidth+.001||y+h>img.naturalHeight+.001)
      window.crops.add([new URL(img.src).pathname,x,y,w,h,img.naturalWidth,img.naturalHeight].join(' '));
    }
    return draw.call(this,img,...args);
   };
  });
  await p.route('**/game.js*',route=>route.fulfill({contentType:'text/javascript',body}));
  await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?relief=momentum');
  await p.waitForFunction(()=>typeof window.sampleScene==='function',null,{timeout:90000}).catch(e=>{throw new Error(errors.join('\n')||e.message)});
  if(mode==='repair')await p.evaluate(()=>window.missRepair=true);
  for(const [index,id] of campaignOrder('fall',22).entries()){
   const chapter=index+1;
   if(chapter<+first||chapter>+last)continue;
   const dir='output/sweep/'+label+'/'+chapter+'/';
   fs.mkdirSync(dir,{recursive:true});
   const report=[];
   const samples=mode==='stride'||mode==='old-stride'?Array.from({length:8},(_,i)=>
    [[1,'right',id===15?0:2,id===15?12+Math.round(i*144/23):12+Math.round(i*4.8)],'Stride']):
    mode==='continuity'?(id===15?[0]:[0,2]).flatMap(h=>[0,8,13,18,23,28,33,38,43,48,53,58,63,68,73].map(t=>[[1,'right',h,t],'Start'])):
    mode==='prince-jump'?[0,8,25,40,58,74,88,104,111,120,140].map(t=>[[1,'jump',0,t],'Leap']):
    mode==='repair'?[[11,'Approach'],[12.5,'Print'],[14.25,'Aim'],[15,'Fire']]:
    mode==='actions'?(id===15?[[73,'Open'],[74,'Glide'],[74.25,'Glide return'],[75,'Float']]:
    [...[1,2].flatMap(h=>[8,40,68].map(t=>[[1,'jump',h,t],'Jump'])),[[1,'action',2,4],'Block'],[[1,'action',1,28],'Cut'],
     ...[0,1,2].flatMap(h=>[14,26,38,50].map(t=>[[1,'right',h,t],'Walk']))]):
    mode==='edges'?[0,1,2].flatMap(hero=>[1,3,334,338].map(t=>[[1,4540,hero,t],t<4?'Mount':'Landing'])):
    mode==='climb'?[0,1,2].flatMap(hero=>(hero===2?[22,27,32,37,43,48,54,59]:[22,32,43,54]).map(t=>[[1,1990,hero,t],'Climb'])):
    mode==='hud'||mode==='portrait'||mode==='touch'?[[123,'Winch'],[124.6,'Plunger'],[125.4,'Eject']]:
    [[1,'Arrival'],...stages[id],['exit','Departure']];
   for(const [time,stage] of samples){
    const sample=await p.evaluate(args=>window.sampleScene(...args),[id,z,time]);
    assert.deepEqual(sample.crops,[],JSON.stringify({id,time,z,crops:sample.crops}));
    if(mode==='actions'&&!['Walk','Cut'].includes(stage))assert.ok(sample.cells.some(([file])=>file.endsWith('/motion.png')),JSON.stringify(sample));
    if(mode==='climb')assert.ok(sample.cells.some(([file,,y,,h])=>
     time[2]===0?file.endsWith('/motion.png')&&y===0:time[2]===1?file.endsWith('/climb.png')&&y===0:file.endsWith('/native-parts.png')&&h===41),JSON.stringify(sample));
    if(mode==='repair'&&time===15&&z===1.5)assert.ok(sample.clear.includes('0'),'departing orb hidden by picker');
    if(mode==='portrait'&&time===123){
     const camera=await p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.camera));
     assert.ok(camera.x<=sample.car-20&&camera.x+camera.width>=sample.actorX+20,JSON.stringify(camera));
    }
    if(mode==='hud'&&z===2){
     const camera=await p.evaluate(()=>JSON.parse(document.querySelector('#game').dataset.camera));
     assert.ok(camera.y<=54&&camera.y+camera.height>=448,JSON.stringify(camera));
    }
    const path=dir+z+'x-'+time+'.png';
    await p.screenshot({path,animations:'disabled'});
    report.push({id,stage,path,...sample});
    fs.writeFileSync(dir+z+'x.json',JSON.stringify(report,null,2));
   }
   if(mode==='continuity'){
    for(const h of id===15?[0]:[0,2]){
     const start=id===15?0:h===2?8:16,idle=id===15?24:h===2?28:30;
     const keys=report.filter(r=>r.active===h).map(r=>r.cells.filter(([src])=>src.endsWith('/stride.png')).map(([,x,y])=>y/44*4+x/44));
     assert.ok(keys[0].includes(idle),JSON.stringify(keys));
     for(let i=start;i<start+8;i++)assert.ok(keys.some(row=>row.includes(i)),JSON.stringify(keys));
    }
   }
   if(mode==='prince-jump'){
    const keys=report.map(sample=>{
     const cell=sample.cells.find(([file,,y])=>file.endsWith('/prince.png')||(file.endsWith('/stride.png')&&y===264));
     assert.ok(cell,'missing Prince in '+sample.path);
     return cell[2]===264?cell[1]/44:cell[2]/44*4+cell[1]/44;
    });
    assert.ok(keys[0]===0&&keys.includes(9)&&keys.indexOf(8)>keys.indexOf(9)&&keys.includes(1)&&keys.at(-1)===0,JSON.stringify(keys));
   }
   if(mode==='stride'){
    const keys=report.map(sample=>{
     const cell=sample.cells.find(([file,,y])=>file.endsWith('/stride.png')&&y<176);
     assert.ok(cell,'missing stride '+JSON.stringify(sample.cells));
     assert.deepEqual(cell.slice(3),[44,44,44,44,false]);
     return cell[2]/44*4+cell[1]/44;
    });
    assert.deepEqual(keys,Array.from({length:8},(_,i)=>id===15?(i+2)%8:i+8));
   }
   if(mode==='climb'){
    for(const [hero,file,height,count] of [[0,'motion',44,4],[1,'climb',44,4],[2,'native-parts',41,8]]){
     const columns=new Set(report.filter(r=>r.active===hero).flatMap(r=>r.cells)
      .filter(([src,,y,,h])=>src.endsWith('/'+file+'.png')&&y===0&&h===height).map(c=>c[1]));
     assert.equal(columns.size,count,'rendered ladder keys for '+file+' at '+z);
    }
   }
   if(mode==='actions'&&id===13){
    for(const [hero,y] of [4,80,166].entries()){
     const steps=report.filter(r=>r.active===hero&&r.stage==='Walk').flatMap(r=>r.cells)
      .filter(([file,,top])=>hero===1?file.endsWith('/native-poses.png')&&top===y:
       file.endsWith('/stride.png')&&Math.floor(top/88)===(hero===2?1:2));
     assert.ok(new Set(steps.map(c=>c.slice(1,3).join())).size>=3,'frozen walk '+hero);
    }
    for(const actor of [1,2]){
     const jump=report.filter(r=>r.active===actor&&r.stage==='Jump').flatMap(r=>r.cells)
      .filter(([file,,top])=>file.endsWith('/motion.png')&&top===actor*44);
     assert.deepEqual(jump.map(c=>c[1]),[44,88,132]);
    }
   }
   if(mode==='actions'&&id===15){
    const grips=new Set(report.flatMap(r=>r.cells).filter(([src,,y])=>src.endsWith('/motion.png')&&y===132).map(c=>c[1]));
    assert.deepEqual([...grips].sort((a,b)=>a-b),[88,132]);
   }
   console.log(chapter,z,report.length,'captures',new Set(report.flatMap(a=>a.crops)).size,'suspect crops');
  }
  await p.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
