import {launchArc} from '../../src/levels/nightshift/campaign.js';
import {period} from '../../src/levels/chair/volley.js';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chairRun} from '../routes/chair.js';
import {createState,step} from '../../src/core/engine.js';
import {east,lowerGap,upperGap,relayPhase,relayPeriod,clampSeconds,chamber,jackJob,clampJob,serveAt,servedAt,takeAt,toastAt,endAt,summit,junction,dockY,fallTime,fallenFeed,ground,line,homeOffset,replacementLength,span} from '../../src/levels/chair/campaign.js';
const route=chairRun();
function hold(s,id,input={},frames=1){
 s.active=id;
 for(let i=0;i<frames;i++)step(s,input,1/120);
}
function open(s){
 for(let i=0;i<350;i++){
  if(Math.abs(s.machine.patrol%period-.92)<.01)return;
  hold(s,1,{});
 }
 throw Error('no opening');
}
function slam(s){
 hold(s,0,{jump:true});
 for(let i=0;i<520&&!s.machine.docked;i++)hold(s,0,{});
 assert.ok(s.machine.docked&&s.machine.crushed);
}
function at(name,skip=-1){
 const s=createState(20,'cycle');
 for(const {id,...input} of route.commands.slice(0,route.milestones.find(m=>m.name===name).frame))
  hold(s,id,id===skip&&s.machine.phase!=='welcome'?{}:input);
 return s;
}
test('Knut revises the cup before the first hit and during repairs, then stops on release',()=>{
 const early=at('archer'),s=at('printing'),m=s.machine;
 assert.ok(!early.machine.hits&&early.machine.cupClock>7);
 assert.ok(m.cupClock>early.machine.cupClock&&m.repair<1);
 const start=m.cupClock;
 hold(s,1,{},12);
 assert.ok(m.cupClock>start&&m.cupClock-start<.06);
 const free=at('retract'),stopped=free.machine.cupClock;
 assert.ok(stopped>m.cupClock);
 hold(free,1,{},240);
 assert.equal(free.machine.phase,'rest');
 assert.equal(free.machine.cupClock,stopped);
});
test('Homecoming leaves time for the answer, the pour and the toast before restart',()=>{
 const s=at('after'),m=s.machine,cues=[];
 let previous=m.sound;
 while(!s.won&&m.age<endAt+1){
  hold(s,0,{jump:true,up:true,interact:true});
  if(m.sound!==previous){
   cues.push([m.sound.name,m.age]);previous=m.sound;
  }
  assert.equal(m.phase,'dawn');
  assert.ok(s.heroes.every(h=>h.y===summit-44));
 }
 assert.deepEqual(cues.map(([name])=>name),['wake','lens','portal','hallCreak','embers','hallCups']);
 const clink=cues.find(([name])=>name==='hallCups')[1];
 assert.ok(39.5<serveAt&&serveAt<servedAt&&Math.abs(clink-servedAt)<.01);
 assert.ok(clink<takeAt&&takeAt<toastAt&&toastAt+3<m.age);
 assert.ok(s.won&&m.age>=endAt);
});
test('Fourth Chair seats the chamber and brings all four to dawn',()=>{
 for(const hz of [30,60,120]){
  const {state:s}=chairRun(hz);
  assert.ok(s.won);
  assert.equal(s.machine.deck,summit);
  assert.ok(s.heroes.every(h=>h.y===summit-44&&h.prevY===summit-44&&h.prevX===h.x&&h.support==='quay'));
  assert.equal(s.machine.friend,2500-homeOffset);
 }
});
for(const id of [0,1,2])test('Fourth Chair needs operator '+id+' before rescue',()=>{
 const s=at('rest',id);assert.equal(s.machine.phase,'hoist');
 assert.ok(!s.won);
});
test('Only the brake holds the chamber down. A premature shot can be retried',()=>{
 const s=at('dock'),m=s.machine;
 assert.equal(m.bottom,dockY);assert.equal(m.cover,1);
 open(s);hold(s,1,{action:true});hold(s,0,{jump:true});hold(s,1,{},150);
 assert.equal(m.hits,undefined);assert.ok(m.bottom<dockY);
 hold(s,1,{},700);assert.equal(m.cover,1);
 open(s);hold(s,1,{action:true});hold(s,1,{},145);assert.equal(m.hits,1);
});
test('The floor stops work with Olaf absent, shield down or shield raised',()=>{
 for(const x of [500,1500,2150]){
  const s=at('approach');s.heroes[2].x=x;
  hold(s,2,{jump:x===1500});hold(s,1,{},900);
  assert.equal(s.machine.bottom,dockY);assert.equal(s.machine.cover,1);
  assert.equal(s.machine.reveal.kind,'aim');
  hold(s,2,{});assert.equal(s.machine.reveal,null);
 }
});
test('The maker waits for the slowest companion',()=>{
 const s=at('walk'),x=s.machine.friend;
 hold(s,0,{},600);assert.equal(s.machine.phase,'walk');
 assert.ok(s.machine.friend>=x&&s.machine.friend<=s.heroes[0].x-42);
});

