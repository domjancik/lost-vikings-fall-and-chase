import {createDevServer} from '../../tools/dev/server.mjs';
import {reviewNavigate} from './review-skin.mjs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const server=await createDevServer();
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
try{
 for(const zoom of [1,1.5,2]){
  const page=await browser.newPage({viewport:zoom===1.5?{width:430,height:780}:{width:1440,height:900}});
  await page.addInitScript(z=>{
   localStorage.setItem('last-call-zoom',String(z));
   localStorage.setItem('last-call-story-cards','off');
  },zoom);
  await page.route('**/src/app/game.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+
    '\nwindow.paintProbe=alpha=>{renderAlpha=alpha;cameraTime=performance.now()-16;draw();};'+
    'window.probeState=()=>{cameraX=800-canvas.width/2;return s;};'});
  });
  await reviewNavigate(page,'http://127.0.0.1:'+server.address().port+'/?campaign=fall');
  await page.locator('#start-picker .level-card[data-round="4"]').click();
  await page.waitForFunction(()=>{const d=document.querySelector('#game').dataset;return d.round==='4'&&d.transition==='idle'&&JSON.parse(d.heroArt).ready});
  const checked=await page.evaluate(z=>{
   const game=document.querySelector('#game'),ctx=game.getContext('2d'),s=probeState(),h=s.heroes[0];
   s.active=0;
   const proto=CanvasRenderingContext2D.prototype,original=proto.drawImage;
   let origin;
   proto.drawImage=function(image,...args){
    if((image.src?.endsWith('/vikings173/erik-native.png')||image.src?.endsWith('/vikings173/rest.png')&&args[0]<160)&&args.length===8){
     const m=this.getTransform();origin=[m.e*2,m.f*2];
    }
    return original.call(this,image,...args);
   };
   const [startX,startY]=[800,h.y],pans=new Set();
   try{
    for(let i=0;i<48;i++){
     const dir=i<24?1:-1,travel=i<24?i:47-i;
     const x=startX+travel*1.45,y=startY+Math.sin(i/5)*6;
     Object.assign(h,{prevX:x,prevY:y,x:x+dir*1.45,y:y+1.8,air:6,underwater:true,
      ground:true,vx:i%12<8?dir*175:0,face:dir,walk:i,animTime:i/12});
     origin=null;paintProbe(i%7/7);
     const [sx,sy]=origin,cam=JSON.parse(game.dataset.camera);
     pans.add(cam.x);
     if(cam.zoom!==z)throw Error('wrong zoom');
     const rgb=(dx,dy)=>Array.from(ctx.getImageData(sx+dx,sy+dy,1,1).data).slice(0,3).join(',');
     if(rgb(-10,-38)!=='219,107,61'||rgb(-20,-66)!=='145,212,220')
      throw Error(JSON.stringify({i,z,origin,cam,hp:rgb(-10,-38),air:rgb(-20,-66)}));
     const meter=JSON.parse(game.dataset.worldResources)[0];
     if(meter.x-cam.x!==sx||meter.y-cam.y!==sy-66)throw Error('meter detached');
    }
   }finally{proto.drawImage=original}
   if(pans.size<5)throw Error('camera did not pan');
   return 48;
  },zoom);
  assert.equal(checked,48);console.log(zoom,checked);await page.close();
 }
}finally{await browser.close();server.close()}
