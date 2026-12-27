import {settings,lightRooms,selectLighting,unloadLighting,lightingEnabled,lightingActive,setLighting,
 gpuStatus,rendererMode,setRendererMode} from '../../render/sprite-light.js';

// Sample the game's animation loop only. A benchmark can draw several poses per tick.
let sample;
export function updateRendererHUD(now){sample?.(now)}

function installRenderer(panel,draw){
 const controls=document.createElement('div');
 controls.id='light-renderer';
 controls.setAttribute('role','group');
 controls.setAttribute('aria-label','Lighting renderer');
 controls.innerHTML=`Renderer <button data-mode="auto">Auto</button><button data-mode="canvas">Canvas</button><button data-mode="webgpu">WebGPU</button>`;
 const status=document.createElement('div');
 status.id='light-status';
 panel.append(controls,status);
 const strip=document.createElement('div');
 strip.id='light-strip';
 const hud=document.createElement('span');
 hud.id='renderer-hud';
 strip.append(hud);
 panel.before(strip);
 const flag=new URLSearchParams(location.search).get('gpu');
 hud.hidden=flag!=='bench'&&flag!=='1'&&rendererMode()==='auto';
 const buttons=controls.querySelectorAll('button');
 function sync(){
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.mode===rendererMode()));
 }
 let start,frames,hits;
 function report(fps,used){
  const {room,eligible,selected,error,backend}=gpuStatus;
  let name='Canvas',reason='';
  if(!lightingActive())name='Lighting off';
  else if(!room)reason='Loading lights';
  else if(!eligible)reason='Canvas only in this room';
  else if(error&&rendererMode()!=='canvas')reason='WebGPU unavailable';
  else if(selected){
   if(backend!=='webgpu')reason='Preparing WebGPU';
   else if(used)name=gpuStatus.resident?'WebGPU scene':'WebGPU';
   else reason='No GPU draws';
  }
  hud.textContent=name+' · '+fps+' FPS';
  status.textContent=hud.textContent+(reason?' · '+reason:'');
 }
 sample=now=>{
  if(strip.hidden||document.hidden){start=undefined;return}
  if(start===undefined){
   start=now;frames=0;hits=gpuStatus.hits;report('–',false);
   return;
  }
  frames++;
  if(now-start>=500){
   report(Math.round(frames*1000/(now-start)),gpuStatus.active&&gpuStatus.hits>hits);
   start=now;frames=0;hits=gpuStatus.hits;
  }
 };
 document.addEventListener('visibilitychange',()=>{start=undefined});
 for(const button of buttons)button.onclick=()=>{
  setRendererMode(button.dataset.mode);
  hud.hidden=false;
  start=undefined;
  sync();draw();button.blur();
 };
 sync();
 return strip;
}

