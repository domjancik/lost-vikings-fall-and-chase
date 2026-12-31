import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {strideKey} from '../../src/levels/echo/poses.js';
import {createState,step} from '../../src/core/engine.js';
import {guestPose,rungFrame,stride,workerReach,registerGuestClimb} from '../../src/levels/echo/poses.js';
import {changeForm} from '../../src/core/crew.js';
import {prepareTravellers,orchard} from '../../src/levels/echo/travellers.js';
import {scoop} from '../../src/levels/orchard/campaign.js';
import {planClimb} from '../../src/core/ladder-context.js';
import {finishClimb} from '../../src/core/movement.js';
import {access} from '../../src/levels/overload/foundry.js';

test('ground poses keep dark outer ink on light scenery, including at rest',()=>{
 const sheet=PNG.sync.read(readFileSync('assets/echo/stride.png'));
 for(let key=0;key<=30;key++){
  const at=(x,y)=>4*(((key>>2)*44+y)*sheet.width+key%4*44+x);
  let edge=0,ink=0;
  for(let y=0;y<43;y++)for(let x=0;x<44;x++){
   const k=at(x,y);
   if(!sheet.data[k+3])continue;
   if([[x-1,y],[x+1,y],[x,y-1],[x,y+1]].every(([u,v])=>sheet.data[at(u,v)+3]))continue;
   edge++;
   if(sheet.data[k]+2*sheet.data[k+1]+sheet.data[k+2]<=235)ink++;
  }
  assert.ok(edge>30&&ink===edge,'missing contour in cell '+key);
 }
});

test('Dizzy transfers support across the full stride and never uses idle as a step',()=>{
 const sheet=PNG.sync.read(readFileSync('assets/echo/stride.png'));
 const feet=[];
 for(let i=0;i<8;i++){
  const pose=guestPose({id:0,ground:true,vx:160,walk:i*8/9});
  assert.equal(pose.frame,(i+1)%8);
  const contact=[];
  for(let x=0;x<44;x++){
   const k=4*((44*(4+(i>>2))+43)*sheet.width+i%4*44+x);
   if(sheet.data[k+3])contact.push(x);
  }
  assert.ok(contact.length,'airborne walk key '+i);
  feet.push(contact.reduce((a,b)=>a+b)/contact.length);
 }
 for(const start of [0,4]){
  assert.ok(feet[start+1]>feet[start+2]&&feet[start+2]>feet[start+3]);
  assert.ok(feet[start+1]-feet[start+3]>=5);
 }
});

// Measure the limb in the shipped pixels. Distinct crop IDs alone allowed
// repeated lead legs and two alternating silhouettes through the old gate.
for(const worker of [false,true])test((worker?'Lemming':'Prince')+' plants, passes, pushes off and recovers the near leg',()=>{
 const sheet=PNG.sync.read(readFileSync('assets/echo/stride.png'));
 const frames=Array.from({length:8},(_,i)=>{
  const key=strideKey({walk:(i+.5)*(worker?6:12)/9},worker);
  const col=key%4,row=(worker?2:0)+(key>>2);
  const limb=[],opaque=[];
  let hem=0, hemBottom=0, trouser=0, rear=0, pupil=0;
  for(let y=0;y<44;y++)for(let x=0;x<44;x++){
   const at=4*((row*44+y)*sheet.width+col*44+x);
   const [r,g,b,a]=sheet.data.subarray(at,at+4);
   if(!a)continue;
   opaque.push(y);
   // Include indigo folds above the exposed feet.
   if(worker&&y>=34&&b>1.35*r&&b>(y<=38?55:85)){
    if(y<=38){hem++;hemBottom=y;}
    else trouser++;
   }
   if(worker&&y>=40&&r>110&&r>g*1.6&&r>b*1.2)rear++;
   if(x===(worker?27:28)&&y>=(worker?21:13)&&y<=(worker?23:14)&&Math.max(r,g,b)<75)pupil++;
   // Bright peach toes on the worker, white trouser leg on the runner.
   if(worker?y>=36&&r>235&&g>140&&b<170:y>=32&&g>205&&b>205)limb.push({x:x-22,y});
  }
  assert.equal(Math.max(...opaque),43);
  assert.ok(pupil>0,'lost pupil in pose '+i);
  if(worker){
   // On the return swing the hand covers the left side of the hem.
   assert.ok(hemBottom>=37&&hem>=(i===7?20:22),'lost long tunic in pose '+i);
   assert.equal(trouser,0,'cloth extends over feet in pose '+i);
   if(i===5||i===6)assert.ok(rear>0,'missing far support foot');
  }
  assert.ok(limb.length>=6);
  return {x:limb.reduce((sum,p)=>sum+p.x,0)/limb.length,y:Math.max(...limb.map(p=>p.y))};
 });
 assert.ok(frames[0].x>5&&frames[4].x< -5);
 for(let i=1;i<=4;i++)assert.ok(frames[i-1].x>frames[i].x+1);
 assert.ok(Math.abs(frames[2].x)<2&&Math.abs(frames[6].x)<4);
 assert.ok(frames[5].x<frames[6].x&&frames[6].x<frames[7].x);
 // Only five pixels of bare foot show below the tunic. Check both
 // recovery keys and require the other foot to remain on the ground.
 // The new runner bends further on the second recovery key.
 if(!worker)assert.ok(frames[6].y<=frames[2].y-3);
 for(const i of [5,6])assert.ok(frames[i].y<=frames[2].y-2);
});

