import {start,hint,tick} from './model.js';
import {assets,renderer} from './paint.js';
const $=s=>document.querySelector(s), canvas=$('#game'),status=$('#status'),picker=[...document.querySelectorAll('nav button')];
let s=start(),zoom=1,show=false,keys={},taps={},ctx;
const camera={x:836,y:470};
const controls={ArrowRight:'right',ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Space:'act',KeyE:'use',Tab:'next'};
function audio(){
 if(!ctx&&window.AudioContext)ctx=new AudioContext();
 if(ctx?.state==='suspended')ctx.resume();
}
function note(f,end,d,vol=.07,delay=0,wave='sine'){
 if(!ctx)return;
 const a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay;
 a.type=wave;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(end,t+d);
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d);
 a.connect(v).connect(ctx.destination);a.start(t);a.stop(t+d);
}
function play(e){
 if(e==='bell'||e==='collect'||e==='exit'){
  [1,2.003,2.96,4.17].forEach((k,i)=>note(440*k,439*k,e==='bell'?3:.85,.09/(i+1)));
 }else if(e==='gate'||e==='water'){
  for(let i=0;i<10;i++)note(190+i*7,42,.42,.066,i*.08,'triangle');
 }else if(e==='jump')note(200,820,.26);
 else if(e==='pick')note(560,370,.1);
 else if(e==='cut'||e==='chip')note(400,66,.3,.12,0,'sawtooth');
 else note(180,48,.18,.07,0,'triangle');
}
function reset(){
 s=start();keys={};taps={};status.hidden=true;show=false;
}
function changeZoom(){zoom=zoom===2?1:zoom+.5;$('#zoom').textContent=zoom+'×'}
$('#help').onclick=()=>show=!show;
$('#reset').onclick=reset;$('#zoom').onclick=changeZoom;
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
picker.forEach((b,i)=>b.onclick=()=>taps.select=i);
function press(k){
 if(k==='act'||k==='use'||k==='next')taps[k]=true;else keys[k]=true;
}
addEventListener('keydown',e=>{
 if(e.code in controls||/^Digit[123]$/.test(e.code))e.preventDefault();
 if(e.repeat)return;
 audio();
 if(s.won&&['Space','Enter'].includes(e.code))return reset();
 if(controls[e.code])press(controls[e.code]);
 if(/^Digit[123]$/.test(e.code))taps.select=Number(e.code.slice(-1))-1;
 if(e.code==='KeyR')reset();
 if(e.code==='KeyZ')changeZoom();
 if(e.code==='KeyH')show=!show;
});
addEventListener('keyup',e=>delete keys[controls[e.code]]);
addEventListener('blur',()=>{keys={};taps={}});
addEventListener('pointerdown',audio);
for(const b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.k)};
 b.onlostpointercapture=()=>delete keys[b.dataset.k];
}
function hud(){
 for(const [i,b] of picker.entries()){
  b.disabled=s.crew[i].away;b.setAttribute('aria-pressed',i===s.active);
 }
 $('#action').textContent=['Jump','Slash','Dig'][s.active];
 $('#tip').hidden=!show;$('#keys').hidden=show;
 if(show)$('#tip').textContent=hint(s);
 if(s.won&&status.hidden){
  status.innerHTML='The Clockwork Orchard<br><br>All three escaped<br><br><button>Play again</button>';
  status.hidden=false;status.querySelector('button').onclick=reset;
 }
}
try{
 const draw=renderer(canvas,await assets());
 let last=performance.now(),delay=0;
 status.hidden=true;
 let paused=false;
 document.addEventListener('review-pause',()=>paused=true);
 document.addEventListener('review-resume',()=>paused=false);
 function frame(now){
  if(paused){last=now;requestAnimationFrame(frame);return}
  const elapsed=Math.max(0,Math.min(.1,(now-last)/1000));last=now;delay+=elapsed;
  while(delay>=1/120){
   tick(s,{...keys,...taps},1/120);taps={};delay-=1/120;
  }
  for(const e of s.events.splice(0))play(e);
  const hero=s.crew[s.active],a=1-Math.exp(-elapsed*8);
  camera.x+=(hero.x-camera.x)*a;camera.y+=(hero.y-97-camera.y)*a;
  draw(s,zoom,camera);hud();
  canvas.dataset.state=JSON.stringify(s);
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}catch(err){status.textContent='Could not load the orchard. Reload to retry.';throw err}
