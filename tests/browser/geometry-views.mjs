import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const zoom=Number(process.argv[3]||1),phone=zoom===1.5;
const dir='output/geometry/'+process.argv[2]+'/'+zoom+'/';
fs.mkdirSync(dir,{recursive:true});
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await browser.newPage(phone?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
 await p.addInitScript(z=>localStorage.setItem('last-call-zoom',String(z)),zoom);
 // Live entries first, then a camera-only inspection of the remote joints.
 await p.route('**/game.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('dist/game.js','utf8')
  .replace('step(s,consumeGameControls(),SIM_STEP);','if(s.time<(window.stopAt||1.7))step(s,consumeGameControls(),SIM_STEP);')
  .replace('const camera=cameraAxis','if(window.inspectAt){cameraX=Math.max(0,Math.min(right,window.inspectAt[0]-viewWidth/2));cameraY=Math.max(top,Math.min(bottom,window.inspectAt[1]-sceneHeight/2))}const camera=cameraAxis')}));
 const points={2:[1420,1000],3:[600,540],4:[2100,540],5:[2080,804],7:[1140,704],8:[3130,300],9:[2100,710],12:[1000,820],13:[160,610],14:[2000,590],15:[2400,370],16:[1040,268],17:[2440,290],18:[1560,220],19:[3320,0],20:[2420,0]};
 for(const [id,point] of Object.entries(points)){
  if(process.argv[4]&&!process.argv.slice(4).includes(id))continue;
  await reviewNavigate(p,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  await p.locator('#start-picker .level-card[data-round="'+id+'"]').click({timeout:10000});
  await p.waitForFunction(id=>{
   const d=document.querySelector('#game').dataset;
   return d.round===id&&+d.simTime>=1.7&&d.transition==='idle'&&JSON.parse(d.cycleArt||'{}').ready;
  },id,{timeout:20000});
  await p.waitForTimeout(260);
  await p.screenshot({path:dir+id+'.png'});
  await p.evaluate(x=>window.inspectAt=x,point);
  await p.waitForTimeout(200);
  await p.screenshot({path:dir+id+'-joint.png'});
  // Resume the entry route under player input, with the ordinary camera.
  await p.keyboard.down('ArrowRight');
  await p.evaluate(()=>{window.inspectAt=null;window.stopAt=2.35});
  await p.waitForFunction(()=>+document.querySelector('#game').dataset.simTime>=2.35);
  await p.screenshot({path:dir+id+'-move.png'});
  await p.evaluate(()=>window.stopAt=3.1);
  await p.waitForFunction(()=>+document.querySelector('#game').dataset.simTime>=3.1);
  await p.keyboard.up('ArrowRight');
  await p.screenshot({path:dir+id+'-run.png'});
  assert.deepEqual(errors,[]);console.log(id);
 }
}finally{await browser.close();server.close()}