export function installLighting(draw){
 const timer=document.querySelector('#timer');
 const toggle=document.createElement('button'),adjust=document.createElement('button');
 timer.after(toggle,adjust);
 toggle.id='light-trial';
 toggle.title='Toggle lighting (L)';
 toggle.setAttribute('aria-label','Directional sprite lighting');
 toggle.disabled=true;
 toggle.textContent='…';
 adjust.textContent='☼';
 adjust.title='Adjust lighting';
 adjust.setAttribute('aria-label',adjust.title);
 adjust.id='light-adjust';
 const panel=document.createElement('section');
 panel.id='light-panel';
 panel.setAttribute('aria-label','Lighting settings');
 panel.innerHTML=`<header>SPRITE LIGHTING <button id="light-compare" type="button"></button><button type="button" aria-label="Close lighting">×</button></header>`;
 timer.closest('.game-shell').append(panel);
 const strip=installRenderer(panel,draw);
 const compare=panel.querySelector('#light-compare');
 compare.onclick=()=>toggle.click();
 const defaults={...settings};
 const sync=()=>{
  toggle.textContent='L';
  toggle.style.color=lightingEnabled()?'#ffda92':'#87909a';
  toggle.style.boxShadow=lightingEnabled()?'inset 0 -3px #ffad46':'none';
  toggle.setAttribute('aria-pressed',String(lightingEnabled()));
  compare.textContent=lightingEnabled()?'L · ON':'L · OFF';
  compare.setAttribute('aria-pressed',String(lightingEnabled()));
 };
 function open(show){
  panel.hidden=!show;
  adjust.setAttribute('aria-expanded',String(show));
 }
 function save(){
  try{localStorage.setItem('night-light-settings',JSON.stringify(settings))}catch{}
  setLighting(true);sync();draw();
 }
 const refresh=[];
 let saved;
 try{saved=JSON.parse(localStorage.getItem('night-light-settings'))}catch{}
 // Preserve the previous shared interior setting until the player separates them.
 if(Number.isFinite(saved?.fill)&&!Number.isFinite(saved.heroFill))saved.heroFill=saved.fill;
 for(const [key,name,max,step] of [
  ['strength','Overall strength',500,5],
  ['fill','Environment interior',100,1],
  ['heroes','Viking strength',300,5],
  ['heroFill','Viking interior',100,1]
 ]){
  const label=document.createElement('label');
  label.innerHTML=`<span>${name}</span><input type="range" aria-label="${name}" id="light-${key}" min="0" max="${max}" step="${step}"><output></output>`;
  const input=label.querySelector('input');
  const display=()=>{input.value=settings[key];label.lastElementChild.value=settings[key]+'%'};
  if(Number.isFinite(saved?.[key]))settings[key]=Math.max(0,Math.min(max,saved[key]));
  display();refresh.push(display);
  input.oninput=()=>{settings[key]=input.valueAsNumber;display();save()};
  input.onpointerup=()=>input.blur();
  input.onkeydown=e=>{if(e.key.startsWith('Arrow'))e.stopPropagation()};
  panel.append(label);
 }
 const reset=document.createElement('button');
 reset.textContent='Reset';
 reset.onclick=()=>{Object.assign(settings,defaults);refresh.forEach(fn=>fn());save()};
 const footer=document.createElement('footer');
 footer.textContent='Interior 0% = edges only';
 footer.append(reset);panel.append(footer);
 panel.querySelector('header button:last-child').onclick=()=>open(false);
 // Keep the control surface out of the area being inspected.
 const header=panel.querySelector('header');
 let offset;
 header.style.cursor='move';
 header.onpointerdown=e=>{
  if(e.target!==header)return;
  const rect=panel.getBoundingClientRect();
  offset=[e.clientX-rect.left,e.clientY-rect.top];
  header.setPointerCapture(e.pointerId);
 };
 header.onpointermove=e=>{
  if(!offset||!header.hasPointerCapture(e.pointerId))return;
  panel.style.transform='none';
  panel.style.left=Math.max(0,Math.min(innerWidth-panel.offsetWidth,e.clientX-offset[0]))+'px';
  panel.style.top=Math.max(0,Math.min(innerHeight-panel.offsetHeight,e.clientY-offset[1]))+'px';
 };
 window.addEventListener('resize',()=>panel.removeAttribute('style'));
 adjust.onclick=()=>{open(panel.hidden);adjust.blur()};
 toggle.onclick=()=>{setLighting(!lightingEnabled());sync();draw();toggle.blur()};
 open(false);
 window.addEventListener('keydown',event=>{
  if(event.code==='KeyL'&&!event.repeat&&!toggle.hidden&&!event.ctrlKey&&!event.altKey&&!event.metaKey)toggle.click();
  if(event.key==='Escape'&&!panel.hidden){event.stopImmediatePropagation();open(false)}
 },true);
 let current;
 return room=>{
  const here=Object.hasOwn(lightRooms,room);
  if(!here&&current){unloadLighting();current=null}
  if(here&&current!==room){
   current=room;toggle.disabled=true;toggle.textContent='…';
   selectLighting(room).then(ok=>{
    if(current!==room)return;
    if(ok){toggle.disabled=false;sync();draw()}else toggle.textContent='!';
   });
  }
  if(!!timer.hidden===here)return;
  strip.hidden=toggle.hidden=adjust.hidden=!here;
  timer.hidden=here;
  if(!here)open(false);
 };
}
