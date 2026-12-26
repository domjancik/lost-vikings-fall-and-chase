import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';

import {reviewNavigate} from './review-skin.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const dir='output/night-relief/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
// Reproduce the production hostname prefix without sending requests off the machine.
const origin='http://vikings.localhost:'+server.address().port+'/';
try{
 const page=await browser.newPage();
 for(const [file,names] of [['freight-render','legacy,spoolRaster'],['clockwork-render','catchArt,connection,catchRaster,ramp,clockRail'],['sewer-globe-art','body,parts']]){
  await page.route('**/'+file+'.js*',route=>route.fulfill({contentType:'text/javascript',
   body:fs.readFileSync('dist/'+file+'.js','utf8')+'\nexport {'+names+'};'}));
 }
 await reviewNavigate(page,origin+'?relief=sewer');
 await page.waitForFunction(()=>document.querySelector('#light-trial')?.disabled===false);
 const {shots,stats}=await page.evaluate(async()=>{
  const {withLights,drawWorldSprite,selectLighting}=await import('/sprite-light.js');
  const {drawLurkerWalk}=await import('/sewer-lurker-art.js');
  const {orbitRaster}=await import('/orbit-raster.js');
  const {drawSewerWorld,drawSewerDarkness}=await import('/sewer-render.js');
  const {roomLights}=await import('/room-lights.js');
  const {createState}=await import('/engine.js');
  const {drawSprite}=await import('/sprite-render.js');
  const canvas=document.createElement('canvas');canvas.width=360;canvas.height=180;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.imageSmoothingEnabled=false;
  const load=async name=>{const i=new Image();i.src='/assets/'+name+'.png';await i.decode();return i};
  const props=await load('sewer125/props-native');
  const shots={},stats={};
  const check=(name,draw,room='sewer')=>{
   const sample=offset=>{
    c.setTransform(.5,0,0,.5,0,0);c.clearRect(0,0,720,360);
    withLights(c,room,draw,offset?[[360+offset,134,240,1.45,0]]:[]);
   if(name==='-1-0-attack')shots['isolated'+offset]=canvas.toDataURL();
   if(['spool','catch','ramp','globe'].includes(name))shots[name+offset]=canvas.toDataURL();
    return c.getImageData(0,0,360,180).data;
   };
   const off=sample(0),left=sample(-72),right=sample(72),far=sample(700);
   let n=0,turned=0,delta=0,drift=0;
   for(let i=0;i<off.length;i+=4){
    if(off[i+3]!==left[i+3]||off[i+3]!==right[i+3]){drift++;delta=Math.max(delta,Math.abs(off[i+3]-left[i+3]),Math.abs(off[i+3]-right[i+3]))}
    for(let k=0;k<4;k++)if(off[i+k]!==far[i+k])throw Error(name+' retained light');
    if(off[i]!==left[i])n++;
    if(left[i]!==right[i])turned++;
   }
   stats[name]=[n,turned,drift,delta];
  };
  for(const dir of [-1,1])for(const rotation of [0,Math.PI/2,-Math.PI/4])for(const phase of ['attack','patrol'])
   check([dir,rotation,phase].join('-'),()=>drawLurkerWalk(c,props,{dir,x:360,y:200,rotation,phase,attack:.1,gaitTravel:17}));
  const s=createState(10,'cycle'),camera={x:1750,y:440},view={width:720,height:360};
  s.time=s.machine.introTime=10;
  s.heroes[0].inventory[0]='inspectionLamp';
  Object.assign(s.heroes[0],{x:2050,y:716,face:1,ground:true,skin:'imagegen90'});
  s.machine.hatch.open=true;s.machine.hatch.pose=1;s.machine.lamp.lit=true;
  for(const mode of ['walk','turn','dead'])for(const on of [0,1]){
   Object.assign(s.machine.lurkers[0],{x:2150,dir:-1,rotation:mode==='turn'?-.65:0,hp:mode==='dead'?0:3,deadAt:8});
   c.setTransform(.5,0,0,.5,-camera.x/2,-camera.y/2);
   withLights(c,'sewer',()=>{
    drawSewerWorld(c,s,camera,view);
    drawSprite(c,s.heroes[0],2050,716);
   },on?roomLights(s,1,camera,view):[]);
   drawSewerDarkness(c,s,camera,view);
   shots[mode+on]=canvas.toDataURL();
   const enlarged=document.createElement('canvas');enlarged.width=720;enlarged.height=360;
   const g=enlarged.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(canvas,0,0,720,360);
   shots[mode+on+'-2x']=enlarged.toDataURL();
  }
  const globe=await import('/sewer-globe-art.js');
  await Promise.all([globe.body,...globe.parts].map(i=>i.decode()));
  Object.assign(s.machine.globe,{x:360,y:160,phase:'run',legs:1,distance:14,flip:0});
  check('globe',()=>globe.drawSewerGlobe(c,s,()=>{}));
  check('leg',()=>{
   const frame=orbitRaster(globe.parts[0],.62,{size:32,pivotX:8,pivotY:8,crop:[0,0,16,16]});
   drawWorldSprite(c,frame,328,148,64,64);
  });
  for(const [name,image,size,px,py,crop] of [
   ['dead',props,96,32,45,[192,192,64,64]],
   ['valve',await load('sewer141/valve-rotor'),80,32,34],
   ['winch',await load('sewer141/winch-rotor'),80,22,30],
   ['fan',await load('freight112/fan-rotor-native'),64,32,31]]){
   if(name==='fan'&&!await selectLighting('freight'))throw Error('missing freight atlas');
   for(const angle of [0,.62,Math.PI]){
    const frame=orbitRaster(image,angle,{size,pivotX:px,pivotY:py,crop});
    check(name+angle,()=>drawWorldSprite(c,frame,360-size,180-size,size*2,size*2),name==='fan'?'freight':'sewer');
   }
  }
  const f=await import('/freight-render.js');
  await f.legacy.image.decode();
  check('spool',()=>drawWorldSprite(c,f.spoolRaster(.25),264,84,192,192),'freight');
  if(!await selectLighting('clockwork'))throw Error('missing clockwork atlas');
  const k=await import('/clockwork-render.js');
  await Promise.all([k.catchArt.decode(),k.connection.decode()]);
  check('catch',()=>drawWorldSprite(c,k.catchRaster({stroke:4}),312,100,96,160),'clockwork');
  check('ramp',()=>drawWorldSprite(c,k.ramp(),-740,180-Math.round(k.clockRail(1100).y/2)*2,1700,1300),'clockwork');
  return {shots,stats};
 });
 for(const [name,url] of Object.entries(shots))fs.writeFileSync(dir+'roach-'+name+'.png',Buffer.from(url.split(',')[1],'base64'));
 console.log(stats);
 for(const [name,[changed,turned,drift,delta]] of Object.entries(stats)){
  assert.ok(changed&&turned,name);
  assert.equal(drift,0,name+' changed silhouette by '+delta);
 }
}finally{await browser.close();server.close()}