test('The six walking keys share a planted sole and a steady eye highlight and pupil',()=>{
 const image=PNG.sync.read(fs.readFileSync('assets/chair/crew.png'));
 for(const cell of [4,5,6,7,10,11]){
  const at=(x,y)=>4*((32*Math.floor(cell/4)+y)*image.width+32*(cell%4)+x);
  const eye=at(19,10);
  assert.ok(image.data[eye]>240&&image.data[eye+1]>240&&image.data[eye+4]<50);
  assert.equal(image.data[eye+3],255);assert.equal(image.data[eye+7],255);
  for(const y of [5,29])assert.ok(Array.from({length:32},(_,x)=>image.data[at(x,y)+3]).some(Boolean));
 }
});
test('The maker keeps a connected silhouette from crown to boots after keying',()=>{
 const image=PNG.sync.read(fs.readFileSync('assets/chair/crew.png'));
 for(let i=0;i<14;i++){
  const alpha=new Set();
  for(let x=0;x<32;x++)for(let y=0;y<32;y++){
   if(image.data[((32*Math.floor(i/4)+y)*128+i%4*32+x)*4+3])alpha.add(y);
  }
  assert.equal(alpha.size,Math.max(...alpha)-Math.min(...alpha)+1,'cell '+i);
 }
});

