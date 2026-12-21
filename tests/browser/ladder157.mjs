import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
const {PNG}=require('pngjs');
const source=path=>PNG.sync.read(fs.readFileSync(path));
const ladder=source('assets/platform56/ladder.png');
const alpha=(im,x,y)=>im.data[(y*im.width+x)*4+3];
const rungTop=Array.from({length:13},(_,i)=>i).find(i=>alpha(ladder,12,i)>0);
const baseline=process.argv[2]==='baseline';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const out='output/ladder157/'+(process.argv[2]||'review');
fs.mkdirSync(out,{recursive:true});
const server=await createDevServer();
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 for(const [name,width,height,zoom] of [['1x',1440,900,1],['2x',1440,900,2],['mobile',430,780,1.5]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:name==='mobile',hasTouch:name==='mobile'});
  const errors=[],sheets={};
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',async r=>{
   const url=new URL(r.url()).pathname;
   if(/\/(erik|olaf|baleog)-(native|climb).png/.test(url))sheets[url]=createHash('sha256').update(await r.body()).digest('hex');
  });
  await page.addInitScript(z=>{
   localStorage.setItem('last-call-zoom',String(z));
   localStorage.setItem('last-call-story-cards','off');
   localStorage.setItem('last-call-sound','off');
   const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
   proto.drawImage=function(image,...args){
    if(window.climbTrace&&image.src?.includes(window.climbName+'-')&&args.length===8){
     const m=this.getTransform();
     window.climbTrace.push([image.src.split('/').pop(),...args.slice(0,4),m.e,m.f,m.a,m.d,...args.slice(4)]);
    }
    if(window.climbTrace&&image.src?.includes('/platform56/ladder.png')&&args.length===8&&args[4]===396){
     const m=this.getTransform();
     window.rungs.push([m.e+args[4]*m.a,m.f+args[5]*m.d]);
    }
    return draw.call(this,image,...args);
   };
  },zoom);
  await page.route('**/src/app/game.js*',async route=>{
   const response=await route.fetch(),body=(await response.text()).replace('function loop(now){','function loop(now){if(window.lockLadder){draw();requestAnimationFrame(loop);return;}');
   await route.fulfill({response,body:body+'\nwindow.ladderReview=()=>({s,draw,tick(input){syncHeroArt();step(s,input,SIM_STEP);renderAlpha=1;}});'});
  });
  await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  await page.locator('#start-picker .level-card[data-round="3"]').click();
  await page.waitForFunction(z=>{const d=document.querySelector('#game').dataset;return window.ladderReview&&d.round==='3'&&d.transition==='idle'&&JSON.parse(d.heroArt||'{}').ready&&JSON.parse(d.cycleArt||'{}').ready&&JSON.parse(d.camera).zoom===z;},zoom);
  const records=[];
  for(const [id,up,label] of [[0,false,'erik'],[1,false,'baleog'],[2,false,'olaf'],[2,true,'olaf-up']]){
   await page.evaluate(({id,up})=>{
    window.lockLadder=true;
    const {s}=ladderReview();s.active=id;
    for(const h of s.heroes){
     const x=h.id===id?420:110+h.id*68,y=h.id===id?630:756;
     Object.assign(h,{x,prevX:x,y,prevY:y,ground:true,vx:0,vy:0,face:id===1||up?-1:1,land:0,turn:false,climbing:false,climbPhase:0,climbLastY:y});
    }
    Object.assign(s.heroes[2],{shield:true,shieldPose:up?1:.4,shieldUp:up});
    window.climbName=['erik','baleog','olaf'][id];
   },{id,up});
   await page.waitForTimeout(450);
   const {data,frames}=await page.evaluate(()=>{
    const {s,draw,tick}=ladderReview(),h=s.heroes[s.active],game=document.querySelector('#game');
    const board=document.createElement('canvas');const z=JSON.parse(game.dataset.camera).zoom;board.width=13*84*z;board.height=3*128*z;
    const ctx=board.getContext('2d'),frames=[];
    ctx.imageSmoothingEnabled=false;ctx.scale(z,z);
    function capture(stage,index){
     window.climbTrace=[];window.rungs=[];draw();
     const d=game.dataset,camera=JSON.parse(d.camera),pose=JSON.parse(d.animations)[h.id];
     const y=Math.round(h.y/2)*2;
     frames.push({stage,index,y,worldY:h.y,x:h.x,skin:h.skin,camera,pose,trace:window.climbTrace,rungs:window.rungs,contacts:JSON.parse(d.ladderContacts||'null')});
     window.climbTrace=null;
     const row=stage==='up'?0:stage==='hold'?1:2;
     if(index%4===3)ctx.drawImage(game,h.x-camera.x-42,y-camera.y-62,84,128,84*Math.floor(index/4),128*row,84,128);
    }
    for(let i=0;i<52;i++){tick({up:true});capture('up',i);}
    for(let i=0;i<52;i++){tick({});if(i%4===3)capture('hold',i);}
    for(let i=0;i<52;i++){tick({down:true});capture('down',i);}
    return {data:board.toDataURL().split(',')[1],frames};
   });
   fs.writeFileSync(out+'/'+name+'-'+label+'.png',Buffer.from(data,'base64'));
   await page.screenshot({path:out+'/'+name+'-'+label+'-scene.png'});
   for(const f of frames){assert.equal(f.camera.zoom,zoom);assert.equal(f.skin,'imagegen90');assert.equal(f.pose.pose,'climb');assert.equal(f.x,420);}
   assert.equal(frames.at(-1).worldY,630);
   const key=f=>JSON.stringify([f.y,f.trace.map(a=>a.slice(0,5))]);
   const changes=frames.slice(52,65).filter(f=>key(f)!==key(frames[51])).length;
   const mismatch=frames.slice(65,-1).filter((f,i)=>key(f)!==key(frames[50-i])).length;
   if(!baseline){
    assert.equal(changes,0,'a stopped grip changed');
    assert.equal(mismatch,0,'reversing changed the pose at the same height');
    const sheet=source('assets/vikings'+(id===2?170:168)+'/'+label.split('-')[0]+'-climb.png');
    const phases=new Set();
    for(const f of frames){
     const phase=((f.y+44-380-rungTop*2)/2%26+26)%26;
     phases.add(phase);
     const [file,sx,sy,w,h,tx,ty,scaleX,scaleY,dx,dy,dw,dh]=f.trace.find(a=>a[0].endsWith('-climb.png'))||[];
     assert.ok(file,'missing actual ladder sheet draw');
     assert.deepEqual([w,h,dw,dh,scaleX,scaleY],[80,80,160,160,.5,.5]);
     assert.equal(sy/80*8+sx/80,phase+(up?32:0));
     const left=phase<11||phase>=24,bootX=left?44:35,palmX=up?47:left?33:46,offset=phase%13>=11?13:0;
     assert.deepEqual(f.contacts,{cell:phase+(up?32:0),handX:palmX,handY:46-phase%13+offset,bootX,sole:70-phase%13+offset});
     for(const [part,x,y] of [['boot',bootX,70-phase%13+offset],['palm',palmX,46-phase%13+offset]]){
      const actualX=tx+dx*scaleX+x,actualY=ty+dy*scaleY+y;
      const rung=f.rungs.find(([lx,ly])=>actualY-ly===rungTop+(part==='boot'?0:2)&&alpha(ladder,actualX-lx,actualY-ly)===255);
      assert.ok(rung,'missing rung at '+[part,label,phase,actualX,actualY]);
      assert.equal(alpha(sheet,sx+x,sy+y-(part==='boot'?1:0)),255,'invisible '+[part,label,phase]);
      if(part==='boot')assert.equal(alpha(sheet,sx+x,sy+y),0,'boot inside rung '+[label,phase]);
     }
    }
    assert.equal(phases.size,26);
   }
   console.log(name,label,{changes,mismatch});
   records.push({label,changes,mismatch,frames});
  }
  assert.deepEqual(errors,[]);
  if(!baseline)for(const hero of ['erik','baleog','olaf'])for(const kind of ['native','climb']){
   const path='assets/vikings'+(hero==='olaf'&&kind==='climb'?170:168)+'/'+hero+'-'+kind+'.png';
   assert.equal(sheets['/'+path],createHash('sha256').update(fs.readFileSync(path)).digest('hex'));
  }
  fs.writeFileSync(out+'/'+name+'.json',JSON.stringify({sheets,records,errors},null,2));
  await page.close();
 }
}finally{await browser.close();server.close();}
