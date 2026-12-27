import fs from 'node:fs';
import {traceArtwork} from './art-trace.mjs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {

 const matrix=process.argv.includes('--matrix');
 const cases=[[11,1,false],[19,1.5,true],[20,2,false]];
 for(const [id,zoom,phone] of matrix?cases.flatMap(([id])=>cases.map(([,z,m])=>[id,z,m])):cases){
  const out='output/dialogue-'+id+(matrix?'-z'+zoom:'');
  const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:id===11&&zoom===2?2080:1280,height:720}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(z=>localStorage.setItem('last-call-zoom',z),String(zoom));
  await traceArtwork(page,'/assets/dialogue/');
  if(matrix){
   await page.route('**/text-render.js*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace(' const width=canvas.clientWidth', ' window.lastLabels=Array.from(arguments); const width=canvas.clientWidth');
    await route.fulfill({response,body});
   });
  }
  await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  const play=page.locator('#start-picker .level-card[data-round="'+id+'"]');
  if(phone)await play.tap();else await play.click();
  await page.evaluate(()=>{
   window.readLine=()=>JSON.parse(document.querySelector('#game-labels').dataset.labels||'[]').find(l=>l.kind==='speech');
   window.sounds=()=>JSON.parse(document.querySelector('#game').dataset.audio||'{}').foley?.sampled.filter(x=>x.startsWith('talk'))||[];
  });
  await page.waitForFunction(()=>{
   const line=window.readLine();
   return line&&line.shown.length>6&&line.shown.length<line.text.length&&window.sounds().length;
  },null,{timeout:10000});
  const first=await page.evaluate(()=>window.readLine());
  if(!matrix)await page.screenshot({path:'output/dialogue-'+id+'.png'});
  await page.waitForFunction(()=>window.readLine().shown.length>=window.readLine().text.length*.5);
  if(!matrix)await page.screenshot({path:'output/dialogue-'+id+'-half.png'});
  await page.waitForFunction(t=>{
   const line=window.readLine();
   return line?.text===t&&line.shown===t;
  },first.text,{timeout:6000});
  const [last,cues]=await page.evaluate(()=>[window.readLine(),window.sounds()]);
  if(matrix)await page.evaluate(()=>{window.requestAnimationFrame=()=>0;});
  await page.screenshot({path:out+'-complete.png'});
  if(matrix){
   await page.evaluate(async()=>{
    const {drawLabels}=await import('/text-render.js?v=pub151');
    const [canvas,labels,camera,scale,dpr,vertical]=window.lastLabels;
    drawLabels(canvas,labels.map(l=>({...l,speaker:null})),camera,scale,dpr,vertical);
   });
   await page.screenshot({path:out+'-baseline.png'});
  }
  const draws=await page.evaluate(()=>window.readArtDraws());
  assert.equal(last.speaker,id===11?'ERIK':'VOICE');
  if(id===11){
   assert.match(last.text,/Knut/);
   assert.ok(draws.length);
  }else assert.ok(!draws.some(({crop})=>crop[0]===120&&crop[1]===0),'No Knut portrait before recognition');
  assert.doesNotMatch(last.text,/^[“"]|[”"]$/);
  assert.ok(draws.every(d=>!d.smoothing&&d.dest.every((v,i)=>v===d.crop[i+2])));
  fs.writeFileSync(out+'-draws.json',JSON.stringify(draws));
  if(id===20&&!matrix){
   await page.keyboard.press('3');
   await page.keyboard.down('ArrowRight');
   await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.heroes)[2].x>=1440);
   await page.keyboard.up('ArrowRight');
   await page.keyboard.press('e');
   await page.waitForFunction(()=>window.readLine()?.shown==='That voice… Knut?');
   assert.equal(await page.evaluate(()=>window.readLine().speaker),'OLAF');
   await page.screenshot({path:out+'-recognition.png'});
   await page.waitForFunction(()=>window.readLine()?.speaker==='KNUT'&&window.readLine().shown===window.readLine().text);
   assert.ok(await page.evaluate(()=>window.readArtDraws().some(({crop})=>crop[0]===120&&crop[1]===0)));
   await page.screenshot({path:out+'-reply.png'});
  }
  if(id===11&&zoom===1){
   const gallery=await page.evaluate(async()=>{
    const {drawLabels}=await import('/text-render.js?v=pub151');
    const canvas=document.createElement('canvas');
    canvas.style.cssText='position:fixed;width:900px;height:740px';
    document.body.append(canvas);
    const labels=['ERIK','BALEOG','OLAF','KNUT','ASTRID','EINAR','HAKON','TORSTEN','RUNA','HALLDOR'].map((speaker,i)=>({
     speaker,insetTop:0,t:'The upstairs window. Still too bright.',kind:'speech',x:225+450*(i%2),y:145+Math.floor(i/2)*145
    }));
    drawLabels(canvas,labels,0,1);
    canvas.remove();
    return {count:JSON.parse(canvas.dataset.labels).filter(l=>l.speaker).length,url:canvas.toDataURL()};
   });
   assert.equal(gallery.count,10);
   fs.writeFileSync('output/dialogue-cast.png',Buffer.from(gallery.url.split(',')[1],'base64'));
  }
  assert.ok(cues.length>=2);
  assert.equal(first.w,last.w);
  assert.equal(first.h,last.h);
  assert.deepEqual(errors,[]);
  console.log(id,zoom,last.text,cues.length);
  await page.close();
 }
}finally{await browser.close();server.close()}
