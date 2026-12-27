import {gpuStatus,chooseGPU,lightingActive,prepareGPU,finishGPU,rendererMode} from '../render/sprite-light.js';

// Deliberately opt-in. Time identical poses at intervals during live play,
// one readback per batch. This is draw time, not a device refresh-rate test.
export function installBench({render,read}){
 const button=document.createElement('button');
 button.id='gpu-bench';
 button.textContent='Test GPU';
 document.querySelector('#light-strip').append(button);
 const tick=()=>new Promise(resolve=>setTimeout(resolve,350));
 button.onclick=async()=>{
  if(button.disabled)return;
  if(button.dataset.result){
   delete button.dataset.result;
   button.textContent='Test GPU';
   return;
  }
  button.disabled=true;
  button.dataset.result='1';
  const room=gpuStatus.room;
  let keep;
  try{
   if(!lightingActive())throw Error('Turn lighting on first');
   button.textContent='Preparing GPU…';
   await prepareGPU(room);

   chooseGPU(true);render();
   if(!gpuStatus.active)throw Error('Canvas only in this room');
   chooseGPU(null,room);
   const runs=[[],[]],frames=3;
   let covered=0;
   for(let i=0;i<26;i++){
    button.textContent='Testing '+(i+1)+'/26';
    await tick();
    if(document.hidden)throw Error('Test interrupted. Try again.');
    if(gpuStatus.room!==room||!lightingActive())throw Error('Lighting changed. Try again.');
    let pixels;
    // No simulation tick or camera advance between the paired measurements.
    for(const id of [i%2,1-i%2]){
     chooseGPU(!!id);
     render();
     const hits=gpuStatus.hits;
     const start=performance.now();
     for(let n=0;n<frames;n++)render();
     const data=read();
     const elapsed=(performance.now()-start)/frames;
     if(id&&i&&gpuStatus.hits>hits)covered++;
     if(i)runs[id].push(elapsed);
     if(pixels&&!data.every((value,k)=>value===pixels[k])){
      keep=false;
      throw Error('Pixels differ. Auto prefers Canvas.');
     }
     pixels=data;
    }
    chooseGPU(null,room);
   }
   if(covered<15)throw Error('Too few lit views. Try closer to a light.');
   const wins=runs[1].filter((ms,i)=>ms<runs[0][i]).length;
   const [cpu,gpu]=runs.map(times=>{
    times.sort((a,b)=>a-b);
    return {median:times[12],tail:times[23]};
   });
   // A marginal median win or frequent long batches are bad reasons to switch.
   keep=gpu.median<=cpu.median-Math.max(.15,.07*cpu.median)&&gpu.tail<=cpu.tail*1.05&&wins>=17;
   const result=t=>t.median.toFixed(2)+' / '+t.tail.toFixed(2);
   button.textContent=[room+' · median / p95 ms','Canvas '+result(cpu),'WebGPU '+result(gpu),
    'Pixels match · Auto picks '+(keep?'WebGPU':'Canvas'),
    ...(rendererMode()==='auto'?[]:['Manual mode unchanged']),'Tap to dismiss'].join('\n');
  }catch(e){
   button.textContent=e.message+'\nTap to dismiss';
  }finally{
   // Interrupted measurements release the test resources without changing Auto.
   finishGPU(keep,room);
   button.disabled=false;
  }
 };
}