test('Unopposed claws fabricate a working replacement after every shot',()=>{
 const s=at('printing'),m=s.machine;
 assert.ok(m.repair>0&&m.repair<1);
 for(let i=1;i<=3;i++){
  hold(s,1,{},320);
  assert.equal(m.phase,'hoist');assert.equal(m.repair,1);assert.equal(m.hits,i);
  for(let f=0;f<1350&&m.jack!==1;f++)hold(s,0,{});
  assert.equal(m.jack,1);
  slam(s);open(s);hold(s,1,{action:true});hold(s,1,{},140);
  assert.equal(m.hits,i+1);assert.ok(m.repair<1);
 }
});
test('The insulator sends a stalled spark back along the wire and allows a clean retry',()=>{
 const s=at('wire'),m=s.machine;
 hold(s,2,{left:true},110);assert.ok(m.insulator>0);
 hold(s,2,{},22);assert.ok(m.discharge&&m.spark.x>2060&&m.spark.x<2220);
 hold(s,2,{},60);assert.equal(m.spark.x,2220);assert.equal(m.insulator,0);
 hold(s,2,{left:true},78);hold(s,2,{left:true,jump:true});hold(s,2,{left:true},160);
 assert.equal(m.spark.x,1740);assert.equal(m.insulator,0);
});
test('The powered jack beats static weight, then an impact seats the chamber until reconnection',()=>{
 const s=at('divert'),m=s.machine;
 assert.equal(m.jack,1);assert.equal(m.tension,1);assert.ok(!m.docked);
 open(s);hold(s,1,{action:true});hold(s,1,{},140);assert.equal(m.hits,1);
 slam(s);assert.equal(m.jack,0);
 hold(s,0,{},1480);assert.equal(m.jack,1);assert.ok(!m.docked);
});
function moveSpark(s,input,end){
 for(let i=0;i<1440&&!end();i++)hold(s,2,input);
 assert.ok(end(),JSON.stringify(s.machine.spark));
}
function backToFork(s){
 const m=s.machine,p=m.spark;
 const go=(input,end)=>moveSpark(s,input,end);
 go({right:true},()=>p.x===upperGap[0]);
 go({},()=>!relayPhase(m,s.time).charge);
 hold(s,2,{right:true,jump:true});
 go({right:true},()=>p.x===east);
 go({},()=>!relayPhase(m,s.time).warning&&!relayPhase(m,s.time).jaws);
 go({down:true},()=>p.y===junction);
 go({left:true},()=>p.x===lowerGap[1]);
 hold(s,2,{left:true,jump:true});
 go({left:true},()=>p.x===chamber);
}
test('Missed arc returns to the correct rail and the chamber can restore Olaf early',()=>{
 const s=at('wire'),m=s.machine;
 hold(s,2,{left:true},72);hold(s,2,{left:true,jump:true});hold(s,2,{left:true},28);hold(s,2,{},100);
 assert.equal(m.spark.x,2080);assert.equal(m.spark.y,648);
 backToFork(s);
 assert.equal(m.build,0);hold(s,2,{interact:true});hold(s,2,{down:true},450);
 assert.equal(m.spark,null);assert.equal(s.heroes[2].form,-1);
 hold(s,2,{interact:true});assert.equal(s.heroes[2].form,-1);assert.equal(m.spark,null);
 hold(s,2,{},300);assert.equal(s.items.filter(i=>i.type==='jobBomber').length,1);
});
test('A bypass renews power and the brake has to remain held through impact',()=>{
 const s=at('bypass'),m=s.machine;
 hold(s,1,{},420);assert.equal(m.feed,0);assert.equal(m.divert,0);
 hold(s,2,{interact:true});hold(s,2,{},110);slam(s);
 open(s);hold(s,1,{action:true});hold(s,0,{right:true},160);
 assert.equal(m.phase,'hoist');assert.equal(m.tension,0);
});
test('Cutting the feed during welding also prevents a replacement pin',()=>{
 const s=at('fork'),m=s.machine;
 slam(s);
 open(s);hold(s,1,{action:true});hold(s,1,{},136);
 assert.equal(m.hits,2);hold(s,2,{interact:true});hold(s,2,{},90);
 assert.equal(m.phase,'free');assert.ok(m.repair<1);
});
test('the cut bar falls clear before printing, settles and stays out of the live span',()=>{
 const s=at('falling'),m=s.machine;
 assert.equal(fallenFeed(0),line);
 assert.equal(fallenFeed(fallTime),ground-16);
 assert.ok(fallenFeed(fallTime+.1)<ground-16);
 assert.equal(fallenFeed(fallTime+.3),ground-16);
 assert.equal(replacementLength(m),0);
 let length=0;
 while(m.divert){
  hold(s,2,{});
  const next=replacementLength(m);
  assert.ok(next>=length&&next-length<.2);
  if(next)assert.ok(fallenFeed(s.time-m.cutAt)>line+36);
  length=next;
 }
 assert.equal(length,span);
 hold(s,2,{interact:true});
 assert.equal(m.previousScrap,true);assert.equal(replacementLength(m),0);
});
test('a Viking at the output cannot use the glass as an entry or spend the Bomber outside the field',()=>{
 const s=at('charger'),o=s.heroes[2],m=s.machine;
 hold(s,2,{interact:true});hold(s,2,{item:true});
 assert.equal(o.inventory[0],'jobBomber');assert.ok(!m.preview&&!m.spark);
 for(let i=0;i<320&&o.x<2210;i++)hold(s,2,{right:true});
 hold(s,2,{},40);assert.equal(o.form,-1);assert.ok(Math.abs(o.x-2220)<70);
 hold(s,2,{interact:true,item:true});assert.equal(o.inventory[0],'jobBomber');assert.ok(!m.spark);
});
test('changing operators cancels the preview but a committed fuse finishes unattended',()=>{
 const s=at('intake'),o=s.heroes[2],m=s.machine;
 assert.equal(o.form,2);assert.ok(m.preview);
 hold(s,1,{});assert.ok(!m.preview);assert.equal(o.inventory[0],'jobBomber');
 hold(s,2,{item:true});hold(s,2,{});hold(s,2,{item:true});
 assert.equal(o.inventory[0],null);hold(s,0,{},598);assert.ok(!m.spark);
 hold(s,0,{},3);assert.equal(o.form,3);assert.ok(m.broken&&m.spark);
});
test('the return socket requires a real turn and the platform delivers the body without input',()=>{
 const s=at('return'),m=s.machine;
 hold(s,2,{down:true},160);assert.equal(m.build,0);assert.equal(m.branch,0);
 hold(s,2,{interact:true});hold(s,0,{},38);
 assert.ok(m.branch>0&&m.branch<1);
 hold(s,2,{down:true},200);assert.ok(m.build>0&&m.build<1);
 hold(s,1,{},220);assert.equal(m.spark,null);
 assert.ok(s.heroes[2].ground&&s.heroes[2].shield);
 assert.equal(s.items.length,0);
});
test('an early rebuild cannot restart the press during the same power cut',()=>{
 const s=at('recut'),m=s.machine;
 const until=(input,end)=>{
  for(let i=0;i<1440&&!end();i++)hold(s,2,input);
  assert.ok(end());
 };
 until({right:true},()=>m.spark.x===1900);
 hold(s,2,{right:true,jump:true});
 backToFork(s);
 hold(s,2,{interact:true});
 until({down:true},()=>!m.spark);
 assert.ok(m.divert>0&&m.rearm&&m.broken);
 assert.equal(s.items.length,0);
 until({},()=>!m.divert);
 assert.equal(s.items.length,0);
 until({},()=>s.items.length===1);
 assert.equal(s.items[0].type,'jobBomber');
});
test('both spark crossings share the same jump rules on either lip',()=>{
 for(const [left,right] of [[1390,1550],[1900,2060],lowerGap,upperGap]){
  for(const side of [-1,1]){
   const x=side===1?left:right;
   for(const dx of [-1,0,1]){
    const p={x};launchArc(p,dx,left,right);
    assert.equal(p.flight,dx===-side?undefined:side);
   }
   const far={x:x-side*81};launchArc(far,side,left,right);assert.ok(!far.flight);
  }
 }
});
test('the replacement stamp can actually free a second spark after early assembly',()=>{
 const s=at('switch'),m=s.machine,o=s.heroes[2];
 hold(s,2,{interact:true});hold(s,2,{down:true},450);hold(s,2,{},310);
 assert.equal(m.spark,null);assert.equal(m.branch,0);
 for(let i=0;i<450&&o.x>1780;i++)hold(s,2,{left:true});
 hold(s,2,{},45);hold(s,2,{interact:true});assert.equal(o.inventory[0],'jobBomber');
 for(let i=0;i<300&&o.x<1970;i++)hold(s,2,{right:true});
 hold(s,2,{},45);hold(s,2,{item:true});hold(s,2,{});hold(s,2,{item:true});
 hold(s,2,{},610);
 assert.equal(o.form,3);assert.ok(m.spark);assert.equal(s.items.length,0);
});

