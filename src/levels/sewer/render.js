import {drawWorldSprite} from '../../render/sprite-light.js';
import {drawHeat} from '../../render/heat.js';
import {loadImage} from '../../render/image-loader.js';
import {drawSewerSpray} from './stream-render.js?v=sewer136';
import {drawSewerGlobe,sewerGlobeArtState} from './globe-art.js?v=pub139';
import {lurkerDeathPose,drawLurkerWalk} from './lurker-art.js?v=sewer149';
import {drawSewerFog} from './fog.js?v=sewer130';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {sewerLights,sewerLightCone,sewerOccluders,sewerLightAt,sewerFaceLight,SEWER_HATCH_TRAVEL,SEWER_LANDING_TRAVEL} from './light.js?v=sewer136';
import {visibilityPolygon} from './optics.js?v=sewer132';
import {orbitRaster} from '../orbit/raster.js';
import {drawSewerWheel} from './wheel.js?v=sewer141';
import {sewerSprayMount} from './campaign.js?v=sewer150';
import {SEWER_OUTLET} from './outlet.js?v=sewer150';
import {drawSewerOutlet} from './outlet-render.js?v=sewer150';
const load=name=>loadImage('assets/sewer125/'+name+'-native.png?v=sewer125');
const environment=load('environment'),props=load('props'),items=load('items'),grounded=load('grounded'),ready=i=>i.complete&&i.naturalWidth>0;
function crop(c,image,sx,sy,w,h,x,y){if(ready(image))drawWorldSprite(c,image,sx,sy,w,h,q(x),q(y),w*2,h*2);}
function cell(c,image,n,x,y,flip=false){if(!ready(image))return;c.save();c.translate(q(x),q(y));if(flip){c.translate(128,0);c.scale(-1,1);}drawWorldSprite(c,image,n%4*64,Math.floor(n/4)*64,64,64,0,0,128,128);c.restore();}
import {worldVisibility} from '../../render/world-visibility.js';
function wall(c,x,y,w,h,variant=0){const visible=worldVisibility(c);if(w<=0||h<=0||!visible(x,y,w,h))return;c.save();c.beginPath();c.rect(q(x),q(y),q(w),q(h));c.clip();for(let yy=y;yy<y+h;yy+=96)for(let xx=x;xx<x+w;xx+=96)if(visible(xx,yy,96,96))crop(c,environment,variant?68:4,8,48,48,xx,yy);c.restore();}
function floor(c,x,y,w,h=64){const visible=worldVisibility(c);if(!visible(x,y,w,h))return;c.save();c.beginPath();c.rect(q(x),q(y),q(w),q(h));c.clip();for(let xx=x;xx<x+w;xx+=120){if(!visible(xx,y,120,h))continue;crop(c,environment,130,16,60,10,xx,y);for(let yy=y+20;yy<y+h;yy+=76)crop(c,environment,130,26,60,38,xx,yy);}c.restore();}
function pipe(c,x,top,bottom){if(!worldVisibility(c)(x-26,top,52,bottom-top))return;c.save();c.beginPath();c.rect(x-24,top,48,bottom-top);c.clip();for(let y=top;y<bottom;y+=112)crop(c,environment,148,67,26,56,x-26,y);c.restore();}
function cable(c,points){c.save();c.strokeStyle='#161b1d';c.lineWidth=8;c.beginPath();points.forEach(([x,y],n)=>n?c.lineTo(q(x),q(y)):c.moveTo(q(x),q(y)));c.stroke();c.strokeStyle='#7f6c4a';c.lineWidth=4;c.stroke();for(let n=1;n<points.length;n++){const a=points[n-1],b=points[n],length=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<length;t+=10){const k=t/length;c.fillStyle='#c6a567';c.fillRect(q(a[0]+(b[0]-a[0])*k)-2,q(a[1]+(b[1]-a[1])*k),4,2);}}c.restore();}
function item(c,n,x,y){if(ready(items))crop(c,items,n*32,0,32,32,x-32,y-56);}
function flame(c,x,y,time,lit=true){if(!lit)return;const f=Math.floor(time*10),h=6+(f%3)*2;c.fillStyle='#a65222';c.fillRect(q(x)-4,q(y)-h,8,h+2);c.fillStyle='#efaf50';c.fillRect(q(x)-2,q(y)-h+2,4,h);c.fillStyle='#fff0b7';c.fillRect(q(x),q(y)-4,2,4);drawHeat(c,time,x,y,14,32);}
// The outlet uses the same registered leaf and deck for the scene and its
// lamp pass. Tile only the interior, keeping the lip and end fittings intact.
function outletLeaf(c,y){
 y=q(y);
 c.save();c.beginPath();c.rect(2300,580,48,180);c.clip();
 crop(c,props,20,135,24,29,2300,y);
 crop(c,props,20,140,24,23,2300,y+58);
 crop(c,props,20,164,24,28,2300,y+104);
 c.restore();
}
function liftDeck(c,y){
 y=q(y);
 crop(c,environment,130,16,60,10,2180,y);
 crop(c,props,134,117,10,10,2160,y);
 crop(c,props,175,117,10,10,2300,y);
}
function hoistLine(c,x,top,bottom){
 // Keep the braid registered to the traveller as it enters the overhead guide.
 for(let y=bottom;y>top;y-=80){
  const h=Math.min(80,y-top);
  crop(c,props,155,180-h/2,9,h/2,x-10,y-h);
 }
}
function drawLiftRod(c,x,bottom){
 for(let y=bottom;y>572;y-=90){
  const h=Math.min(90,y-572);
  crop(c,props,11,186-h/2,5,h/2,x-6,y-h);
 }
}
function outletHoist(c,g,contacts){
 const {rope}=g,gate=g.gates[0],rise=q(SEWER_LANDING_TRAVEL*rope.pose);
 const deck=q(760-SEWER_LANDING_TRAVEL*rope.pose),weight=472+rise,leaf=q(gate.y-gate.h*gate.pose);
 // The travelling rods slide into a common enclosed header above the passage.
 for(const x of [2170,2308])drawLiftRod(c,x,deck+6);

 // The weight moves in a recessed chase. Even at its low stop a full
 // standing body clears it. Keep the ceiling face in front of the return.
 c.save();c.beginPath();c.rect(2350,580,102,100);c.clip();
 c.filter='brightness(.72)';
 crop(c,props,134,73,51,54,2350,weight);
 c.restore();
 contacts.push({kind:'counterweight',x:2400,top:weight,bottom:weight+108,pose:rope.pose});
 contacts.push({kind:'lift-deck',x:2160,y:deck,w:160,h:20});
 // A floor-tied brake line feeds into the same housing. After the hit its
 // long end winds in as the load descends. The stub stays on the floor bolt.
 const x=rope.x+rope.w/2,hit=q(rope.cutY??736);
 crop(c,environment,154,76,12,35,x-12,580);
 crop(c,props,149,130,21,9,x-22,632);
 hoistLine(c,x,650,(rope.cut?hit:744)-rise);
 if(rope.cut)hoistLine(c,x,Math.min(744,hit+q(700*(rope.stroke??1)**2)),744);
 crop(c,props,149,181,21,10,x-22,740);
 contacts.push({kind:'exposed-rope',x:rope.x,top:rope.y,bottom:744,cut:rope.cut,pose:rope.pose});
 for(const side of [2290,2348]){
  for(let y=580;y<760;y+=90)crop(c,props,11,141,5,45,side,y);
  crop(c,props,8,187,9,5,side-4,750);
 }
 liftDeck(c,deck);
 outletLeaf(c,leaf);
 contacts.push({kind:'shutter',x:gate.x,top:gate.y,w:gate.w,height:gate.h,leafBottom:leaf+gate.h,pose:gate.pose});
 for(let u=2108;u<2450;u+=48)crop(c,props,137,78,24,10,u,560);
 for(const u of [x,2170,2324,2368,2432])crop(c,props,149,130,21,9,u-22,566);
}
function shutter(c,x,top,w,height,pose,travel){
 // Native narrow iron strips assemble the actual collision width; no stretched pixels.
 const bottom=top+height,leafY=top-travel*pose;c.save();c.beginPath();c.rect(x,top-200,w,height+200);c.clip();
 for(let yy=leafY;yy<leafY+height;yy+=48){const h=Math.min(48,leafY+height-yy);for(let xx=x;xx<x+w;xx+=24){const width=Math.min(24,x+w-xx);crop(c,props,16,144,width/2,h/2,xx,yy);}}
 c.restore();for(const xx of [x-8,x+w])for(let yy=top-160;yy<bottom;yy+=64)crop(c,props,8,135,4,32,xx,yy);
 return{kind:'shutter',x,top,w,height,leafBottom:bottom-travel*pose,pose};
}
function flow(c,s){drawSewerSpray(c,s);return drawSewerOutlet(c,s);}
function deadLurker(c,e,time){
 const pose=lurkerDeathPose(e,time),image=orbitRaster(props,pose.angle,{size:96,pivotX:32,pivotY:45,crop:[192,192,64,64]});
 if(image){c.save();c.beginPath();c.rect(pose.x-110,pose.floor-240,220,240);c.clip();c.translate(pose.x,pose.y);if(e.dir>0)c.scale(-1,1);drawWorldSprite(c,image,-96,0,192,192);c.restore();}
 return {kind:'lurker',id:e.id,x:e.x,sole:e.y,phase:'dead',dead:true,...pose};
}
export function drawSewerWorld(c,s,camera,view){const g=s.machine,contacts=[],lights=sewerLights(s);c.imageSmoothingEnabled=false;c.fillStyle='#060707';c.fillRect(camera.x,camera.y,view.width,view.height);
 // Enclosed rear masonry, with quieter recessed service bays behind grilles.
 wall(c,0,300,3300,460);wall(c,2860,760,440,340);for(const x of [700,1320,1660,2470]){c.save();c.filter='brightness(.48)';cell(c,environment,15,x,632);c.restore();}
 // Pipes and sealed rear grilles are mounted on this masonry, in world space.
 for(let x=80;x<3300;x+=620){pipe(c,x,440,760);c.save();c.filter='brightness(.6)';cell(c,environment,10,x+80,640);c.restore();contacts.push({kind:'rear-fixture',pipeX:x,top:440,base:760,grilleX:x+80,grilleY:640,attachment:'rear-masonry',collision:false});}
 for(const roof of s.level.layout.solids){wall(c,roof.x,300,roof.w,roof.y+roof.h-300);c.save();c.beginPath();c.rect(roof.x,roof.y+roof.h-30,roof.w,30);c.clip();for(let xx=roof.x;xx<roof.x+roof.w;xx+=120)crop(c,environment,194,2,60,15,xx,roof.y+roof.h-30);c.restore();contacts.push({kind:'ceiling',...roof,bottom:roof.y+roof.h});}
 // Broken tavern edges retain the actual opening100..380; warm source above.
 cell(c,environment,8,-28,438);cell(c,environment,9,380,322);item(c,0,230,390);const openingLight=lights.find(l=>l.tavern);if(openingLight)flame(c,openingLight.x,openingLight.y-12,s.time);contacts.push({kind:'entry',opening:[100,380],top:390,land:760,fall:s.heroes.map(h=>({id:h.id,y:h.y,ground:h.ground}))});
 floor(c,0,760,2700,120);floor(c,2700,800,160,80);
 for(const p of s.level.platforms){floor(c,p.x,p.y,p.w,24);for(const x of [p.x+20,p.x+p.w-20])pipe(c,x,p.y+24,760);contacts.push({kind:'service-platform',...p,base:760});}
 cable(c,[[1050,630],[1050,526],[1196,526],[1196,560-190*g.valve.pose]]);pipe(c,1080,460,640);contacts.push(drawSewerWheel(c,'valve',g.valve.pose));
 const mouth=sewerSprayMount(g.jet);cell(c,environment,13,mouth.x,mouth.y);contacts.push({kind:'spray-mouth',x:g.jet.outletX,y:mouth.y+52,sprite:mouth,jet:{y:g.jet.y,h:g.jet.h},shielded:!!s.heroes[2].sprayBlock,pose:g.jet.pose});
 contacts.push(shutter(c,1180,580,32,180,g.valve.pose,190));
 // Upper winch drives an actual inspection leaf, exposing the physical rope.
 contacts.push(drawSewerWheel(c,'winch',g.hatch.pose));cable(c,[[1840,542],[1840,480],[2040,480],[2040,590-SEWER_HATCH_TRAVEL*g.hatch.pose]]);contacts.push(shutter(c,2020,600,40,160,g.hatch.pose,SEWER_HATCH_TRAVEL));
 outletHoist(c,g,contacts);
 // Oil barrel has a grounded native foot; wick refuges have connected reservoirs.
 crop(c,grounded,96,0,96,72,424,628);contacts.push({kind:'oil-supply',x:520,sole:760,sourceSole:66});
 for(const a of g.lamps){crop(c,props,148,129,22,8,a.x-22,a.y+42);item(c,0,a.x,a.y+12);item(c,1,a.x,a.y+60);pipe(c,a.x,a.y+12,a.y+30);const light=lights.find(l=>l.id===a.id);flame(c,light?.x??a.x,light?.y??a.y,s.time,a.lit);if(a.oil&&a.fill<1)for(let n=0;n<4;n++){c.fillStyle='#d5ab64';c.fillRect(q(a.x+14),q(a.y+24+(s.time*40+n*5)%28),2,4);}contacts.push({kind:'wick',...a,reservoirBottom:a.y+60,mount:'rear-masonry-bracket'});}
 for(const h of g.hooks){crop(c,environment,146,68,12,8,h.x-12,h.y-44);c.fillStyle='#8b7960';c.fillRect(q(h.x)-2,q(h.y-30),4,22);contacts.push({kind:'lamp-hook',...h,occupied:g.lamp.hookId===h.id});}
 for(const a of s.items){
  const n={inspectionLamp:0,lampOil:1,bullseyeLens:2}[a.type];
  if(n!==undefined&&(n!==0||!g.lamp.lit))item(c,n,a.x,a.y+44);
  if(n===2&&a.id==='sewer-lens'){
   const pulse=(s.time-g.globe.lensAt)%2.6;
   if(pulse<.42){
    const x=q(a.x-6+pulse*24),y=q(a.y+28-pulse*10);
    const r=q(Math.sin(pulse*Math.PI/.42)*5);
    c.fillStyle='#dcfffb';c.fillRect(x-r,y,2*r+2,2);c.fillRect(x,y-r,2,2*r+2);
   }
  }
 }
 for(const l of lights.filter(a=>a.portable&&!a.spill)){item(c,0,l.housingX,l.housingY+12);flame(c,l.x,l.y,s.time);if(g.lamp.lens){c.fillStyle='#a4c9cd';c.fillRect(q(l.housingX+l.face*10),q(l.housingY-6),4,6);}}
 for(const e of g.lurkers){if(!e.hp){contacts.push(deadLurker(c,e,s.time));continue;}const gait=drawLurkerWalk(c,props,e);contacts.push({kind:'lurker',id:e.id,x:e.x,sole:e.y,phase:e.phase,warning:e.warning,gait});}
 // Moisture has no self-light: it only becomes visible inside real lamp pools.
 for(let n=0;n<28;n++){const x=430+n*91,y=584+(s.time*50+n*29)%176;c.fillStyle='#728b83';c.fillRect(q(x),q(y),2,4);}for(let x=0;x<2700;x+=86){c.fillStyle='#526766';c.fillRect(x,758,18,2);}
 // The retained pipe mouth belongs behind the entering current and actors.
 // No foreground masonry curtain hides their actual route into its aperture.
 cell(c,environment,12,SEWER_OUTLET.sprite.x,SEWER_OUTLET.sprite.y);
 const outlet=flow(c,s);const globeArt=sewerGlobeArtState(s);contacts.push({kind:'creation-globe',...globeArt});contacts.push({kind:'water-outlet',...outlet,captureX:SEWER_OUTLET.captureX,stream:g.stream,captured:[...g.captured],travel:[...g.escapeTravel],actors:s.heroes.map(h=>({id:h.id,pose:h.escapePose||null,hidden:!!h.sweptAway}))});
 return{ready:[environment,props,items,grounded].every(ready)&&contacts.filter(a=>a.kind==='valve'||a.kind==='inspection-winch').every(a=>a.ready)&&(!globeArt||globeArt.ready),mechanic:'sewer',release:'sewer141',contacts,lamps:sewerLights(s),blackAmbient:false,occludedAmbient:true};
}
let mask;
export function drawSewerDarkness(c,s,camera,view){if(s.level.mechanic!=='sewer')return null;
 const globeArt=drawSewerGlobe(c,s,(ctx,n,x,bottom)=>{
  item(ctx,n,x,bottom);
  // Same wick and foot offset as the landed lamp. The outlet clip hides
  // it until the glass clears the sphere.
  if(n===0)flame(ctx,x,bottom-12,s.time,s.machine.lamp.lit);
 });
 // Small wakes travel with the submerged actor. They never act as an opaque
 // cover: position, rotation and recession carry the Viking into the throat.
 for(const h of s.heroes)if(s.machine.captured[h.id]&&!h.sweptAway){
  const p=h.escapePose;if(!p)continue;
  for(let n=0;n<6;n++){const a=s.time*8+n*2,scale=p.scale,x=p.center.x-20*scale+n*6*scale,y=p.center.y+Math.sin(a)*12*scale;c.fillStyle=n%3?'#5d9295':'#b1cec0';c.fillRect(q(x),q(y),Math.max(2,q(6*scale)),2);}
 }
 const width=Math.ceil(view.width/2),height=Math.ceil(view.height/2);if(!mask)mask=document.createElement('canvas');if(mask.width!==width||mask.height!==height){mask.width=width;mask.height=height;}const g=mask.getContext('2d');g.setTransform(.5,0,0,.5,-camera.x/2,-camera.y/2);g.globalCompositeOperation='source-over';const fog=drawSewerFog(g,camera,width*2,height*2,s.time);g.globalCompositeOperation='destination-out';
 const lights=sewerLights(s),walls=sewerOccluders(s);let visible=0;
 for(const l of lights){if(l.x+l.radius<camera.x||l.x-l.radius>camera.x+view.width||l.y+l.radius<camera.y||l.y-l.radius>camera.y+view.height)continue;visible++;const points=visibilityPolygon(l,walls);g.save();g.beginPath();points.forEach((p,n)=>n?g.lineTo(q(p.x),q(p.y)):g.moveTo(q(p.x),q(p.y)));g.closePath();g.clip();if(l.focused){g.beginPath();sewerLightCone(l).forEach((p,n)=>n?g.lineTo(q(p.x),q(p.y)):g.moveTo(q(p.x),q(p.y)));g.closePath();g.clip();}const gradient=g.createRadialGradient(l.x,l.y,0,l.x,l.y,l.radius);gradient.addColorStop(0,'rgba(0,0,0,'+(l.intensity??1)+')');gradient.addColorStop(.44,'rgba(0,0,0,'+(l.intensity??1)+')');gradient.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gradient;g.fillRect(l.x-l.radius,l.y-l.radius,l.radius*2,l.radius*2);g.restore();}
 g.globalCompositeOperation='source-over';c.imageSmoothingEnabled=false;c.drawImage(mask,q(camera.x),q(camera.y),width*2,height*2);
 // Catch the Orb's light on the underside without bleeding into the roof.
 const source=lights.find(l=>l.id==='creation');
 if(source){
  const roof=s.level.layout.solids.find(a=>a.roost),bottom=roof.y+roof.h;
  if(source.y-bottom<source.radius){
   c.save();
   for(let dx=0;dx<roof.w;dx+=8){
    const d=Math.hypot(roof.x+dx+4-source.x,bottom-source.y);
    if(d>=source.radius)continue;
    c.globalAlpha=Math.min(.94,1.7*(1-d/source.radius))*source.intensity;
    crop(c,environment,194+dx%120/2,2,4,15,roof.x+dx,bottom-30);
   }
   c.restore();
  }
 }
 // Front surfaces receive lamp light while their physical volumes still cast shadows.
 // Redraw the retained native iron art, bounded to the actual moving leaf.
 for(const leaf of sewerOccluders(s).filter(a=>a.kind==='shutter')){
  if(leaf.x+leaf.w<camera.x||leaf.x>camera.x+view.width)continue;
  const top=q(leaf.y);for(let yy=top;yy<top+leaf.h;yy+=16){
   if(yy+16<camera.y||yy>camera.y+view.height)continue;
   const strength=sewerFaceLight(s,leaf,yy+8);if(strength<.02)continue;
   c.save();c.globalAlpha=strength*.82;
   if(leaf.x===2300){c.beginPath();c.rect(leaf.x,yy,leaf.w,16);c.clip();outletLeaf(c,top);}
   else for(let dx=0;dx<leaf.w;dx+=24)crop(c,props,16,144+(yy-top)%48/2,Math.min(24,leaf.w-dx)/2,Math.min(16,top+leaf.h-yy)/2,leaf.x+dx,yy);
   c.restore();
  }
 }
 // The front-facing cap receives the light at its upper edge; the solid slab
 // still occludes everything behind/below it. This is surface lighting, not fill.
 for(const f of sewerOccluders(s).filter(a=>['floor','platform','landing'].includes(a.kind)))for(let x=Math.max(f.x,Math.floor(camera.x/16)*16);x<Math.min(f.x+f.w,camera.x+view.width);x+=16){const strength=Math.max(sewerLightAt(s,x+8,f.y-2),f.kind==='landing'?sewerFaceLight(s,f,f.y+10)*.75:0);if(strength<.02)continue;c.save();c.globalAlpha=strength*.86;c.beginPath();c.rect(x,f.y,Math.min(16,f.x+f.w-x),20);c.clip();if(f.kind==='landing')liftDeck(c,f.y);else floor(c,Math.floor(x/120)*120,f.y,Math.floor(x/120)===Math.floor((x+15)/120)?120:240,20);c.restore();}
 return{globe:globeArt,globePass:'foreground',ambient:0,lights:visible,occluders:walls.length,native:[width,height],readbacks:0,fog};
}
