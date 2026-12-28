import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {campaignNext,campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {cycleLevels} from '../../src/campaigns/machines/cycle-campaign.js';
import {selectHudHero} from '../../src/app/controls.js';
import {PNG} from 'pngjs';
import {readFileSync} from 'node:fs';
import {scoop,deck,orchardRows,orchardLayers,landing,ladder} from '../../src/levels/orchard/campaign.js';
import {objective} from '../../src/core/interactions.js';
test('Orchard scenery covers the camera and keeps supports independently grounded',()=>{
 const file=name=>readFileSync(new URL('../../'+name,import.meta.url));
 const manifest=JSON.parse(file('config/release-manifest.json'));
 const assets=JSON.stringify(manifest);
 assert.ok(!assets.includes('assets/orchard/stage.png'));
 for(const id of ['valley','aqueduct','masonry','garden']){
  const path='assets/orchard/'+id+'.png';
  assert.ok(assets.includes(path));
  const {width,height,data}=PNG.sync.read(file(path));
  assert.deepEqual([width,height],[836,id==='garden'?71:470]);
  const alpha=data.filter((_,i)=>i%4===3);
  if(id==='masonry'||id==='aqueduct'){
   assert.ok(alpha.includes(0)&&alpha.includes(255));
   if(id==='masonry')for(const x of [100,178,530,702])
    assert.equal(alpha[394*width+x],255,'foundation at '+x);
  }else assert.ok(alpha.every(a=>a===255));
 }
 for(const [w,h] of [[1672,940],[1404,790],[702,396],[1140,528]]){
  for(const x of [0,1672-w])for(const y of [0,940-h]){
   const {far,middle}=orchardLayers({x,y});
   for(const p of [far,middle]){
    assert.ok(p.x<=x&&p.y<=y&&p.x+1672>=x+w&&p.y+940>=y+h);
    assert.ok(p.x%2===0&&p.y%2===0);
   }
   if(x)assert.ok(far.x>middle.x&&middle.x>0);
   if(y)assert.ok(far.y>middle.y&&middle.y>0);
  }
 }
});

function game(hz=120){
 const s=createState(13,'cycle'),m=s.machine;
 const select=i=>selectHudHero(s,i);
 const tick=(k={},n=1)=>{for(let i=0;i<n;i++)step(s,k,1/hz)};
 const until=(check,k={},limit=1800)=>{
  while(!check()&&limit-->0)tick(k);
  assert.ok(check(),String(check)+' at '+JSON.stringify(s.heroes[s.active]));
 };
 const walk=(id,x)=>{
  if(s.active!==id)select(id);
  const h=s.heroes[id],right=h.x<x;
  until(()=>(h.x-x)*(right?1:-1)>=-6||s.won,{left:!right,right});
  tick({},32);
 };
 const startWheel=()=>{
  walk(2,254);until(()=>s.heroes[2].y===108,{up:true});
  walk(2,320);
  for(let i=1;i<=3;i++){tick({item:true});tick({},70);assert.equal(m.dig,i)}
 };
 const board=()=>{
  walk(0,900);
  for(let i=0;i<8;i++){
   tick({jump:true});tick({},12);until(()=>s.heroes[0].ground);
   if(s.heroes[0].support==='scoop')return;
   tick({},16);
  }
  assert.fail('No scoop');
 };
 return {s,m,tick,select,until,walk,startWheel,board};
}
test('Orchard • stable chapter 10, reversible individual forms, original controls restored',()=>{
 const {s,walk}=game(),count=cycleLevels.length;
 assert.equal(campaignOrder('fall',count)[9],13);
 assert.equal(campaignNext('fall',9,count),13);
 assert.equal(campaignNext('fall',13,count),15);
 assert.match(objective(s),/Lemming/);
 for(const h of s.heroes){
  assert.equal(h.form,-1);walk(h.id,380);assert.equal(h.form,h.id);
  walk(h.id,76);assert.equal(h.form,-1);
 }
 assert.equal(s.heroes[2].shield,true);
});
for(const id of [0,1,2])test('Orchard • ladder round trip and midair handoff for form '+id,()=>{
 const {s,m,tick,select,walk,until}=game(),h=s.heroes[id];
 walk(id,254);tick({up:true},120);
 assert.equal(h.support,'ladder');assert.equal(h.x,254);
 const y=h.y;
 tick({},60);assert.equal(h.y,y);
 select((id+1)%3);tick({down:true},60);assert.equal(h.y,y);
 select(id);tick({down:true},36);tick({up:true},36);
 assert.ok(Math.abs(h.y-y)<1e-7);
 until(()=>h.y===108,{up:true});assert.ok(!h.climbing);
 walk(id,320);tick({item:true});tick({},140);
 assert.equal(m.dig,id===2?1:0);assert.equal(m.bell,'tree');
 walk(id,254);until(()=>h.y===750,{down:true});
 assert.ok(!h.climbing);assert.equal(h.x,254);
 assert.ok(!m.water);assert.ok(!s.power);
});
test('Orchard • early slash and an idle ride cannot skip cooperation',()=>{
 const {s,m,walk,tick,startWheel,board,until}=game();
 walk(1,1358);tick({action:true});tick({},75);
 assert.equal(m.cut,false);assert.equal(s.power,false);
 startWheel();board();const egg=s.heroes[0];
 until(()=>egg.y<208);assert.equal(egg.y+44,scoop(m,egg.scoop).y);
 until(()=>egg.y===deck-44);assert.equal(m.bell,'tree');
 assert.equal(s.power,false);
});
for(const hz of [120,60,30])test('Orchard • ordinary actions, expired ring, second pull and group completion at '+hz+' Hz',()=>{
 const {s,m,walk,tick,startWheel,board,until,select}=game(hz);
 startWheel();board();
 until(()=>s.heroes[0].y<290);
 tick({jump:true});until(()=>m.bell==='held');
 until(()=>s.heroes[0].ground);walk(0,1060);tick({interact:true});
 assert.equal(m.bell,'shrine');assert.equal(m.wind,0);
 tick({},13*hz);assert.equal(m.gate,0);
 walk(1,1356);tick({action:true});tick({},80);assert.equal(m.cut,false);
 select(0);tick({interact:true});until(()=>m.gate>.2);
 select(1);tick({action:true});tick({},80);assert.equal(m.cut,true);
 until(()=>s.power);
 walk(1,1550);walk(0,1518);assert.equal(s.won,false);
 walk(2,254);until(()=>s.heroes[2].y===750,{down:true});walk(2,1550);
 assert.equal(s.won,true);
 assert.deepEqual(s.heroes.map(h=>h.form),[-1,-1,-1]);
});

test('Orchard • machine hall coverage matches both transformation edges on every native row',()=>{
 const {width,height,data}=PNG.sync.read(readFileSync(new URL('../../assets/orchard/vault.png',import.meta.url)));
 const margin=width/2;
 assert.equal(height*2,orchardRows.at(-1)[0]);
 for(let y=0;y<height;y++){
  const [,left,right]=orchardRows[y];
  assert.ok(left<=margin*2&&1672-right<=margin*2);
  for(let col=0;col<width;col++){
   const x=2*(col<margin?col:836-width+col);
   assert.equal(data[4*(y*width+col)+3],x<left||x>=right?255:0);
  }
 }
});

for(const id of [0,1,2])test('Orchard • upper walk terminates at the two physical stops for form '+id,()=>{
 const {s,walk,tick,until}=game(),h=s.heroes[id];
 walk(id,ladder.x);until(()=>h.y+44===ladder.top,{up:true});
 tick({left:true},180);
 assert.equal(h.x,landing.x+16);
 assert.equal(h.y+44,landing.y);
 assert.equal(h.form,id);
 tick({right:true},180);
 assert.equal(h.x,landing.x+landing.w-16);
 assert.equal(h.y+44,landing.y);
 if(id===2){
  tick({item:true});tick({},80);
  assert.equal(s.machine.dig,1);
 }
 walk(id,ladder.x);until(()=>h.y+44===deck,{down:true});
 assert.equal(h.climbing,false);
});
test('Orchard • the workshop to the left of the landing has no invisible floor',()=>{
 const {s,tick}=game(),h=s.heroes[2];
 Object.assign(h,{x:104,y:60,ground:false});
 tick({},150);
 assert.equal(h.y+44,deck);
});

test('Orchard • the wheel starts only once the first bucket takes water',()=>{
 const {s,m,tick,until,walk}=game(),initial=m.angle;
 walk(2,ladder.x);until(()=>s.heroes[2].y+44===ladder.top,{up:true});walk(2,320);
 for(let i=0;i<2;i++){tick({item:true});tick({},70)}
 tick({item:true});until(()=>m.water);
 until(()=>m.filled.some(Boolean));
 assert.equal(m.angle,initial);
 tick({},80);assert.ok(m.speed<0);
});
test('Orchard • missing the final dig does not lose the only tool',()=>{
 const {s,m,tick,walk,until}=game(),h=s.heroes[2];
 walk(2,ladder.x);until(()=>h.y+44===ladder.top,{up:true});walk(2,320);
 for(let i=0;i<2;i++){tick({item:true});tick({},70)}
 tick({item:true});tick({jump:true});tick({},100);
 assert.equal(m.dig,2);
 assert.ok(h.inventory.includes('jobDig'));
 tick({item:true});until(()=>m.water);
 assert.ok(!h.inventory.includes('jobDig'));
});

test('Orchard • releasing the sluice stalls the cups and an armed bell, returning resumes the strike',()=>{
 const {s,m,walk,tick,startWheel,board,until,select}=game();
 startWheel();board();
 until(()=>s.heroes[0].y<290);
 tick({jump:true});until(()=>m.bell==='held');
 until(()=>s.heroes[0].ground);walk(0,1060);
 walk(2,254);tick({down:true},300);
 assert.equal(m.valve,0);assert.equal(m.speed,0);
 select(0);tick({interact:true});tick({},240);
 assert.equal(m.bell,'shrine');assert.equal(m.wind,0);assert.equal(m.gate,0);
 select(2);until(()=>s.heroes[2].y+44===ladder.top,{up:true});
 until(()=>m.wind>0);until(()=>m.gate>.2);
 assert.ok(m.filled.some(Boolean));
 assert.ok(Array.from({length:8},(_,i)=>scoop(m,i)).some(p=>p.x>920&&p.y<614));
 walk(1,1356);tick({action:true});until(()=>s.power);
});
