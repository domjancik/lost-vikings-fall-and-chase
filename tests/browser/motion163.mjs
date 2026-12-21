import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate,REVIEW_SHEETS} from './review-skin.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out='output/gait-review/'+(process.argv[2]||'163');fs.mkdirSync(out,{recursive:true});
const server=await createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
try{
for(const [name,width,height,zoom] of [['1x',1440,900,1],['2x',1440,900,2],['mobile',430,780,1.5]]){
 if(process.argv[3]&&!process.argv[3].includes(name))continue; const page=await browser.newPage({viewport:{width,height},isMobile:name==='mobile',hasTouch:name==='mobile'});
 const errors=[],sheets={};
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',async r=>{const url=new URL(r.url()).pathname;if(url.endsWith("/erik-swim-native.png")||url.endsWith("/rest.png")||url.endsWith("/bow-walk.png")||/\/(erik|olaf|baleog)-native.png/.test(url))sheets[url]=createHash('sha256').update(await r.body()).digest('hex');});
 await page.addInitScript(z=>{localStorage.setItem('last-call-zoom',String(z));localStorage.setItem('last-call-story-cards','off');localStorage.setItem('last-call-sound','off')},zoom);
 await page.route('**/src/app/game.js*',async route=>{
 const response=await route.fetch(),body=(await response.text()).replace('function loop(now){','function loop(now){if(window.lockGait){draw();requestAnimationFrame(loop);return;}');
 await route.fulfill({response,body:body+'\nwindow.gait=()=>({s,draw,paintTick(input){step(s,input,1/120);step(s,input,1/120);renderAlpha=1;cameraTime=performance.now()-1000/60;draw();}});'});
 });
 await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await page.locator('#start-picker .level-card[data-round="3"]').click();
 await page.waitForFunction(z=>{const d=document.querySelector('#game').dataset;return window.gait&&d.round==='3'&&d.transition==='idle'&&JSON.parse(d.heroArt||'{}').ready&&JSON.parse(d.cycleArt||'{}').ready&&JSON.parse(d.camera).zoom===z;},zoom,{timeout:25000}).catch(async e=>{console.log(errors,await page.evaluate(()=>{const d=document.querySelector('#game').dataset;return [d.round,d.transition,d.heroArt,d.cycleArt?.slice(0,180),d.camera]}));throw e});
 await page.evaluate(()=>{window.lockGait=true;const {s}=gait();s.active=1;for(const h of s.heroes)Object.assign(h,{x:160+h.id*94,prevX:160+h.id*94,y:756,prevY:756,ground:true,vy:0,land:0,turn:false});});
 await page.waitForTimeout(500);
 if(process.argv.includes('--glide')){
  const result=await page.evaluate(()=>{
   const {s,paintTick}=gait(),o=s.heroes[2],game=document.querySelector('#game');
   s.active=2;
   Object.assign(o,{x:1920,y:490,ground:false,shieldUp:true,shield:true,shieldPose:1,vx:150,vy:100});
   const proto=CanvasRenderingContext2D.prototype,old=proto.drawImage,frames=[];
   let point;
   proto.drawImage=function(image,...args){
    if(image.src?.endsWith('/olaf-native.png')&&args[1]===560){
     const m=this.getTransform();
     point=[m.e,m.f];
    }
    return old.call(this,image,...args);
   };
   try{
    for(let i=0;i<270;i++){
     point=null;
     paintTick(i<120?{right:true}:{left:true});
     if(!point)throw Error('missing glide '+i+' '+JSON.stringify([o.x,o.y,o.vx,o.vy]));
     frames.push(point);
    }
   }finally{proto.drawImage=old}
   return [[80,120],[220,270]].map(([a,b])=>[0,1].map(axis=>{
    const positions=frames.slice(a,b).map(p=>p[axis]);
    return Math.max(...positions)-Math.min(...positions);
   }));
  });
  console.log(name,result);assert.deepEqual(result,[[0,0],[0,0]]);
  assert.deepEqual(errors,[]);await page.close();continue;
 }
 if(process.argv.includes('--passengers')){
  const result=await page.evaluate(z=>{
   const {s,paintTick}=gait(),[e,b,o]=s.heroes,game=document.querySelector('#game');
   Object.assign(o,{x:412,y:950,ground:true,shield:true,shieldUp:true,shieldPose:1});
   for(const h of [e,b])Object.assign(h,{x:412+(h.id?16:-16),y:870,support:2,ground:true});
   s.active=2;
   const proto=CanvasRenderingContext2D.prototype,old=proto.drawImage;
   const deck=[],frames=[],board=document.createElement('canvas');board.width=8*120*z;board.height=4*210*z;
   const g=board.getContext('2d');g.imageSmoothingEnabled=false;g.scale(z,z);
   proto.drawImage=function(image,...args){
    if(args.length===8&&args[6]===160&&/\/(olaf-climb|rest)\.png/.test(image.src)){
     const m=this.getTransform();deck.push([2*m.e,2*m.f]);
    }
    return old.call(this,image,...args);
   };
   try{
    for(let i=0;i<240;i++){
     deck.length=0;
     paintTick(i<120?{up:true}:i<150?{}:{down:true});
     const [carrier,left,right]=deck;
     if(!right||left[0]!==carrier[0]-16||right[0]!==carrier[0]+16||left[1]!==carrier[1]-80||right[1]!==carrier[1]-80)throw Error(JSON.stringify({i,deck}));
     frames.push(carrier[1]);
     if(i%7===0&&i<224){
      const j=i/7;
      g.drawImage(game,carrier[0]-60,carrier[1]-150,120,210,j%8*120,Math.floor(j/8)*210,120,210);
     }
    }
    Object.assign(o,{y:339});deck.length=0;paintTick({up:true});paintTick({up:true});
    if(o.y!==336||deck.at(-1)[1]!==deck.at(-3)[1]-80)throw Error('deck contact');
   }finally{proto.drawImage=old}
   return {frames,data:board.toDataURL().split(',')[1]};
  },zoom);
  fs.writeFileSync(out+'/'+name+'-passengers.png',Buffer.from(result.data,'base64'));
  const cruise=result.frames.slice(60,116),spread=Math.max(...cruise)-Math.min(...cruise);
  console.log(name,'vertical spread',spread);assert.ok(spread<=2);
  assert.deepEqual(errors,[]);await page.close();continue;
 }
 if(process.argv.includes('--rest')){
  const data=await page.evaluate(z=>{
   const {s,draw}=gait(),game=document.querySelector('#game'),board=document.createElement('canvas');
   board.width=8*96*z;board.height=4*112*z;
   const ctx=board.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.scale(z,z);
   for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const h=s.heroes[Math.min(2,j)],up=j===3;
    Object.assign(h,{vx:0,face:i<4?1:-1,shieldUp:up,shieldPose:up?1:.4,shield:h.id===2,
     animTime:(4+i%4+.2-[0,1.4,2.8][h.id])/[2.7,2.2,2.4][h.id]});
    draw();
    const cam=JSON.parse(game.dataset.camera),p=JSON.parse(game.dataset.animations)[h.id];
    if(p.pose!==(up?'overhead':'idle')||p.frame!==i%4)throw Error(JSON.stringify(p));
    ctx.drawImage(game,h.x-cam.x-48,h.y-cam.y-56,96,112,i*96,j*112,96,112);
   }
   return board.toDataURL().split(',')[1];
  },zoom);
  const hash=sheets['/assets/vikings173/rest.png'];
  assert.equal(hash,createHash('sha256').update(fs.readFileSync('assets/vikings173/rest.png')).digest('hex'));
  fs.writeFileSync(out+'/'+name+'-rest.json',JSON.stringify({hash,zoom,sheets}));
  fs.writeFileSync(out+'/'+name+'-rest.png',Buffer.from(data,'base64'));
  const rider=await page.evaluate(async z=>{
   const {cycleStep}=await import('/src/campaigns/machines/cycle-campaign.js');
   const {s,draw}=gait(),game=document.querySelector('#game'),[e,b,o]=s.heroes;
   Object.assign(o,{x:254,prevX:254,face:1});s.active=2;
   Object.assign(b,{x:100,prevX:100});
   Object.assign(e,{x:254,prevX:254,y:o.y-80,prevY:o.y-80,support:2});
   const board=document.createElement('canvas');board.width=4*96*z;board.height=192*z;
   const g=board.getContext('2d');g.imageSmoothingEnabled=false;g.scale(z,z);
   const seen=new Set();
   for(let i=0;i<240;i++){
    cycleStep(s,{},1/120);
    if(e.support!==2||e.y+44!==o.y-36)throw Error('passenger slipped');
    if(i%6)continue;
    draw();
    const cam=JSON.parse(game.dataset.camera),p=JSON.parse(game.dataset.animations)[2];
    if(seen.has(p.frame)||p.pose!=='overhead')continue;
    seen.add(p.frame);
    g.drawImage(game,o.x-cam.x-48,o.y-cam.y-136,96,192,p.frame*96,0,96,192);
   }
   if(seen.size!==4)throw Error('incomplete overhead cycle');
   return board.toDataURL().split(',')[1];
  },zoom);
  fs.writeFileSync(out+'/'+name+'-rider.png',Buffer.from(rider,'base64'));
  assert.deepEqual(errors,[]);await page.close();continue;
 }
 if(process.argv.includes('--bow-walk')){
  const result=await page.evaluate(async()=>{
   const {cycleStep}=await import('/src/campaigns/machines/cycle-campaign.js');
   const {s,draw}=gait(),h=s.heroes[1],game=document.querySelector('#game');
   const board=document.createElement('canvas'),frames=[];
   const scale=JSON.parse(game.dataset.camera).zoom,w=152*scale,b=106*scale;
   board.width=8*w;board.height=12*b;
   const g=board.getContext('2d');g.imageSmoothingEnabled=false;
   for(const crew of [s.heroes[0],s.heroes[2]])crew.prevX=crew.x=50+crew.id*12;
   for(let i=0;i<96;i++){
    cycleStep(s,{right:i<42,left:i>=42&&i<84,action:[9,32,58,82].includes(i)},1/60);
    draw();
    const cam=JSON.parse(game.dataset.camera),pose=JSON.parse(game.dataset.animations)[1];
    frames.push({i,face:h.face,x:h.x,vx:h.vx,ground:h.ground,walk:h.walk,shots:JSON.parse(game.dataset.shots),...pose});
    g.drawImage(game,Math.round(h.x-cam.x)-(h.face===1?48:104),Math.round(h.y-cam.y)-54,152,106,i%8*w,Math.floor(i/8)*b,w,b);
   }
   return {data:board.toDataURL().split(',')[1],frames};
  });
  const hash=sheets['/assets/vikings169/bow-walk.png'];
  assert.equal(hash,createHash('sha256').update(fs.readFileSync('assets/vikings169/bow-walk.png')).digest('hex'));
  fs.writeFileSync(out+'/'+name+'-moving.png',Buffer.from(result.data,'base64'));
  fs.writeFileSync(out+'/'+name+'-moving.json',JSON.stringify({hash,zoom,frames:result.frames}));
  for(const face of [-1,1]){
   const run=result.frames.filter(f=>f.face===face&&f.pose==='bow'&&f.ground&&Math.abs(f.vx)>7);
   assert.ok(new Set(run.map(f=>Math.floor(f.walk*72/112)%8)).size>=3);
   const arrows=run.flatMap(f=>f.shots).filter(p=>p.kind==='arrow'&&Math.sign(Math.cos(p.angle))===face);
   assert.ok(arrows.length>0);
   assert.ok(arrows.every(p=>p.y===756&&Math.abs(Math.sin(p.angle))<1e-6));
  }
  assert.deepEqual(errors,[]);
  await page.close();continue;
 }
 if(process.argv.includes('--erik-turn')){
  const turn=await page.evaluate(async()=>{
   const {cycleStep}=await import('/src/campaigns/machines/cycle-campaign.js');
   const {s,draw}=gait(),h=s.heroes[0],game=document.querySelector('#game');
   const board=document.createElement('canvas'),frames=[];
   board.width=12*108;board.height=10*112;
   const g=board.getContext('2d');
   s.active=0;
   for(const crew of s.heroes.slice(1))crew.prevX=crew.x=65+crew.id*12;
   for(let i=0;i<120;i++){
    cycleStep(s,{right:i>=6&&i<44,left:i>=44&&i<82},1/60);draw();
    const cam=JSON.parse(game.dataset.camera),pose=JSON.parse(game.dataset.animations)[0];
    frames.push({i,face:h.face,x:h.x,vx:h.vx,...pose});
    g.drawImage(game,Math.round(h.x-cam.x)-54,h.y-cam.y-56,108,112,i%12*108,Math.floor(i/12)*112,108,112);
   }
   return {data:board.toDataURL().split(',')[1],frames};
  });
  fs.writeFileSync(out+'/'+name+'-turn.png',Buffer.from(turn.data,'base64'));
  fs.writeFileSync(out+'/'+name+'-turn.json',JSON.stringify(turn.frames));
  assert.ok([1,-1].every(face=>turn.frames.some(f=>f.face===face&&f.pose==='run')));
  assert.equal(turn.frames.at(-1).pose,'idle');
  await page.close();continue;
 }
 const records=[];
 for(const face of [1,-1])for(const up of [false,true]){
 const key=name+'-'+(face===1?'right':'left')+'-'+(up?'up':'front');
 const {data,frames}=await page.evaluate(({face,up})=>{
 const {s,draw}=gait(),game=document.querySelector('#game'),o=document.createElement('canvas');o.width=8*98;o.height=3*110;const g=o.getContext('2d');g.imageSmoothingEnabled=false;
 const frames=[];
 for(let i=0;i<8;i++){for(const h of s.heroes)Object.assign(h,{face,vx:face*130,walk:(i+.25)*[128,112,104][h.id]/72,...(h.id===2?{shieldPose:up?1:.4,shieldUp:up,shield:true}:{})});draw();
 const d=game.dataset,camera=JSON.parse(d.camera);frames.push({camera,poses:JSON.parse(d.animations),shadows:JSON.parse(d.shadows),heroes:JSON.parse(d.heroes).map(h=>[h.x,h.y,h.skin,h.ground,h.face,h.shieldUp])});
 for(const h of s.heroes)g.drawImage(game,h.x-camera.x-48,h.y-camera.y-56,98,110,i*98,h.id*110,98,110);}
 return {data:o.toDataURL().split(',')[1],frames};
 },{face,up});
 for(const [i,f]of frames.entries()){assert.equal(f.camera.zoom,zoom);assert(f.poses.every(p=>p.pose==='run'&&p.frame===i));assert(f.heroes.every(h=>h[2]==='imagegen90'&&h[3]&&h[4]===face));assert(f.shadows.every(p=>p.y===800));}
 fs.writeFileSync(out+'/'+key+'-strip.png',Buffer.from(data,'base64'));
 await page.screenshot({path:out+'/'+key+'.png'});
 records.push({key,frames});
 }
 const sword=await page.evaluate(()=>{
 const {s,draw}=gait(),game=document.querySelector('#game'),o=document.createElement('canvas'),h=s.heroes[1];o.width=6*144;o.height=2*120;const g=o.getContext('2d');g.imageSmoothingEnabled=false;
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
 Object.assign(h,{vx:0,face:j?-1:1,swing:.235-i*.04});draw();
 const d=game.dataset,camera=JSON.parse(d.camera),pose=JSON.parse(d.animations)[1];if(pose.pose!=='sword'||pose.frame!==i)throw Error(JSON.stringify(pose));
 g.drawImage(game,h.x-camera.x-72,h.y-camera.y-66,144,120,i*144,j*120,144,120);}
 h.swing=0;return o.toDataURL().split(',')[1]});
 fs.writeFileSync(out+'/'+name+'-slash.png',Buffer.from(sword,'base64'));
 const motion=await page.evaluate(()=>{
  const {s,draw}=gait(),game=document.querySelector('#game');
  const board=document.createElement('canvas');board.width=8*144;board.height=112*7;
  const g=board.getContext('2d');g.imageSmoothingEnabled=false;
  const times=[2.7,2.2,2.4],offset=[0,1.4,2.8];
  for(let row=0;row<7;row++)for(let i=0;i<8;i++){
   const id=[0,1,2,2,2,1,1][row],h=s.heroes[id];
   const up=row===3||row===4&&i>=6;
   Object.assign(h,{ground:true,hit:0,land:0,hurt:0,vx:0,vy:0,face:1,walk:0,climbing:false,shield:id===2,
    shieldUp:up,shieldPose:up?1:.4,bow:0,swing:0,animTime:(4+i%4+.1-offset[id])/times[id]});
   if(row<=3&&i>=4){h.vx=140;h.walk=([0,2,4,6][i-4]+.2)*[128,112,104][id]/72;}
   if(row===4&&i>0&&i<6)h.shieldPose=.4+.1*i;
   if(row===5&&i>=1&&i<=6)h.swing=.235-.04*(i-1);
   if(row===6&&i>=1&&i<=6)h.bow=[.275,.245,.215,.155,.095,.035][i-1];
   draw();
   const d=game.dataset,camera=JSON.parse(d.camera),pose=JSON.parse(d.animations)[id];
   if(row===5&&i>=1&&i<=6&&pose.frame!==i-1)throw Error('bad attack key');
   g.drawImage(game,h.x-camera.x-64,h.y-camera.y-62,144,112,i*144,row*112,144,112);
  }
  return board.toDataURL().split(',')[1];
 });
 fs.writeFileSync(out+'/'+name+'-states.png',Buffer.from(motion,'base64'));
 for(const path of REVIEW_SHEETS)assert.equal(sheets['/'+path],createHash('sha256').update(fs.readFileSync(path)).digest('hex'));
 const extra=await page.evaluate(()=>{
 const {s,draw}=gait(),game=document.querySelector('#game'),o=document.createElement('canvas');o.width=8*98;o.height=3*110;const g=o.getContext('2d');g.imageSmoothingEnabled=false;
 const frames=[];
 for(let i=0;i<8;i++){
 for(const h of s.heroes)Object.assign(h,{vx:0,face:1,land:i<3?.12-.04*i-.005:0,hurt:i===3?.11:0,climbing:i>=4,climbPhase:i-4});
 draw();const d=game.dataset,camera=JSON.parse(d.camera);frames.push({camera,poses:JSON.parse(d.animations)});
 for(const h of s.heroes)g.drawImage(game,h.x-camera.x-48,h.y-camera.y-56,98,110,i*98,h.id*110,98,110);}
 return {data:o.toDataURL().split(',')[1],frames};
 });
 fs.writeFileSync(out+'/'+name+'-land-hurt-climb.png',Buffer.from(extra.data,'base64'));
 records.push({key:'land-hurt-climb',frames:extra.frames});
 if(name==='2x'){
  const {data,times}=await page.evaluate(async()=>{
   const {s,draw}=gait(),game=document.querySelector('#game'),o=document.createElement('canvas');
   o.width=10*128;o.height=16*260;const g=o.getContext('2d'),times=[];
   let start;
   for(let i=0;i<160;i++){
    const now=await new Promise(requestAnimationFrame);
    start??=now;
    const t=(now-start)/1000;
    const h=s.heroes[1],olaf=s.heroes[2],erik=s.heroes[0];
    for(const a of s.heroes)Object.assign(a,{climbing:false,land:0,hurt:0,ground:true,vx:130,face:1,walk:t*130/9});
    h.swing=Math.max(0,.24-t%.7);
    Object.assign(olaf,{shield:true,shieldPose:1,shieldUp:true});
    Object.assign(erik,{x:olaf.x,prevX:olaf.x,y:olaf.y-80,prevY:olaf.y-80,support:2,vx:0});
    draw();
    const cam=JSON.parse(game.dataset.camera);
    times.push([now-start,...JSON.parse(game.dataset.animations).map(p=>p.pose+'-'+p.frame)]);
    const x=i%10*128,y=Math.floor(i/10)*260;
    g.drawImage(game,olaf.x-cam.x-64,olaf.y-cam.y-127,128,174,x,y,128,174);
    g.drawImage(game,h.x-cam.x-48,h.y-cam.y-42,128,86,x,y+174,128,86);
    if(t>1.6)break;
   }
   return {data:o.toDataURL().split(',')[1],times};
  });
  fs.writeFileSync(out+'/playback.png',Buffer.from(data,'base64'));
  fs.writeFileSync(out+'/playback.json',JSON.stringify(times));
 }
 const riders=await page.evaluate(()=>{
  const {s,draw}=gait(),game=document.querySelector('#game'),o=document.createElement('canvas');
  o.width=8*104;o.height=2*182;
  const g=o.getContext('2d'),h=s.heroes[2];s.active=2;
  for(const hero of s.heroes)Object.assign(hero,{climbing:false,land:0,hurt:0,ground:true,face:1,vx:0});
  Object.assign(h,{shieldUp:true,shieldPose:1,vx:130});
  for(let id=0;id<2;id++){
   Object.assign(s.heroes[1-id],{x:150,prevX:150,y:h.y,prevY:h.y,support:null});
   Object.assign(s.heroes[id],{x:h.x,prevX:h.x,y:h.y-80,prevY:h.y-80,support:2});
   for(let i=0;i<8;i++){
    h.walk=(i+.25)*104/72;draw();
    const cam=JSON.parse(game.dataset.camera);
    g.drawImage(game,h.x-cam.x-52,h.y-cam.y-132,104,182,104*i,182*id,104,182);
   }
  }
  for(let i=0;i<2;i++)Object.assign(s.heroes[i],{support:null,x:160+94*i,prevX:160+94*i,y:h.y,prevY:h.y});
  return o.toDataURL().split(',')[1];
 });
 fs.writeFileSync(out+'/'+name+'-riders.png',Buffer.from(riders,'base64'));
 // Move across fractional positions under the real camera filter. The
 // opaque centre of the shield should be identical in screen coordinates.
 if(name==='2x'){
  const tracking=await page.evaluate(()=>{
   const {s,draw}=gait(),h=s.heroes[2],game=document.querySelector('#game');
   s.active=2;
   Object.assign(h,{ground:true,face:1,vx:130,shieldUp:false,shieldPose:.4,climbing:false,hurt:0,land:0});
   let now=performance.now(),left;const pixels=new Map();
   performance.now=()=>now;
   const positions=[],changes=[];
   try{
    for(let i=0;i<112;i++){
     now+=1000/60;
     h.prevX=h.x=640+i*130/60;
     h.walk=i*130/540;
     draw();
     if(i<64)continue;
     const view=JSON.parse(game.dataset.camera),x=2*Math.round(h.x/2)-view.x;
     positions.push(x);
     left??=x+20;
     const sample=game.getContext('2d').getImageData(left,h.y-view.y,18,16).data;
     const key=JSON.parse(game.dataset.animations)[2].frame;
     if(!pixels.has(key))pixels.set(key,sample);
     changes.push(sample.some((c,j)=>pixels.get(key)[j]!==c));
    }
   }finally{delete performance.now;}
   return {positions,changes,keys:pixels.size};
  });
  assert.equal(tracking.keys,8);
  assert.equal(new Set(tracking.positions).size,1,JSON.stringify(tracking.positions));
  assert.ok(!tracking.changes.some(Boolean),'shield centre changed while tracking');
  records.push({key:'tracking',...tracking});
 }
 const release=await page.evaluate(async()=>{
  const {cycleStep}=await import('/src/campaigns/machines/cycle-campaign.js');
  const {s,draw}=gait(),game=document.querySelector('#game'),h=s.heroes[1];
  const board=document.createElement('canvas');board.width=3*240;board.height=2*112;
  const g=board.getContext('2d'),frames=[];
  s.active=1;s.cooldown=0;s.shots=[];
  for(const v of s.heroes)Object.assign(v,{x:180+v.id*160,y:756,prevY:756,prevX:180+v.id*160,face:1,ground:true,climbing:false,vx:0,vy:0,hit:0,swing:0,land:0});
  for(let i=0;i<17;i++){
   cycleStep(s,{action:i===0},1/60);draw();
   const d=game.dataset,cam=JSON.parse(d.camera),pose=JSON.parse(d.animations)[1];
   if(JSON.parse(d.shots).filter(p=>p.kind==='arrow').length!==1)throw Error('expected one live arrow');
   if(pose.pose!=='bow'||frames.includes(pose.frame))continue;
   const k=frames.length;frames.push(pose.frame);
   g.drawImage(game,h.x-cam.x-50,h.y-cam.y-56,240,112,k%3*240,Math.floor(k/3)*112,240,112);
  }
  return {data:board.toDataURL().split(',')[1],frames};
 });
 assert.deepEqual(release.frames,[0,1,2,3,4,5]);
 fs.writeFileSync(out+'/'+name+'-bow.png',Buffer.from(release.data,'base64'));
 assert.deepEqual(errors,[]);assert(Object.keys(sheets).length>=3);fs.writeFileSync(out+'/'+name+'.json',JSON.stringify({sheets,records,errors},null,2));console.log(name,records.length,records[0].frames[0].camera,Object.keys(sheets));await page.close();
}
}finally{await browser.close();server.close();}
