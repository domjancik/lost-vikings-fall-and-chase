import {createRequire} from 'node:module';
import fs from 'node:fs';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const dir='output/geometry/'+(process.argv[2]||'review')+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')+'\nwindow.survey='+function(id){
  const state=createState(id,'cycle'),{worldWidth:width,worldTop:y,worldBottom}=state.level,height=worldBottom-y;
  const canvas=document.createElement('canvas');canvas.width=width/2;canvas.height=height/2;
  const g=canvas.getContext('2d'),seen=new Map();
  g.imageSmoothingEnabled=false;g.scale(.5,.5);g.translate(0,-y);
  const draw=g.drawImage.bind(g);
  g.drawImage=(img,...a)=>{
   const m=g.getTransform();
   if(img.src&&a.length===8&&a[6]*a[7]>=600&&g.globalAlpha===1){
    const key=[img.src.split('/assets/').pop(),...a,m.a,m.b,m.c,m.d,m.e,m.f].join(',');
    seen.set(key,(seen.get(key)||0)+1);
   }
   draw(img,...a);
  };
  const result=drawScene(g,state,{x:0,y},{width,height,uiScale:1});
  return {ready:result.cycleArt?.ready!==false,data:canvas.toDataURL(),duplicates:[...seen].filter(x=>x[1]>1)};
 }+';'}));
 await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
 await p.waitForFunction(()=>!!window.survey);
 for(const id of campaignOrder('fall',21)){
  let shot;
  for(let i=0;i<40;i++){
   shot=await p.evaluate(id=>window.survey(id),id);
   if(shot.ready)break;
   await p.waitForTimeout(125);
  }
  if(!shot.ready)throw Error('Missing assets '+id);
  fs.writeFileSync(dir+id+'.png',Buffer.from(shot.data.split(',')[1],'base64'));
  fs.writeFileSync(dir+id+'.json',JSON.stringify(shot.duplicates));
  // The water machinery and echo axle are clipped redraws. Separate
  // cables terminate on one socket in Orbit. Sewer walls pass through
  // two lighting masks. Keep counts finite so new doubles fail the run.
  const exceptions={
   4:['water92/machines-native.png',1],
   8:['connections53/connections.png',1],
   10:['sewer125/environment-native.png',8],
   14:['echo/kit.png',1]
  };
  const [asset,max]=exceptions[id]||['',0];
  if(shot.duplicates.length>max||shot.duplicates.some(([key,n])=>n>2||!key.startsWith(asset)))
   throw Error('Review duplicate draws for room '+id+' in '+dir+id+'.json');
  console.log(id,shot.duplicates.length);
 }
}finally{await browser.close();server.close()}
