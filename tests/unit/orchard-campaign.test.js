import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step} from '../../src/core/engine.js';
import {campaignNext,campaignOrder} from '../../src/campaigns/machines/cycle-order.js';
import {cycleLevels} from '../../src/campaigns/machines/cycle-campaign.js';
import {selectHudHero} from '../../src/app/controls.js';
import {PNG} from 'pngjs';
import {readFileSync} from 'node:fs';
import {scoop,deck,orchardRows} from '../../src/levels/orchard/campaign.js';
import {objective} from '../../src/core/interactions.js';
function game(){
 const s=createState(13,'cycle'),m=s.machine;
 const select=i=>selectHudHero(s,i);
 const tick=(k={},n=1)=>{for(let i=0;i<n;i++)step(s,k,1/120)};
 const until=(check,k={},limit=1800)=>{
  while(!check()&&limit-->0)tick(k);
  assert.ok(check(),String(check)+' at '+JSON.stringify(s.heroes[s.active]));
 };
 const walk=(id,x)=>{
  select(id);
  const h=s.heroes[id],right=h.x<x;
  until(()=>(h.x-x)*(right?1:-1)>=-6||s.won,{left:!right,right});
  tick({},32);
 };
 const startWheel=()=>{
  walk(2,254);until(()=>s.heroes[2].y===108,{up:true});
  walk(2,320);
  for(let i=1;i<=3;i++){tick({jump:true});tick({},70);assert.equal(m.dig,i)}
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
test('Orchard • stable chapter 11, reversible individual forms, original controls restored',()=>{
 const {s,walk}=game(),count=cycleLevels.length;
 assert.equal(campaignOrder('fall',count)[10],13);
 assert.equal(campaignNext('fall',0,count),13);
 assert.equal(campaignNext('fall',13,count),12);
 assert.match(objective(s),/Lemming/);
 for(const h of s.heroes){
  assert.equal(h.form,-1);walk(h.id,380);assert.equal(h.form,h.id);
  walk(h.id,76);assert.equal(h.form,-1);
 }
 assert.equal(s.heroes[2].shield,true);
});
test('Orchard • early slash and an idle ride cannot skip cooperation',()=>{
 const {s,m,walk,tick,startWheel,board,until}=game();
 walk(1,1358);tick({sword:true});tick({},75);
 assert.equal(m.cut,true);assert.equal(s.power,false);
 startWheel();board();const egg=s.heroes[0];
 until(()=>egg.y<208);assert.equal(egg.y+44,scoop(m,egg.scoop).y);
 until(()=>egg.y===deck-44);assert.equal(m.bell,'tree');
 assert.equal(s.power,false);
});
test('Orchard • ordinary actions, expired ring, second pull and group completion',()=>{
 const {s,m,walk,tick,startWheel,board,until,select}=game();
 startWheel();board();
 until(()=>s.heroes[0].y<290);
 tick({jump:true});until(()=>m.bell==='held');
 until(()=>s.heroes[0].ground);walk(0,1060);tick({interact:true});
 assert.equal(m.bell,'shrine');assert.equal(m.wind,0);
 tick({},1200);assert.equal(m.gate,0);
 walk(1,1356);tick({sword:true});tick({},80);assert.equal(m.cut,true);
 select(0);tick({interact:true});until(()=>s.power);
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
