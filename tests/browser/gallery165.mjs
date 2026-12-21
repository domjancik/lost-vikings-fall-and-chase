import {createRequire} from 'node:module';
import {createDevServer} from '../../tools/dev/server.mjs';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const server=await createDevServer({built:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=process.argv[2]||'http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
try{
 const p=await browser.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.goto(base+'/viking-gallery90.html');
 await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('erik'));
 await p.click('#pause');
 for(const h of ['erik','olaf','baleog']){
  await p.selectOption('#hero',h);
  await p.waitForFunction(h=>document.querySelector('#status').textContent.startsWith(h+' · walk'),h);
  const actions=await p.locator('#action option').allTextContents();
  for(const action of actions){
   await p.selectOption('#action',action);
   await p.waitForFunction(a=>document.querySelector('#status').textContent.includes(' · '+a+' · '),action);
   const status=await p.locator('#status').textContent();
   const count=Number(status.match(/\/(\d+)/)[1]);
   if(action==='sword')assert.equal(count,6);
   if(action==='bow-walk')assert.equal(count,48);
   await p.evaluate(n=>{
    const canvas=document.querySelector('#art'),g=canvas.getContext('2d');
    for(let i=0;i<n;i++){
     document.querySelector('#step').click();
     const data=g.getImageData(690,35,320,320).data;
     let pixels=0;
     for(let k=0;k<data.length;k+=4)if(data[k]!==29)pixels++;
     if(pixels<200)throw Error('empty '+document.querySelector('#status').textContent);
    }
   },count);
  }
  console.log(h,actions.length);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close();}
