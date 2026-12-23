import test from 'node:test';import assert from 'node:assert/strict';
globalThis.Image??=class extends EventTarget{complete=false;naturalWidth=0;};
const {sewerGlobeRig}=await import('../../src/levels/sewer/globe-art.js');
const globe=(distance=0)=>({phase:'run',x:400+distance,y:716,legs:1,distance,rotation:0,legCount:6});
test('globe rig has six distinct legs with three near and three far articulated chains',()=>{const legs=sewerGlobeRig(globe());assert.equal(legs.length,6);assert.equal(legs.filter(a=>a.near).length,3);assert.equal(new Set(legs.map(a=>a.foot.x+":"+a.foot.y)).size,6);for(const a of legs){assert.ok(Math.abs(Math.hypot(a.knee.x-a.hip.x,a.knee.y-a.hip.y)-16)<.001);assert.ok(Math.abs(Math.hypot(a.ankle.x-a.knee.x,a.ankle.y-a.knee.y)-18)<.001);assert.ok(a.foot.y<=760);}});
test('opposite alternating tripods plant three feet while the others lift',()=>{for(const d of [1,3,5]){const legs=sewerGlobeRig(globe(d));assert.equal(legs.filter(a=>a.stance).length,3);for(const a of legs.filter(a=>a.stance))assert.equal(a.foot.y,760);const planted=legs.filter(a=>a.stance).map(a=>a.id);assert.deepEqual(planted,[0,2,4]);}assert.deepEqual(sewerGlobeRig(globe(15)).filter(a=>a.stance).map(a=>a.id),[1,3,5]);});
test('planted feet stay fixed in world space and the gait has no loop jump',()=>{const a=sewerGlobeRig(globe(2)),b=sewerGlobeRig(globe(3));for(const leg of a.filter(a=>a.stance)){const next=b.find(b=>b.id===leg.id);assert.equal(next.foot.x,leg.foot.x);assert.equal(next.foot.y,leg.foot.y);}for(let d=0;d<48;d+=.1){const before=sewerGlobeRig(globe(d)),after=sewerGlobeRig(globe(d+.1));for(let i=0;i<6;i++)assert.ok(Math.hypot(before[i].foot.x-after[i].foot.x,before[i].foot.y-after[i].foot.y)<1);}});

test('full stride preserves rigid segment lengths instead of stretching to wide foot targets',()=>{for(let distance=0;distance<96;distance+=.5)for(const leg of sewerGlobeRig(globe(distance))){assert.ok(Math.abs(Math.hypot(leg.knee.x-leg.hip.x,leg.knee.y-leg.hip.y)-16)<.001);assert.ok(Math.abs(Math.hypot(leg.ankle.x-leg.knee.x,leg.ankle.y-leg.knee.y)-18)<.001);}});

test('airborne deployed feet remain attached below the hopping globe with rigid links',()=>{for(const y of [678,700,716,736])for(const extension of [.01,.2,.6,1]){const g={...globe(0),phase:'hop',y,legs:extension};for(const leg of sewerGlobeRig(g)){assert.ok(leg.foot.y<=y+44);assert.ok(Math.abs(Math.hypot(leg.knee.x-leg.hip.x,leg.knee.y-leg.hip.y)-16)<.01);assert.ok(Math.abs(Math.hypot(leg.ankle.x-leg.knee.x,leg.ankle.y-leg.knee.y)-18)<.01);}}});

test('fore and aft knees hinge out from the chassis rather than crossing under its center',()=>{for(let distance=0;distance<24;distance+=.5){const legs=sewerGlobeRig(globe(distance));for(const id of [0,3])assert.ok(legs[id].knee.x<legs[id].hip.x);for(const id of [2,5])assert.ok(legs[id].knee.x>legs[id].hip.x);}});

