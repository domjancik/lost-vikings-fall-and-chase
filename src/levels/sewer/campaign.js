import {prepareCrew} from '../../core/crew.js';
import {createSewerGlobe,stepSewerGlobe} from './globe.js?v=sewer136';
import {integrateMotion} from '../../core/movement.js';
import {pickupItem,useItem,giveItem,message} from '../../core/inventory.js?v=alehall135';
import {damage} from '../../core/health.js';
import {segmentHit} from '../../core/projectile-collision.js';
import {sewerSprayGeometry,sewerSprayTouches} from './stream.js?v=sewer136';
import {sewerOccluders,SEWER_HATCH_TRAVEL,SEWER_LANDING_TRAVEL} from './light.js?v=sewer136';
import {SEWER_OUTLET,sewerOutletJourney,sewerOutletTouches} from './outlet.js?v=sewer150';
import {stepSewerLurkers,lurkerBounds} from './lurkers.js?v=sewer149';
const approach=(a,b,d)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),d);
const floor=(x,y,w)=>({x,y,w});
const layout={floorY:760,entry:{x:110,y:390,w:270},solids:[{x:0,y:530,w:100,h:50},{x:380,y:380,w:240,h:50,roost:true},{x:620,y:530,w:200,h:50},{x:820,y:400,w:360,h:40},{x:1180,y:530,w:570,h:50},{x:1750,y:400,w:450,h:40},{x:2200,y:530,w:1100,h:50}],platforms:[floor(900,640,240),floor(1800,640,190)],ceilingY:580};
export const sewerLevel={name:'THE LAST LAMPLIGHTER',subtitle:'Something has learned the paths between the lamps.',mechanic:'sewer',worldWidth:3300,worldTop:300,worldBottom:1100,deathY:1180,floors:[floor(0,760,3300)],platforms:layout.platforms,ladders:[],exit:{x:3200,y:960,w:120},layout,story:['The tavern floor gives way. Below its cellars, the service lamps have gone out.','The old outlet still feeds a regulator deeper in the dark.'],hint:'Carry the inspection lamp, oil the refuge wick, fit the lens to reach across the inspection chamber. Olaf can shield the pipe spray and the dark rear approach. Erik reaches the upper valve and hatch; an exposed rope supports the outlet shutter.'};
// Environment cell13: left-facing opening center(11,26), inner y17..36.
// Register the actual mouth to the jet, not the transparent cell boundary.
export function sewerSprayMount(jet){return {x:jet.outletX-22,y:Math.round((jet.y+jet.h/2-52)/2)*2};}
const emit=(s,name,x)=>{const g=s.machine;g.events.push({name,x,id:g.eventSerial++});if(g.events.length>16)g.events.shift();};
export function setupSewer(s){s.round=10;s.campaign='cycle';s.level=sewerLevel;s.crate=false;s.turret=false;s.enemies=[];s.shots=[];s.items=[];for(const h of s.heroes)Object.assign(h,{x:155+h.id*65,y:390+h.id*12,vx:0,vy:65,ground:false,support:null,rotation:0,magnet:null,boots:false});s.machine={introTime:0,landed:false,lamp:{lit:true,focused:false,lens:false,hookId:null},hooks:[{id:'spray',x:620,y:704,face:1},{id:'inspection',x:1850,y:724,face:1}],lamps:[{id:'entry',x:260,y:700,oil:1,lit:true,fill:1},{id:'refuge',x:1530,y:700,oil:0,lit:false,fill:0},{id:'outlet-service',x:2460,y:700,oil:1,lit:true,fill:1},{id:'channel',x:2740,y:700,oil:1,lit:true,fill:1},{id:'tunnel',x:3240,y:780,oil:1,lit:true,fill:1}],oilSupply:{x:520,y:716},jet:{x:640,y:716,w:300,h:26,dir:-1,pose:1,outletX:940},valve:{x:1050,y:596,pose:0},valveOpened:false,hatch:{x:1840,y:596,open:false,pose:0},rope:{x:2130,y:650,w:10,h:94,cut:false,pose:0},gates:[{id:'outlet',x:2300,y:600,w:48,h:160,open:false,pose:0}],lurkers:[{id:0,x:2160,y:760,dir:-1,hp:3,phase:'patrol',warning:0,attack:0}],stream:{x:2700,y:680,w:600,h:160,active:true,pose:0},captured:[false,false,false],escapeTravel:[0,0,0],events:[],eventSerial:0,blocks:0};s.machine.globe=createSewerGlobe();s.itemAction=(type,h,slot)=>sewerUseItem(s,type,h,slot);}
export function sewerUseItem(s,type,h,slot){const g=s.machine;if(type==='lampOil'){const a=g.lamps.find(a=>Math.hypot(h.x-a.x,h.y-a.y)<75&&!a.oil);if(a){a.oil=1;a.fill=0;h.inventory[slot]=null;emit(s,'pour',a.x);message(s,'The wick cup fills. Touch it with the lit lamp.');return true;}if(Math.abs(h.x-520)<70){message(s,'The service can is full.');return true;}return false;}if(type==='bullseyeLens'){const owner=s.heroes.find(a=>a.inventory.includes('inspectionLamp')),point=g.lamp.hookId?g.hooks.find(a=>a.id===g.lamp.hookId):owner||s.items.find(a=>a.type==='inspectionLamp');if(!point||Math.hypot(h.x-point.x,h.y-point.y)>75)return false;g.lamp.lens=true;g.lamp.focused=true;h.inventory[slot]=null;emit(s,'click',h.x);message(s,'Bullseye lens fitted. Use the lamp to change its beam.');return true;}if(type==='inspectionLamp'){const a=g.lamps.find(a=>a.oil&&!a.lit&&Math.hypot(h.x-a.x,h.y-a.y)<80);if(a&&g.lamp.lit){a.lit=true;emit(s,'ignite',a.x);return true;}if(!g.lamp.lit){if(!g.lamps.some(a=>a.lit&&Math.hypot(h.x-a.x,h.y-a.y)<100))return false;g.lamp.lit=true;emit(s,'ignite',h.x);return true;}if(g.lamp.lens){g.lamp.focused=!g.lamp.focused;emit(s,'click',h.x);}return true;}return false;}
export function sewerObjects(s){const g=s.machine;return [{id:'valve',x:1050,y:596,radius:65,title:'PIPE VALVE',ready:true,run:()=>{g.valveOpened=true;emit(s,'valve',1050);return 'Spray valve closing.';}},{id:'hatch',x:1840,y:596,radius:65,title:'INSPECTION WINCH',ready:true,run:()=>{g.hatch.open=!g.hatch.open;emit(s,'chain',1840);return 'The inspection shutter moves.';}},...g.hooks.map(a=>({...a,radius:60,title:g.lamp.hookId===a.id?'TAKE INSPECTION LAMP':'HANG INSPECTION LAMP',ready:true,run:()=>{const h=s.heroes[s.active],slot=h.inventory.indexOf('inspectionLamp');if(g.lamp.hookId===a.id){if(giveItem(h,'inspectionLamp'))g.lamp.hookId=null;}else if(slot>=0){h.inventory[slot]=null;g.lamp.hookId=a.id;}return 'Inspection lamp repositioned.';}})),{id:'oil-supply',x:520,y:716,radius:50,title:'SERVICE OIL',ready:true,run:()=>{const h=s.heroes[s.active];if(!h.inventory.includes('lampOil'))giveItem(h,'lampOil');return 'Oil can filled.';}}];}
export const sewerSurfaces=s=>sewerOccluders(s).map(a=>floor(a.x,a.y,a.w));
// One counterweight drives the two take-up drums. Accelerate from rest
// and brake into the stop without letting the faster shutter drift.
function stepOutletHoist({rope,gates},dt){
 if(!rope.cut)return;
 const t=rope.stroke=Math.min(1,(rope.stroke??(rope.pose===1?1:0))+dt/1.6);
 rope.pose=t*t*(3-2*t);
 for(const gate of gates){gate.open=true;gate.pose=rope.pose;}
}
function mechanisms(s,dt){const g=s.machine;g.introTime+=dt;g.landed=s.heroes.every(h=>h.ground)||g.landed;g.valve.pose=approach(g.valve.pose,g.valveOpened?1:0,dt/.9);g.jet.pose=1-g.valve.pose;const nextHatch=approach(g.hatch.pose,g.hatch.open?1:0,dt/1.2),edge=760-SEWER_HATCH_TRAVEL*nextHatch;g.hatch.blocked=!g.hatch.open&&[...s.heroes.filter(h=>!g.captured[h.id]).map(h=>({x:h.x-18,y:h.y-28,w:36,h:72})),...g.lurkers.filter(e=>e.hp).map(lurkerBounds)].some(a=>a.x+a.w>2020&&a.x<2060&&a.y<edge&&a.y+a.h>edge-160);if(!g.hatch.blocked)g.hatch.pose=nextHatch;stepOutletHoist(g,dt);for(const a of g.lamps)a.fill=approach(a.fill,a.oil,dt/.8);g.stream.pose=(g.stream.pose+dt)%10;}
function spray(s,dt){const g=s.machine,o=s.heroes[2],jet=sewerSprayGeometry(s);o.sprayBlock=jet.blocker===o.id;if(!jet.incoming.length)return;if(o.sprayBlock)g.blocks+=dt;for(const item of s.items)if(item.type==='inspectionLamp'&&sewerSprayTouches(jet,{x:item.x-12,y:item.y+18,w:24,h:26}))g.lamp.lit=false;for(const h of s.heroes){if(h===o&&o.sprayBlock)continue;if(!sewerSprayTouches(jet,{x:h.x-16,y:h.y-28,w:32,h:72}))continue;h.x-=95*g.jet.pose*dt;if(h.inventory.includes('inspectionLamp')&&g.lamp.lit){g.lamp.lit=false;emit(s,'steam',h.x);}if(!s.noHazards)damage(s,h,1);}}
function hitLurker(s,e){if(e.hp<=0)return;e.hp--;emit(s,'impact',e.x);if(!e.hp){e.deadAt=s.time;e.deathVX=Math.sin(e.rotation||0)*65;e.crawl=null;e.falling=false;e.vy=0;e.phase='dead';e.warning=0;e.attack=0;e.recoil=0;}}
function arrows(s,dt){const g=s.machine;for(const p of s.shots){const px=p.prevX,py=p.prevY;const solid=sewerOccluders(s).map(a=>segmentHit(px,py,p.x,p.y,a)).filter(Boolean).sort((a,b)=>a.t-b.t)[0];const rope=!g.rope.cut&&segmentHit(px,py,p.x,p.y,g.rope);if(rope&&(!solid||rope.t<solid.t)){g.rope.cut=true;g.rope.cutY=rope.y;emit(s,'chain',2130);p.dead=true;}else if(solid)p.dead=true;for(const e of g.lurkers)if(e.hp&&!p.dead&&segmentHit(px,py,p.x,p.y,lurkerBounds(e))){hitLurker(s,e);p.dead=true;}}s.shots=s.shots.filter(p=>!p.dead&&p.life>0);}
function escape(s,dt){
 const g=s.machine;
 for(const h of s.heroes){
  if(!g.captured[h.id]&&sewerOutletTouches(h)){g.captured[h.id]=true;h.escapeOrigin={x:h.x,y:h.y};h.vx=0;h.vy=0;emit(s,'splash',h.x);}
  if(!g.captured[h.id]||h.sweptAway)continue;
  const oldX=h.x,oldY=h.y,p=sewerOutletJourney(h.escapeOrigin,g.escapeTravel[h.id]+SEWER_OUTLET.speed*dt);
  g.escapeTravel[h.id]=p.travel;h.escapePose=p;h.x=p.sole.x;h.y=p.sole.y-44;h.vx=(h.x-oldX)/dt;h.vy=(h.y-oldY)/dt;h.ground=false;h.climbing=false;h.face=1;
  if(p.done){h.sweptAway=true;h.vx=0;h.vy=0;}
 }
 s.won=!s.failed&&g.captured.every(Boolean)&&s.heroes.every(h=>h.sweptAway);
}
export function sewerStep(s,input,dt){const g=s.machine,h=s.heroes[s.active];s.time+=dt;const strike=prepareCrew(s,g.captured[h.id]?null:input,dt);if(input.item&&!g.captured[h.id])useItem(s);if(input.interact&&!g.captured[h.id]&&!pickupItem(s)){const obj=sewerObjects(s).filter(a=>Math.abs(h.x-a.x)<a.radius&&Math.abs(h.y-a.y)<64).sort((a,b)=>Math.hypot(h.x-a.x,h.y-a.y)-Math.hypot(h.x-b.x,h.y-b.y))[0];if(obj)message(s,obj.run());}if(strike){for(const e of g.lurkers)if(e.hp&&(e.x-h.x)*h.face>0&&Math.abs(e.x-h.x)<85&&Math.abs(e.y-h.y-44)<40)hitLurker(s,e);}
 const oldLanding=760-SEWER_LANDING_TRAVEL*g.rope.pose;mechanisms(s,dt);stepSewerGlobe(s,dt);const landingDelta=760-SEWER_LANDING_TRAVEL*g.rope.pose-oldLanding;
 for(const a of s.heroes)if(a.ground&&Math.abs(a.y+44-oldLanding)<.1&&a.x+15>2160&&a.x-15<2320){a.y+=landingDelta;a.prevY+=landingDelta;}
 const saved=s.heroes.filter(a=>g.captured[a.id]).map(a=>({a,x:a.x,y:a.y}));const solids=sewerOccluders(s),walls=solids.map(a=>({x:a.x,w:a.w,on:true,top:a.y,bottom:a.y+a.h+28}));for(const {a}of saved){a.y=716;a.vy=0;a.moveX=0;}integrateMotion(s,sewerSurfaces(s),walls,dt);for(const {a,x,y}of saved){a.x=x;a.y=y;}
 // Head contacts use the actual72-world-unit body, not only the foot-reference.
 // Top landings and lateral faces come from these same light-blocking volumes.
 for(const a of s.heroes)if(!g.captured[a.id]&&a.vy<0)for(const solid of solids){const bottom=solid.y+solid.h;if(a.x+16>solid.x&&a.x-16<solid.x+solid.w&&a.prevY-28>=bottom-.01&&a.y-28<bottom){a.y=bottom+28;a.vy=0;a.jumpBuffer=0;}}
 spray(s,dt);stepSewerLurkers(s,dt,emit,oldLanding);arrows(s,dt);escape(s,dt);s.power=g.rope.cut;
}
