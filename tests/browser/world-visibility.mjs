import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createDevServer} from '../../tools/dev/server.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node']}));
const server=await createDevServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const page=await browser.newPage();
 await page.route('**/check*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
 // Run both paths against identical loaded assets, simulation and lighting.
 const source=readFileSync('src/render/world-visibility.js','utf8');
 await page.route('**/world-visibility.js',route=>route.fulfill({contentType:'text/javascript',
  body:source.replace('export function worldVisibility','function culled')+
   '\nexport const worldVisibility=ctx=>globalThis.reference?()=>true:culled(ctx);'}));
 await page.goto('http://127.0.0.1:'+server.address().port+'/check?relief=orbit');
 const results=await page.evaluate(async()=>{
  const {createState}=await import('/src/core/engine.js');
  const {selectLighting,withLights}=await import('/src/render/sprite-light.js');
  const {roomLights}=await import('/src/render/room-lights.js');
  const results=[];
  for(const [id,room,render] of [[7,'freight','drawFreightWorld'],[8,'orbit','drawOrbitWorld']]){
   const draw=(await import('/src/levels/'+room+'/render.js'))[render];
   const state=createState(id,'cycle');
   if(!await selectLighting(room))throw Error('Missing lighting '+room);
   if(id===7)Object.assign(state.machine,{ventPose:1,secondDraft:1});
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
   let count=0;
   const image=ctx.drawImage.bind(ctx);
   ctx.drawImage=(...args)=>{count++;image(...args)};
   let full=0,culled=0;
   for(const [i,[x,y]] of [[0,720],[486,484],[1210,234],[1720,40],[2306,180],[2740,0],[1128,670],[28,656]].entries()){
    state.time=i*.71;
    const camera={x,y},view={width:i%2?810:1270,height:i%2?440:604};
    canvas.width=view.width/2;canvas.height=view.height/2;
    const lights=roomLights(state,1);
    function frame(reference){
     globalThis.reference=reference;
     count=0;
     ctx.setTransform(.5,0,0,.5,-x/2,-y/2);
     ctx.imageSmoothingEnabled=false;
     const art=withLights(ctx,room,()=>draw(ctx,state,camera,view),lights);
     return {art,count,data:ctx.getImageData(0,0,canvas.width,canvas.height).data};
    }
    for(let n=0;n<100&&!frame(true).art.ready;n++)await new Promise(r=>setTimeout(r,30));
    const a=frame(true),b=frame(false);
    if(!a.art.ready||JSON.stringify(a.art)!==JSON.stringify(b.art))throw Error(room+' diagnostics '+i);
    const diff=a.data.findIndex((v,j)=>v!==b.data[j]);
    if(diff>=0)throw Error(room+' camera '+i+' mismatch at byte '+diff);
    full+=a.count;culled+=b.count;
   }
   results.push({room,full,culled});
  }
  return results;
 });
 for(const row of results)assert.ok(row.culled<row.full*.7,JSON.stringify(row));
 console.log(results);
}finally{
 await browser?.close();
 server.close();
}
