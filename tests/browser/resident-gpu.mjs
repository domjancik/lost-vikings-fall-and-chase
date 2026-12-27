import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(process.env.PLAYWRIGHT_PACKAGE||'C:/Users/magne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json')('playwright');
const server=await createDevServer();
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await browser.newPage();
 page.on('pageerror',m=>console.error(m));
 await page.goto('http://127.0.0.1:'+server.address().port+'/src/render/light-gpu.js');
 const result=await page.evaluate(async()=>{
  const {openLightingGPU}=await import('/src/render/light-gpu.js');
  const status={backend:'webgpu'};
  const gpu=await openLightingGPU(status,true);
  const canvas=document.createElement('canvas'),sprite=document.createElement('canvas');
  canvas.width=16;canvas.height=16;sprite.width=4;sprite.height=4;
  const ctx=canvas.getContext('2d'),art=sprite.getContext('2d');
  art.fillStyle='#ff0000';art.fillRect(0,0,4,4);
  const image=new Image();
  image.src=sprite.toDataURL();await image.decode();
  ctx.scale(.5,.5);ctx.imageSmoothingEnabled=false;
  const atlas={ramps:[0,0,0,0],colors:[0xff00ff00]};
  const lights=[[0,0,100,1,0]],settings={strength:100,fill:100};
  const frame={blocks:[{zone:1,list:[0,0,.5,.5,127.5,0]}]};
  for(let k=0;k<2;k++){
   gpu.begin(atlas,lights,settings,true);
   gpu.scene(ctx,c=>{
    c.fillStyle='#0000ff';c.fillRect(0,0,32,32);
    c.drawImage(image,0,0,8,8);
    gpu.shade(c,frame,c.getTransform(),[{x:0,y:0,falloff:.0001,power:1/127.5,tint:0}],0,0,4,4);
    c.refract([{x:16,sourceX:0,y:0,w:8,h:8}]);
    c.save();c.beginPath();c.rect(18,0,2,2);c.clip();
    c.fillStyle='#ffff00';c.fillRect(16,0,16,16);c.restore();
    c.drawImage(sprite,0,8,8,8);
    gpu.shade(c,frame,c.getTransform(),[{x:0,y:0,falloff:.0001,power:1/127.5,tint:0}],0,0,4,4,
      {x:0,y:8,cx:1,cy:1,px:1,py:1,width:4,height:4,degrees:90});
   });
  }
  const pixels=[...new Uint32Array(ctx.getImageData(0,0,16,5).data.buffer)].map(v=>v.toString(16));
  await new Promise(r=>setTimeout(r,200));
  gpu.release();
  return {status,pixels};
 });
 console.log(result.status);
 assert.equal(result.status.error,undefined);
 assert.equal(result.status.residentUploads,3);
 assert.equal(result.status.residentFlushes,2);
 assert.equal(result.status.residentRotations,2);
 assert.equal(result.status.residentStrips,2);
 assert.deepEqual(result.pixels.slice(64,68),['ff0000ff','ff0000ff','ff00ff00','ff0000ff']);
 assert.deepEqual(result.pixels.slice(0,11),['ff00ff00','ff0000ff','ff0000ff','ff0000ff','ffff0000','ffff0000','ffff0000','ffff0000','ff00ff00','ff00ffff','ff0000ff']);
}finally{await browser.close();server.close()}