test('the roof grip and inverted steps stay planted through fabrication',async()=>{
 const {createState,step}=await import('../../src/core/engine.js');
 const {fabrication}=await import('../../src/levels/sewer/globe.js');
 for(const hz of [60,120]){
  const s=createState(10,'cycle'),g=s.machine.globe;
  const roof=s.level.layout.solids.find(a=>a.roost),surface=roof.y+roof.h;
  let last,holds=0,strides=0,lowerRim;
  const seen=new Set();
  for(let i=0;i<10*hz;i++){
   step(s,{},1/hz);
   seen.add(g.phase);
   if(!['make','escape'].includes(g.phase))continue;
   const legs=sewerGlobeRig(g);
   for(const leg of legs){
    assert.ok(leg.foot.x>=roof.x&&leg.foot.x<=roof.x+roof.w);
    assert.ok(leg.foot.y>=surface-1e-5);
    if(g.phase==='make'||leg.stance){
     assert.ok(Math.abs(leg.foot.y-surface)<1e-5);
     if(last?.[leg.id].stance&&leg.stance){
      assert.ok(Math.abs(last[leg.id].foot.x-leg.foot.x)<.01);
      if(g.phase==='escape')strides++;
     }
    }
   }
   last=legs;
   const p=fabrication(g);
   if(p&&!p.flight){
    lowerRim=g.y+24;holds++;assert.equal(p.x,g.x);assert.equal(p.bottom,g.y+16);
   }
  }
  assert.ok(holds>hz*2&&strides>hz);
  const erik=s.heroes[0];erik.x=450;
  let head=Infinity;
  for(let i=0;i<hz;i++){
   step(s,{jump:i===0},1/hz);
   head=Math.min(head,erik.y-28);
  }
  assert.ok(head<600&&head>lowerRim,'Erik jumps but cannot touch the Orb');
  for(const phase of ['vault','make','escape','detach','gone'])assert.ok(seen.has(phase),phase);
 }
});

test('both powered jumps load planted legs before takeoff and absorb the return',async()=>{
 const {createState,step}=await import('../../src/core/engine.js');
 for(const hz of [60,120]){
  const s=createState(10,'cycle'),g=s.machine.globe;
  const samples={settle:[],crouch:[],landing:[]};
  for(let i=0;i<hz*10;i++){
   step(s,{},1/hz);
   const row=samples[g.phase];
   if(!row||g.legs<1||g.phase==='crouch'&&g.phaseTime<.08)continue;
   const feet=sewerGlobeRig(g).map(a=>[a.foot.x,a.foot.y]);
   assert.ok(feet.every(([,y])=>y===760));
   if(row.length)assert.deepEqual(feet,row[0].feet);
   row.push({feet,y:g.y});
  }
  for(const row of Object.values(samples)){
   assert.ok(Math.abs(row[0].y-716)<.2);
   assert.ok(Math.max(...row.map(a=>a.y))>=726);
   assert.ok(row.at(-1).y<Math.max(...row.map(a=>a.y))-3);
  }
 }
});

test('all three supplies follow a single throw until impact and settle at their actual pickup',async()=>{
 const {fabrication}=await import('../../src/levels/sewer/globe.js');
 for(const [made,x] of [390,445,500].entries()){
  const pose=phaseTime=>fabrication({phase:'make',made,phaseTime,x:450,y:474});
  const frames=Array.from({length:63},(_,i)=>pose(.76+i*.01));
  const vx=frames[1].x-frames[0].x;
  assert.equal(frames[0].x,450);
  assert.equal(Math.sign(vx),Math.sign(x-450));
  for(let i=2;i<frames.length;i++){
   const [a,b,c]=frames.slice(i-2,i+1);
   assert.ok(Math.abs(c.x-b.x-vx)<1e-8);
   assert.ok(Math.abs(c.bottom-2*b.bottom+a.bottom-1250*.01**2)<1e-8);
  }
  assert.equal(frames.at(-1).bottom,760);
  assert.ok(pose(1.49).bottom<760);
  assert.equal(pose(1.6).x,x);
  assert.equal(pose(1.6).bottom,760);
 }
});

test('each audible impact coincides with contact and each handoff follows the bounce',async()=>{
 const {createState,step}=await import('../../src/core/engine.js');
 for(const hz of [60,120]){
  const s=createState(10,'cycle'),m=s.machine,g=m.globe;
  let hits=0,count=0;
  for(let i=0;i<10*hz;i++){
   const serial=m.eventSerial;
   step(s,{},1/hz);
   if(g.phase==='make'&&g.phaseTime>1.3){
    for(const e of m.events.filter(e=>e.id>=serial)){
     if(e.name!==['globeBounce','lever','click'][hits])continue;
     assert.ok(Math.abs(g.phaseTime-1.38)<1/hz);
     assert.ok(Math.abs(e.y-760)<3);
     hits++;
    }
   }
   if(g.made>count){
    assert.equal(hits,++count);
    const item=s.items.find(a=>a.id===['sewer-lamp','sewer-oil','sewer-lens'][count-1]);
    assert.equal(item.y+44,760);
    assert.equal(item.x,390+(count-1)*55);
   }
  }
  assert.equal(count,3);
 }
});