test('The panorama and open door both wait indefinitely while the sky keeps moving',()=>{
 const s=at('after'),m=s.machine;
 for(const [at,flag] of [[18,'door'],[23.96,'entered']]){
  const start=m.skyTime;
  hold(s,0,{},1500);
  assert.equal(m.age,at);
  assert.ok(m.skyTime>start+12&&!m[flag]&&!s.won);
  hold(s,0,{interact:true});
  assert.ok(m[flag]);
 }
 hold(s,0,{},330);
 assert.ok(s.heroes.every(h=>h.x<2492)&&m.friend<2492);
});

test('Knut redirects two working makers before either defense can engage',()=>{
 const s=at('dispatch'),m=s.machine;
 const start=m.jackAt,trip=jackJob(m,s.time);
 assert.ok(trip.travel>0&&trip.travel<1);
 assert.equal(trip.built,0);
 assert.equal(m.jack,undefined);
 hold(s,1,{},120);
 const welding=jackJob(m,s.time);
 assert.equal(welding.travel,1);
 assert.ok(welding.built>0&&welding.built<1);
 assert.equal(m.jack,undefined);
 hold(s,1,{},90);
 assert.equal(jackJob(m,s.time).built,1);
 assert.ok(m.jack>0);
 assert.equal(m.jackAt,start);
 assert.equal(m.clampAt,undefined);
});
test('The wire maker waits for the climbing spark, then leaves the installed jaws behind',()=>{
 const s=at('ignition'),m=s.machine;
 hold(s,2,{},360);
 assert.equal(m.clampAt,undefined);
 for(let i=0;i<360&&m.spark.y!==junction;i++)hold(s,2,{up:true});
 const start=m.clampAt;
 assert.ok(clampJob(m,s.time).travel>0);
 assert.equal(clampJob(m,s.time).built,0);
 moveSpark(s,{right:true},()=>m.spark.x===chamber);
 hold(s,2,{up:true},58);
 assert.ok(clampJob(m,s.time).built>0&&clampJob(m,s.time).built<1);
 hold(s,2,{up:true},72);
 // The old vertical shortcut is physically gone.
 assert.equal(m.spark.y,junction);
 assert.equal(m.spark.x,chamber);
 assert.equal(clampJob(m,s.time).built,1);
 assert.equal(m.clampAt,start);
});
test('The final jaws close on the shorter clock and slide back on takeoff',()=>{
 const s=at('clamp'),m=s.machine,start=m.clampAt;
 assert.ok(clampSeconds<1);
 const jaws=m.jaws;
 assert.ok(jaws>0);
 hold(s,2,{left:true,jump:true},1);
 hold(s,2,{left:true},2);
 assert.ok(m.jaws>0&&m.jaws<jaws);
 hold(s,2,{left:true},150);
 assert.equal(m.jaws,0);
 assert.equal(m.clampAt,start);
});

