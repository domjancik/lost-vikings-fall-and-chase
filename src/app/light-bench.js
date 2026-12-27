import {gpuStatus,chooseGPU,lightingActive} from '../render/sprite-light.js';

// Deliberately opt-in. Time identical stationary frames with interleaved order,
// one readback per batch. This is draw time, not a device refresh-rate test.
export function installBench({freeze,render,read}){
 const button=document.createElement('button');
 button.id='gpu-bench';
 button.textContent='Test GPU';
 button.style.cssText='position:fixed;z-index:1000;top:14%;left:1%;padding:6px 9px;background:#141d2b;color:#ffd990;border:2px solid #af8056;font: bold 12px monospace;white-space:pre-line;text-align:left;touch-action:manipulation';
 document.body.append(button);
 const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 button.onclick=async()=>{
  if(button.disabled)return;
  if(button.dataset.result){
   delete button.dataset.result;
   button.textContent='Test GPU';
   return;
  }
  button.disabled=true;
  button.dataset.result='1';
  let keep=false;
  try{
   if(!lightingActive())throw Error('Turn lighting on first');
   if(gpuStatus.backend!=='webgpu')throw Error(gpuStatus.error||'WebGPU unavailable or loading');
   freeze(true);
   chooseGPU(true);render();
   if(!gpuStatus.active)throw Error('Canvas only in this room');
   const runs=[[],[]],frames=5;
   for(let i=0;i<10;i++){
    button.textContent='Testing '+(i+1)+'/10';
    await tick();
    let pixels;
    for(const id of [i%2,1-i%2]){
     chooseGPU(!!id);
     render();
     const hits=gpuStatus.hits;
     const start=performance.now();
     for(let n=0;n<frames;n++)render();
     const data=read();
     const elapsed=(performance.now()-start)/frames;
     if(id&&gpuStatus.hits===hits)throw Error('No lit GPU crops here. Move closer to a light.');
     if(i)runs[id].push(elapsed);
     if(pixels&&!data.every((value,k)=>value===pixels[k]))throw Error('Pixels differ. Using Canvas.');
     pixels=data;
    }
   }
   const [cpu,gpu]=runs.map(times=>times.sort((a,b)=>a-b)[4]);
   keep=gpu<cpu;
   button.textContent=[gpuStatus.room+' · ms/draw','Canvas '+cpu.toFixed(2),'WebGPU '+gpu.toFixed(2),
    'Pixels match · '+(keep?'WebGPU':'Canvas')+' selected','Tap to dismiss'].join('\n');
  }catch(e){
   button.textContent=e.message+'\nTap to dismiss';
  }finally{
   chooseGPU(keep);freeze(false);button.disabled=false;
  }
 };
}