test('worker hair survives the green screen and the tunic retains folds across action changes',()=>{
 for(const name of ['stride','motion']){
  const sheet=PNG.sync.read(readFileSync('assets/echo/'+name+'.png'));
  for(let frame=8;frame<16;frame++){
   let greens=0,dark=0,light=0;
   for(let y=0;y<44;y++)for(let x=0;x<44;x++){
    const k=4*(((frame>>2)*44+y)*sheet.width+frame%4*44+x);
    const [r,g,b,a]=sheet.data.subarray(k,k+4);
    if(!a)continue;
    if(g>=50&&g>=r*.87&&g>b*1.45)greens++;
    if(b>r*1.4&&b>g*1.2){
     if(b>=210&&g>=92)light++;
     if(b>=75&&b<150)dark++;
    }
   }
   assert.ok(greens>=60,name+' hair lost at '+frame);
   assert.ok(light>=3&&dark>=3,name+' flat tunic at '+frame);
  }
 }
});

test('two worker pulls change leading hand, hold a rung, and reverse without drift',()=>{
 const draw=depth=>{
  const p={id:2,form:2,y:1100+depth-44,rungOrigin:1100,climbing:true};
  registerGuestClimb(p);
  const pose=guestPose(p);
  return [pose.action,p.y,workerReach(pose.frame)];
 };
 const pull=[62,56,50,42,36,30,24,16].map(draw);
 assert.deepEqual(pull.map(r=>r[2].face),[1,1,1,1,-1,-1,-1,-1]);
 assert.equal(new Set(pull.map(r=>r[2].column)).size,8);
 assert.equal(draw(0)[0],'idle');
 assert.equal(draw(10)[0],'climb');
 assert.deepEqual(draw(29),draw(30));
 assert.equal(draw(62)[1]-draw(10)[1],52);
});

test('rest to walk lifts a foot even after riding, braking or switching actors',()=>{
 for(const id of [0,1,2]){
  const s=createState(13,'cycle'),h=s.heroes[id];s.active=id;
  Object.assign(h,{x:420,y:750,ground:true,vx:0,walk:17,form:id});
  for(const direction of ['right','left']){
   assert.equal(guestPose(h).action,'idle');
   const seen=new Set();
   for(let n=0;n<85;n++){
    step(s,{[direction]:true},1/120);
    const pose=guestPose(h);
    assert.equal(pose.action,'walk');
    if(!n&&id!==2)assert.notEqual(pose.frame,0);
    seen.add(pose.frame);
   }
   assert.equal(seen.size,8);
   for(let n=0;n<18;n++)step(s,{},1/120);
  }
 }
});

