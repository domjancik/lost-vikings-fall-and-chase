import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';

const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer({built:true});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
 for(const phone of [false,true]){
  const page=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
  const errors=[],tracks=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{
   if(r.url().includes('/fall-music/'))tracks.push(r.url().split('/').pop());
   if(r.url().includes('/assets/audio/')&&!r.ok())errors.push(r.url());
  });
  await page.addInitScript(()=>{
   const start=AudioBufferSourceNode.prototype.start;
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(destination,...args){
    if(this instanceof GainNode&&destination instanceof GainNode){
     if(!window.master)window.master=destination;
     if(destination===window.master)(window.channels??=[]).push(this);
    }
    return connect.call(this,destination,...args);
   };
   window.loops=[];
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.loop&&this.buffer.duration>5){
     const samples=this.buffer.getChannelData(0);
     let peak=0;
     for(let i=0;i<samples.length;i+=31)peak=Math.max(peak,Math.abs(samples[i]));
     window.loops.push({offset:args[1],peak,duration:this.buffer.duration});
    }
    return start.apply(this,args);
   };
  });
  const press=sel=>phone?page.locator(sel).tap():page.locator(sel).click();
  const music=name=>page.waitForFunction(n=>document.querySelector('#game').dataset.music===n,name,{timeout:12000});
  const chapter=async(id,group='fall')=>{
   await press('#rounds');
   await press('#round-dialog [data-campaign-option="'+group+'"]');
   await press('#round-dialog .level-card[data-round="'+id+'"]');
   await page.waitForFunction(id=>document.querySelector('#game').dataset.round===String(id),id);
  };
  await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  assert.equal(tracks.length,0);
  await press('#start-picker .level-card[data-round="11"]');
  await music('tumble');
  await page.waitForFunction(()=>{
   const {audio,transition}=document.querySelector('#game').dataset;
   return transition==='idle'&&audio&&JSON.parse(audio).foley.state==='ready';
  });
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.audio).foley.sampled.includes('step'));
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.audio).foley.sampled.includes('jump'));
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game').dataset.audio).foley.sampled.includes('land'));
  await press('#pause');await music('');
  await press('#pause');await music('tumble');
  assert.ok(await page.evaluate(()=>window.loops.at(-1).offset>0));
  const gains=(a,b)=>page.waitForFunction(([a,b])=>{
   const [music,sfx]=window.channels;
   return Math.abs(music.gain.value-a)<.001&&Math.abs(sfx.gain.value-b)<.001;
  },[a,b],{timeout:3000});
  await press('#sound');
  await page.waitForSelector('#sound-dialog[open]');
  await page.keyboard.press('Home');
  await gains(0,1);
  await page.keyboard.press('ArrowRight');
  await gains(.01,1);
  await page.locator('#music-volume').fill('60');
  const slider=await page.locator('#sfx-volume').boundingBox();
  const point=[slider.x+slider.width*.32,slider.y+slider.height/2];
  if(phone)await page.touchscreen.tap(...point);else await page.mouse.click(...point);
  const sfx=Number(await page.locator('#sfx-volume').inputValue())/100;
  assert.ok(sfx>.2&&sfx<.4);
  await gains(.6,sfx);
  await page.screenshot({path:'output/mixer-'+(phone?'touch':'desktop')+'.png'});
  await press('#mute-all');await music('');
  await press('#mute-all');await music('tumble');
  await gains(.6,sfx);
  if(phone)await press('#close-sound');else await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('#game').dataset.paused==='false');
  await press('#pause');await music('');
  await press('#sound');await music('tumble');
  await press('#close-sound');await music('');
  await press('#pause');await music('tumble');
  const checkTheme=async (id,file,title)=>{
   await chapter(id);await music(file);
   await press('#sound');
   assert.equal(await page.locator('#track-name').innerText(),title.toUpperCase());
   await press('#close-sound');
  };
  await checkTheme(10,'sluice','Sluice Shuffle');
  await checkTheme(4,'sluice','Sluice Shuffle');
  await checkTheme(2,'ratchet','Ratchet');
  await chapter(3);await music('ratchet');
  await chapter(20);await music('pursuit');
  await chapter(6,'cycle');await music('');
  await page.waitForTimeout(500);
  assert.deepEqual(tracks,['tumble.mp3','sluice.mp3','ratchet.mp3','pursuit.mp3']);
  const loops=await page.evaluate(()=>window.loops);
  assert.ok(loops.length>=5&&loops.every(x=>x.duration>10&&x.peak>.02));
  await page.reload();
  await press('#start-picker .level-card[data-round="11"]');
  await music('tumble');
  await gains(.6,sfx);
  assert.deepEqual(errors,[]);
  console.log(phone?'touch':'desktop',tracks,loops.map(x=>x.duration.toFixed(2)));
  await page.close();
 }
}finally{await browser.close();server.close()}