test('both timed obstacles reject a bad approach and allow a local retry after switching away',()=>{
 const s=at('recoil'),m=s.machine;
 assert.equal(m.pistonReturn,junction);
 hold(s,0,{},100);
 assert.equal(m.spark.x,lowerGap[1]);assert.equal(m.spark.y,junction);
 assert.equal(m.pistonReturn,0);
 hold(s,2,{up:true},240);assert.equal(m.spark.y,junction);
 const arc=at('short'),p=arc.machine.spark;
 assert.ok(p.repelled);
 hold(arc,1,{},120);
 assert.ok(p.x>=upperGap[1]&&p.x<=east);
 assert.ok(!p.flight&&!p.repelled);assert.equal(p.y,line);
 assert.equal(at('fork').machine.spark.x,1740);
});
test('the lift relay offers distinct danger and safe windows across a full cam cycle',()=>{
 for(const [name,keys,success] of [
  ['foot',{up:true},p=>p.y===line],
  ['highLip',{left:true},p=>p.x<=upperGap[0]]
 ]){
  const s=at(name),n=Math.round(relayPeriod*30);
  const results=[];
  for(let i=0;i<n;i++){
   const trial=structuredClone({...s,itemAction:undefined});
   hold(trial,2,{},4*i);
   hold(trial,2,{...keys,jump:name==='highLip'});
   hold(trial,2,keys,127);
   results.push(success(trial.machine.spark)?'o':'x');
  }
  const window=char=>Math.max(...results.join('').repeat(2).split(char).map(s=>s.length))/30;
  console.log(name,'safe',window('x'),'unsafe',window('o'));
  assert.ok(window('x')>1&&window('o')>.85);
 }
});
test('no live jaws or current remain on the way back and the fork accepts its whole contact',()=>{
 const s=at('quiet'),m=s.machine;
 for(let i=0;i<360;i++){
  const r=relayPhase(m,s.time);
  assert.ok(!r.hot&&!r.crush&&!r.charge&&!r.jaws);
  hold(s,2,{});
 }
 for(const dx of [-36,0,36,38]){
  const home=at('return'),p=home.machine.spark;
  p.x=chamber+dx;
  hold(home,2,{interact:true});
  assert.ok(Math.abs(p.x-(chamber+dx))<3);
  hold(home,0,{},112);
  assert.equal(home.machine.branch,dx===38?0:1);
  if(dx!==38)assert.equal(p.x,chamber);
 }
});