test('a fresh airborne transformation starts its own tumble and settles on contact',()=>{
 const s=createState(13,'cycle'),h=s.heroes[0];
 Object.assign(h,{form:0,ground:false,airTime:.57,vy:100});
 changeForm(s,h,-1);changeForm(s,h,0);
 assert.deepEqual(guestPose(h),{action:'tumble',frame:0});
 h.ground=true;h.vx=0;
 assert.equal(guestPose(h).action,'idle');
});

for(const hz of [60,120])test('all guest ladder spans retrace height keys at '+hz+' Hz',()=>{
 const s=createState(21,'cycle');
 const spans=[...access({hatch:1,chain:1,wind:390}),...([13,19,20].flatMap(id=>createState(id,'cycle').level.ladders))];
 for(const l of spans)for(const h of s.heroes){
  s.level={...s.level,ladders:[l]};s.active=h.id;
  Object.assign(h,{x:l.x,y:l.bottom-44,ground:true});
  const pull=input=>{
   const p=planClimb(s,h,input,1/hz);
   assert.ok(p);
   finishClimb(s,h,p.x,p.y,input);
   assert.equal(h.rungOrigin,l.top);
   assert.equal(h.rungBottom,l.bottom);
   const painted={...h,y:Math.round(h.y/2)*2,form:h.id};
   registerGuestClimb(painted);
   assert.ok(painted.y+44>=l.top&&painted.y+44<=l.bottom);
   return rungFrame(h,h.y+44,h.id===2?8:4);
  };
  const keys=[];
  for(let i=0;i<Math.floor((l.bottom-l.top)*hz/150);i++){
   const key=pull({up:true});
   assert.ok(Number.isInteger(key)&&key>=0&&key<(h.id===2?8:4));
   keys.push(key);
  }
  assert.equal(pull({}),keys.at(-1));
  for(let i=keys.length-2;i>=0;i--)assert.equal(pull({down:true}),keys[i]);
 }
});
test('actual lower garden climbs never request a missing atlas column',()=>{
 for(const x of [1990,3008,3830,4540])for(const actor of [0,1,2]){
  const s=createState(21,'cycle'),h=s.heroes[actor];
  if(x===4540)s.machine.hatch=1;
  s.active=actor;
  Object.assign(h,{x,y:(x>3500?580:1390)-44,ground:true});
  const keys=new Set();
  for(let t=0;t<100;t++){
   step(s,{up:true},1/120);
   assert.ok(h.climbing&&h.form===actor,x+' '+actor+' '+t);
   keys.add(guestPose(h).frame);
  }
  assert.equal(keys.size,actor===2?8:4);
 }
});
test('still and moving scoop passengers only animate their own steps',()=>{
 const s=createState(13,'cycle'),h=s.heroes[0],p=scoop(s.machine,2);
 s.active=0;
 Object.assign(h,{scoop:2,x:p.x,y:p.y-44,walk:3,ground:true,form:0});
 step(s,{},1/120);assert.equal(h.walk,3);
 for(let t=0;t<20;t++)step(s,{right:true},1/120);
 assert.ok(h.walk>3&&h.scoop===2);
});
test('walk keys follow distance, airtime loops and jobs do not share digging poses',()=>{
 assert.equal(stride({walk:80/9},80,4),0);
 assert.equal(guestPose({id:2,block:true,ground:true}).action,'block');
 assert.equal(guestPose({id:2,float:true,tool:.56}).action,'float');
 assert.equal(guestPose({id:0,airTime:1}).frame,2);
 assert.equal(guestPose({id:1,ground:false,vy:160}).frame,7);
});
test('samurai attack resolves even without an orchard tool update',()=>{
 const s=createState(20,'cycle'),h=s.heroes[1];s.active=1;
 h.form=1;
 prepareTravellers(s,{action:true},1/120,orchard);
 assert.equal(guestPose(h).action,'strike');
 for(let t=0;t<70;t++)prepareTravellers(s,{},1/120,orchard);
 assert.notEqual(guestPose(h).action,'strike');
});
