import {presenter} from '../render/presenter.js';
import {frameBudget} from '../render/frame-budget.js';
import {installLighting} from '../levels/nightshift/light-controls.js';
import {trial,trialRoom,lightRooms,withLights,lightingEnabled,lightingActive} from '../render/sprite-light.js';
import {roomLights} from '../render/room-lights.js';
let lights;
import {createDetails} from '../audio/details.js';
import {footMaterial,beginPrintFrame,printMix} from '../audio/materials.js';
import {drawKnutDetail} from '../levels/chair/render.js';
import {homeFocus} from '../levels/chair/home.js';
import {dawnView} from '../levels/chair/dawn.js';
import {nightHero,sparkPortrait} from '../levels/nightshift/render.js';
import {forms as nightForms} from '../levels/nightshift/campaign.js';
import {vectorHero,vectorPortrait} from '../levels/observatory/render.js';
import {forms as starForms,names as starNames,focusShot} from '../levels/observatory/campaign.js';
import {echoHero,echoPortrait} from '../levels/echo/render.js';
import {echoNames,echoForms} from '../levels/echo/campaign.js';
import {orchardHero,orchardPortrait} from '../levels/orchard/render.js';
import {orchardForms} from '../levels/orchard/campaign.js';
import {tieX,treadX} from '../levels/overload/foundry.js';
import {trial as overloadTrial,actions as overloadActions,guestNames,retryFoundry} from '../levels/overload/campaign.js';
import {overloadActor} from '../levels/overload/render.js';
import {nurseryHero} from '../levels/nursery/render.js';
import {forms} from '../levels/nursery/campaign.js';
import {campaignFamily,campaignRoundKey,resumeRound} from './campaign-progress.js?v=campaign137';
import {hudAreas,createHudClearance} from './hud-clearance.js';
import {cinematicHudHidden,syncCinematicHud} from './cinematic-hud.js?v=hud155';
import {sewerGlobeCamera,sewerGlobeViewport,sewerGlobeIntro} from '../levels/sewer/globe.js?v=sewer136';
import {alehallCamera,alehallViewport,alehallStep} from '../levels/pub/campaign.js?v=pub154';
import {drawAlehallOverlay} from '../levels/pub/render.js?v=pub154';
import {createAlehallSounds} from '../levels/pub/audio.js?v=pub151';
import {fullscreenMode,toggleGameFullscreen} from './fullscreen.js?v=ios131';
import {departureMethod,departureAnchor,arrivalMethod,ENTRY_DURATION,arrivalSpawns,canAdvance,createTravelKeys} from '../render/level-transition.js?v=alehall135';
import {passageDeck} from '../render/headland.js';
import {drawTransitionWarp,drawLevelTransition} from '../render/transition-render.js?v=sewer150';
import {worldSoundOptions} from '../audio/event-options.js?v=sewer125';
import {campaignOrder,campaignPosition,campaignNext,campaignPrevious} from '../campaigns/machines/cycle-order.js?v=campaign137';
import {drawSewerDarkness} from '../levels/sewer/render.js?v=sewer150';
import {createSewerSounds} from '../levels/sewer/audio.js?v=sewer136';
import {sweptHeroPose} from '../levels/sewer/water-transit.js?v=sewer150';
import {createLodeSounds} from '../levels/lode/audio.js?v=lode123';
import {drawMagneticAttraction} from '../levels/orbit/field-optics.js?v=lode123';
import {drawWorldResources} from "./world-resources.js?v=orbit116";
import {drawHeroFeedback,renderedHero} from "./hero-feedback.js?v=sewer150";
import {createOrbitSounds} from "../levels/orbit/audio.js?v=orbit120";
import {orbitCameraFocus,orbitViewport} from "../levels/orbit/view.js?v=alehall135";
import {drawMagneticHero} from "../heroes/magnetic-render.js?v=sewer150";
import {mountHeroResource,updateHeroResource} from './hero-resources.js?v=orbit116';
import {campaignMenu} from './campaign-menu.js?v=pub154';
import {drawScene} from '../render/scene-render95.js?v=pub154';
import {syncShieldArtPose} from '../heroes/hero-shield-registration.js?v=orbit121';
import {drawWardenOverlay} from '../levels/warden/render.js?v=depth146';
import {drawWaterOverlay} from '../levels/water/render.js?v=depth146';
import {readSkin,saveSkin,skinOptions} from '../heroes/hero-skins.js?v=orbit121';
import {setHeroSkin} from '../heroes/hero-art.js?v=orbit121';
import {clockworkView} from '../levels/clockwork/view.js?v=momentum72';
import {drawClockworkInset} from '../levels/clockwork/render.js?v=depth146';
import {cycleLevels} from '../campaigns/machines/cycle-campaign.js?v=pub154';
const campaignLevels=c=>campaignFamily(c)==='cycle'?cycleLevels:c==='story'?storyLevels:arcadeLevels;
const roundPosition=()=>campaignPosition(campaign,round,levels.length);
const lastRound=()=>roundPosition()===campaignOrder(campaign,levels.length).length-1;
const nextLevel=()=>levels[campaignNext(campaign,round,levels.length)];
const roundKey=campaignRoundKey;
import {archiveCheckpoint,applyArchiveCheckpoint} from '../campaigns/story/story-custody.js?v=arc46';
import {storyLevels} from '../campaigns/story/story-campaign.js?v=alehall135';
import {drawStoryItem} from '../campaigns/story/story-render.js?v=depth146';
import {createSoundEvents} from '../audio/audio-events.js?v=alehall135';
import {createWardenSounds} from '../levels/warden/audio.js?v=warden102';
import {createDialogueRoll} from '../audio/dialogue.js';
import {createFallMusic,themeNames} from '../audio/fall-music.js';
import {createSoundLayer} from '../audio/sound-effects.js?v=alehall135';
import {hintPreference,worldLabels,itemDescription} from './hint-visibility.js?v=alehall135';
import {plungerPose} from '../core/plunger.js?v=arc46';
import {forgeMaterialPose} from '../core/forge-material.js?v=arc46';
import {itemTypes,useItem,transferItem,dropItem} from '../core/inventory.js?v=alehall135';
import {drawItemSprite} from '../render/inventory-render.js?v=alehall135';
import {drawBashEffects} from '../core/bash.js?v=arc46';
import {drawMechanismInset} from '../render/mechanism-inset.js';
import {followMechanism} from '../campaigns/machines/cycle-reveals.js';
function drawRemoteRoom(c,state,focus,view){
 const scene=withLights(c,state.level.mechanic,()=>drawScene(c,state,focus,view),trial&&lightingActive()?roomLights(state,renderAlpha):null);
 if(['nightshift','chair','overload'].includes(state.level.mechanic)){
  for(const h of heroDrawOrder(state.heroes)){
   if(h.x<focus.x-60||h.x>focus.x+view.width+60||h.y<focus.y-60||h.y>focus.y+view.height+60)continue;
   c.save();hero(c,h,h.x,h.y);c.restore();
  }
 }
 if(state.level.mechanic==='chair')for(const p of state.shots)drawProjectile(c,p,renderAlpha,state.time);
 if(state.level.basin)drawWaterOverlay(c,state);
 return scene;
}
import {cameraTarget,cameraLookDirection,cameraAxis,trackedActor} from '../render/view-camera.js?v=look58';
import {drawLabels} from '../render/text-render.js?v=pub151';
import {WORLD_PIXEL,rasterSize,snapPixel} from '../render/pixel-grid.js?v=arc46';
import {drawProjectile,projectilePose,environmentPose} from '../render/environment-animation.js?v=arc46';
import {viewportSize,storedZoom,nextZoom} from '../render/background-render.js?v=zoom127';
import {createControls,keyAction,cycleItem,selectHudHero,bindControlSelectionGuards} from './controls.js?v=hero140';
import {SHIELD} from '../heroes/hero-geometry.js?v=vikings70';
import {climbKey} from '../heroes/ladder-contacts.js';
import {registerGuestClimb} from '../levels/echo/poses.js';
import {groundShadow} from '../render/ground-shadow.js?v=pub154';
import {drawContactShadow} from '../render/palette-light.js';
import {drawSprite,animationFor,heroesReady,whenHeroesReady} from '../heroes/sprite-render.js?v=orbit121';
import {heroDrawOrder} from '../heroes/hero-render-order.js?v=platform56r3';
import {levels as arcadeLevels} from '../campaigns/arcade/levels.js?v=arc46';
import {objective,nearbyInteraction,debugState} from '../core/interactions.js?v=pub154';
import {createState,step,platforms,W,H} from '../core/engine.js?v=pub154';
bindControlSelectionGuards(document);
const mobileControlsMedia=window.matchMedia('(max-width:960px), (pointer:coarse)');
const canvas=document.querySelector('#game'),screen=canvas.getContext('2d'),surface=document.createElement('canvas'),ctx=surface.getContext('2d',{willReadFrequently:false});ctx.imageSmoothingEnabled=false;screen.imageSmoothingEnabled=false;
const present=presenter(canvas,screen),sampleFrame=frameBudget();
import {campaignChoices} from './campaign-picker.js?v=pub154';
const requestedCampaign=new URLSearchParams(location.search).get('campaign');
let campaign=campaignChoices.find(c=>c.id===requestedCampaign)?.id??'fall',levels=campaignLevels(campaign);let round=resumeRound(localStorage,campaign,levels.length);let s=createState(round,campaignFamily(campaign)),started=false,paused=false,sound=true,elapsed=0,last=0,toastUntil=0;let carry=null;try{carry=JSON.parse(localStorage.getItem('last-call-story46-custody'));}catch{}const controls=createControls(),travelKeys=createTravelKeys(),continueKeys=travelKeys.blocked;
let zoom=storedZoom(null);try{zoom=storedZoom(localStorage.getItem('last-call-zoom'));}catch{}let accumulator=0,renderAlpha=1,cameraX=0,cameraY=0,cameraTime=0;const SIM_STEP=1/120;
const transit=document.createElement('canvas');transit.id='portal-transit';transit.setAttribute('aria-hidden','true');transit.hidden=true;document.querySelector('.viewport').append(transit);let completion=null,arrival=null;document.addEventListener('close',()=>{if(arrival)travelKeys.beginEntry();},true);
const colors=['#db6b3d','#69b5b2','#dfb952'];const labels=document.createElement('canvas');labels.id='game-labels';labels.setAttribute('aria-hidden','true');canvas.after(labels);let labelQueue=[];
function box(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(snapPixel(x),snapPixel(y),snapPixel(w),snapPixel(h));}
function text(t,x,y,c='#eee2b8',size=12,angle=0,priority=0,presentation={}){labelQueue.push({t,x,y,c,size,angle,priority,...presentation});}
let hintsVisible=false;try{hintsVisible=hintPreference(localStorage.getItem('last-call-hints'));}catch{}
const worldText=worldLabels(text,()=>hintsVisible);
let selectedSkin=readSkin(localStorage);
const requestedSkin=new URLSearchParams(location.search).get('skin');
if(skinOptions.some(option=>option.id===requestedSkin))selectedSkin=saveSkin(localStorage,requestedSkin);
setHeroSkin(selectedSkin);
function syncHeroArt(){for(const h of s.heroes){h.lookDirection=s.level.mechanic==='alehall'&&s.machine.phase==='inspect'&&Math.abs(h.vx)<5?1:h.id===s.active&&!(s.level.mechanic==="orbit"&&s.machine.operator===s.active)?cameraLookDirection(s,{up:controls.has("up"),down:controls.has("down")},paused):0;syncShieldArtPose(h,selectedSkin,animationFor(h));}}
syncHeroArt();
const clearHud=createHudClearance(canvas);
function hero(g,h,x,y,scale=1){
 if(scale===1&&(s.level.mechanic==='nightshift'||s.level.mechanic==='chair')){
  const m=s.machine;
  const boundary=s.level.mechanic==='chair'?(m.hits&&!m.broken?s.level.contour:null):undefined;
  const pose=h.id===2&&m.spark&&m.build?{...h,ground:true,shield:true,shieldPose:.4,shieldUp:false,vx:0,vy:0}:h;
  return nightHero(g,s,h,layer=>withLights(layer,s.level.mechanic,()=>drawSprite(layer,{...pose,skin:selectedSkin},x,y,1),lights),s.level.chamber,boundary);
 }
 if(scale===1&&s.level.mechanic==='overload')return overloadActor(g,s,h,layer=>drawSprite(layer,{...h,skin:selectedSkin},x,y,1));
 if(scale===1&&s.level.mechanic==='observatory')return vectorHero(g,s,h,layer=>drawSprite(layer,{...h,skin:selectedSkin},x,y,1));
 if(scale===1&&s.level.mechanic==='echo')return echoHero(g,s,h,layer=>drawSprite(layer,{...h,skin:selectedSkin},x,y,scale));
 const sweep=s.level.mechanic==='sewer'?sweptHeroPose(h,s.machine.captured[h.id]?s.machine.escapeTravel[h.id]:null):null;if(scale===1&&sweep)drawMagneticHero(g,{...h,...sweep,skin:selectedSkin},sweep.scale??1);else if(scale===1&&h.magnetSole&&!h.dead)drawMagneticHero(g,{...h,skin:selectedSkin});else if(scale===1&&s.level.mechanic==='orchard')orchardHero(g,s,h,layer=>drawSprite(layer,{...h,skin:selectedSkin},x,y,scale));else if(scale===1&&s.level.mechanic==='nursery')nurseryHero(g,h,layer=>drawSprite(layer,{...h,skin:selectedSkin},x,y,scale));else drawSprite(g,{...h,skin:selectedSkin},x,y,scale);}
for(const card of document.querySelectorAll('.hero-card')){const info=card.querySelector('div');info.classList.add('hero-info');const bag=document.createElement('span');bag.className='hud-bag';bag.setAttribute('role','group');bag.setAttribute('aria-label','Carried items');for(let slot=0;slot<4;slot++){const icon=document.createElement('canvas');icon.width=16;icon.height=16;icon.dataset.slot=String(slot);icon.setAttribute('role','img');bag.append(icon);}info.append(bag);mountHeroResource(card);}
function updateHudBag(h,card){let badge=card.querySelector('.magnet-status');if(!badge){badge=document.createElement('span');badge.className='magnet-status';card.append(badge);}badge.hidden=!h.inventory.includes('magneticShoes');badge.textContent=h.boots?'MAG ON':'MAG OFF';badge.classList.toggle('on',!!h.boots);badge.title=h.boots?'Magnetic shoes engaged. Use their inventory slot to release.':'Use magnetic shoes from their inventory slot to engage.';const icons=card.querySelectorAll('.hud-bag canvas');icons.forEach((icon,slot)=>{const type=h.inventory[slot],selected=slot===h.itemSlot,label=(type?itemTypes[type].name:'Empty')+(selected?' · selected':'')+(type==='magneticShoes'&&h.boots?' · equipped':'');icon.dataset.item=type||'';icon.classList.toggle('selected',selected);icon.setAttribute('aria-label','Slot '+(slot+1)+': '+label);icon.title=label;const key=campaign+':'+(type||'empty')+(type==='magneticShoes'?String(!!h.boots):'');if(icon.dataset.painted!==key){const g=icon.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,16,16);if(!type||(campaign==='story'?drawStoryItem(g,type,8,14,12,12):drawItemSprite(g,itemTypes[type].icon,8,14,12,12))){icon.dataset.painted=key;if(type==='magneticShoes'&&h.boots){g.fillStyle='#8edee5';g.fillRect(1,15,14,1);g.fillRect(1,14,1,1);g.fillRect(14,14,1,1);}}}});}
let orchardFaces='';
function paintPortraits(){for(let i=0;i<3;i++){const portrait=document.querySelector('#portrait'+i);
 const wire=(s.level.mechanic==='observatory'||s.level.mechanic==='overload'&&s.heroes[i].field==='space')&&s.heroes[i].form===i;
 const w=wire?portrait.clientWidth||24:64,h=wire?portrait.clientHeight||26:64;
 if(portrait.width!==w||portrait.height!==h){portrait.width=w;portrait.height=h}
 const g=portrait.getContext('2d');g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
 const alternate=['overload','orchard','echo','observatory','nightshift','chair'].includes(s.level.mechanic)&&s.heroes[i].form===i;
 const card=document.querySelector('[data-hero="'+i+'"]');
 const energy=i===2&&s.machine?.spark;
 const name=energy?'SPARK':alternate?(s.level.mechanic==='overload'?guestNames(s.heroes[i]):s.level.mechanic==='observatory'?starNames:echoNames[s.level.echo]||['DIZZY','SAMURAI','LEMMING'])[i]:['ERIK','BALEOG','OLAF'][i];
 card.querySelector('.hero-name').lastChild.nodeValue=name;
 card.setAttribute('aria-label','Select '+name);
 if(energy){sparkPortrait(g);continue}
 if(wire){vectorPortrait(g,i);continue}
 if(alternate&&['echo','overload'].includes(s.level.mechanic)&&echoPortrait(g,s,i))continue;
 if(alternate&&orchardPortrait(g,i))continue;
 hero(g,{id:i,face:1,shield:i===2,shieldUp:false,ground:true},32,25,.7);}}
whenHeroesReady().then(paintPortraits).catch(console.error);
function platform(p){box('#101621',p.x,p.y,p.w,18);box('#896751',p.x,p.y,p.w,5);box('#c39366',p.x,p.y,p.w,2);for(let i=p.x+8;i<p.x+p.w;i+=28)box('#44382f',i,p.y+7,3,10);}
const lightControls=trial?installLighting(draw):null;
// The landing is directly under the shoe rack. Give the touch pad room
// below the floor, including during entry, before the controls reappear.
function cameraBounds(view){
 const level=s.level;
 const m=s.machine,actor=s.heroes[s.active];
 if(level.mechanic==='overload'&&m.winch&&actor.y<400&&Math.abs(actor.x-m.car-160)<220)
  return {...level,frameY:view.width<view.height?[102,496]:[54,448],
   frameX:m.winch.phase==='pull'?[m.car+tieX-32,actor.x+28]:[m.car+treadX-46,m.car+treadX+46]};
 if(level.touchFloor===undefined||!mobileControlsMedia.matches)return level;
 const pad=Math.min(.40,128/Math.max(1,canvas.clientHeight));
 return {...level,normalBottom:level.worldBottom,
  worldBottom:Math.max(level.worldBottom,level.touchFloor+2*Math.ceil(view.height*pad/2))};
}
function draw(){
 lightControls?.(s.level.mechanic);
 const cinematic=cinematicHudHidden(s,arrival,completion);
 if(document.body.classList.contains('cinematic')!==cinematic){controls.clear();syncCinematicHud(document.body,cinematic);}
 canvas.dataset.cinematic=String(cinematic);
 const pauseButton=document.querySelector('#pause');pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.textContent=paused?'▶':'Ⅱ';pauseButton.title=paused?'Resume':'Pause';
 syncHeroArt();
 labelQueue=[];
 const finale=s.level.mechanic==='chair'&&s.machine.phase==='dawn';
 const viewport=dawnView(s,sewerGlobeViewport(s,alehallViewport(s,orbitViewport(s,viewportSize(canvas.clientWidth,canvas.clientHeight,zoom))))),sceneHeight=viewport.height,viewWidth=viewport.width;viewport.mobile=mobileControlsMedia.matches;viewport.uiScale=canvas.clientHeight/sceneHeight;if(viewport.mobile)viewport.insetTop=(document.querySelector('.game-top').getBoundingClientRect().bottom-canvas.getBoundingClientRect().top+12)/viewport.uiScale;if(canvas.width!==Math.round(viewWidth)||canvas.height!==sceneHeight){canvas.width=Math.round(viewWidth);canvas.height=sceneHeight;screen.imageSmoothingEnabled=false;}const native=rasterSize(canvas.width,sceneHeight);if(surface.width!==native.width||surface.height!==native.height){surface.width=native.width;surface.height=native.height;}ctx.imageSmoothingEnabled=false;ctx.setTransform(1/WORLD_PIXEL,0,0,1/WORLD_PIXEL,0,0);canvas.dataset.pixelGrid=String(WORLD_PIXEL);const look=!finale&&started&&!s.won&&!s.failed&&!sewerGlobeIntro(s)&&!(s.level.mechanic==="orbit"&&s.machine.operator===s.active)?cameraLookDirection(s,{up:controls.has('up'),down:controls.has('down')},paused,JSON.parse(canvas.dataset.camera||'{}').look||0):0;const focus=finale?homeFocus(s.machine):focusShot(s,sewerGlobeCamera(s,alehallCamera(s,orbitCameraFocus(s,clockworkView(s,viewport).focus))));
 delete canvas.dataset.ladderContacts;
 const painted={heroes:s.heroes.map(h=>{
  const p=renderedHero(h,renderAlpha);
  // Guest contacts use their own rung pitch independently of the Viking skin.
  if(p.climbing&&p.form>=0&&p.field!=='space'&&!p.dead){
   registerGuestClimb(p);
  }else if(p.climbing&&!p.dead&&!p.magnetSole&&['current','imagegen90'].includes(selectedSkin)){
   const ladder=s.level.ladders?.find(l=>Math.abs(l.x-p.x)<2&&p.y+44>=l.top-1&&p.y+44<=l.bottom+1);
   if(ladder){
    const grip=climbKey(p.y,ladder.top,p.id,p.shieldUp);
    p.y=grip.y;p.ladderContact=grip;
    if(p.id===s.active)canvas.dataset.ladderContacts=JSON.stringify(grip);
   }
  }
  return p;
 }),level:s.level,machine:s.machine,active:s.active,items:s.items,time:s.time};
 const carrier=painted.heroes[2];
 if(carrier.ladderContact&&carrier.shieldUp){
  for(const rider of painted.heroes)if(rider.support===2&&!rider.dead){
   rider.y=carrier.y+SHIELD.upTop-44;rider.ladderPassenger=true;
   // At the lip the solo crouch lowers the shield. Stand to bear the load.
   if(carrier.ladderContact.cell===9)carrier.climbing=false;
  }
 }
 const following=focus===s.heroes[s.active]&&!focus.magnetSole;
 const gliding=following&&focus.id===2&&focus.shieldUp&&!focus.ground&&!focus.climbing&&!focus.dead;
 const trackX=gliding||(following&&focus.ground&&Math.abs(focus.vx)>7);
 const followX=trackX?focus.x+((focus.prevX??focus.x)-focus.x)*(1-renderAlpha):focus.x;
 const followY=gliding||focus.climbing||focus.support===2?focus.y+((focus.prevY??focus.y)-focus.y)*(1-renderAlpha):focus.y;const bounds=cameraBounds(viewport);viewport.floorBottom=bounds.worldBottom;const target=cameraTarget({...focus,x:followX,y:followY},viewport,bounds,look);const cameraDt=cameraTime?Math.min((performance.now()-cameraTime)/1000,.05):0;cameraTime=performance.now();const follow=finale?1:1-Math.exp(-cameraDt*10);cameraX+=(target.x-cameraX)*follow;cameraY+=(target.y-cameraY)*follow;const worldWidth=s.level.worldWidth??W;cameraX=viewWidth>worldWidth?target.x:Math.max(0,Math.min(worldWidth-viewWidth,cameraX));cameraY=Math.max(s.level.worldTop??0,Math.min((bounds.worldBottom??790)-sceneHeight,cameraY));
 const right=worldWidth-viewWidth,top=s.level.worldTop??0,bottom=(bounds.worldBottom??790)-sceneHeight;
 const camera=cameraAxis(cameraX,0,right),vertical=cameraAxis(cameraY,top,bottom);
 if(trackX){
  const actor=painted.heroes[s.active];
  const x=trackedActor(followX,cameraX,camera,target.x,0,right);
  const y=gliding?trackedActor(followY,cameraY,vertical,target.y,top,bottom):actor.y;
  if(actor.id===2&&actor.shieldUp){
   for(const rider of painted.heroes)if(rider.support===2&&!rider.dead){
    rider.x+=x-actor.x;rider.y+=y-actor.y;
   }
  }
  actor.x=x;actor.y=y;
 }
 canvas.dataset.camera=JSON.stringify({x:camera,y:vertical,width:viewWidth,height:sceneHeight,zoom,look});ctx.clearRect(0,0,canvas.width,sceneHeight);ctx.save();ctx.translate(-camera,-vertical);canvas.dataset.heroArt=JSON.stringify({ready:!!heroesReady(),release:63});canvas.dataset.campaign=campaign;canvas.dataset.paused=String(paused);canvas.dataset.simTime=String(s.time);canvas.dataset.enemies=JSON.stringify(s.enemies||[]);canvas.dataset.activeHero=String(s.active);canvas.dataset.won=String(s.won);canvas.dataset.failed=String(s.failed);canvas.dataset.items=JSON.stringify(s.items);canvas.dataset.bombs=JSON.stringify(s.bombs);canvas.dataset.round=String(s.round);canvas.dataset.speed=String(Math.round(s.heroes[s.active].vx));canvas.dataset.pose=animationFor(s.heroes[s.active]).pose;canvas.dataset.frame=String(animationFor(s.heroes[s.active]).frame);canvas.dataset.heroes=JSON.stringify(s.heroes.map(h=>({id:h.id,form:h.form,skin:h.skin,shieldArtPose:h.shieldArtPose,rotation:h.rotation,magnet:h.magnet,magnetSole:h.magnetSole,magV:h.magV,boots:h.boots,x:h.x,y:h.y,vx:h.vx,vy:h.vy,ground:h.ground,hp:h.hp,dead:!!h.dead,inventory:h.inventory,itemSlot:h.itemSlot,shieldUp:h.shieldUp,shield:h.shield,face:h.face,support:h.support,climbing:!!h.climbing,air:h.air,underwater:h.underwater,inAirPocket:h.inAirPocket,swimming:h.swimming,swimDistance:h.swimDistance,waterFloat:h.waterFloat,sweptAway:!!h.sweptAway})));canvas.dataset.puzzle=JSON.stringify({crate:s.crate,fuse:s.fuse,key:s.key,power:s.power,latch:s.latch,bridge:s.bridge,relay:s.relay,runeA:s.runeA,runeB:s.runeB,altar:s.altar,turret:s.turret,machine:s.machine});
 const faces=['overload','orchard','echo','observatory','nightshift','chair'].includes(s.level.mechanic)?s.round+':'+s.heroes.map(h=>h.field||h.form).join(','):'';
 if(s.machine?.spark)document.querySelector('#portrait2').style.opacity=String(.55+.4*Math.sin(s.time*8));
 else if(faces!==orchardFaces)document.querySelector('#portrait2').style.opacity='';
 if(faces!==orchardFaces){orchardFaces=faces;paintPortraits()}
 document.body.classList.toggle('orchard-exit',!!faces&&focus.x>1270);
 viewport.contacts=[];
 beginPrintFrame(ctx,campaign==='fall'&&started&&!paused&&!s.failed&&!s.won&&!document.hidden&&audio.enabled);
 lights=trial&&lightingActive()?roomLights(s,renderAlpha):null;
 const scene=withLights(ctx,s.level.mechanic,()=>drawScene(ctx,s,{x:camera,y:vertical},viewport,campaignFamily(campaign)==='cycle'?text:worldText),lights);for(const key of ['cycleArt','storyBackground','parallax','backgroundEffects','background']){if(scene[key])canvas.dataset[key]=JSON.stringify(scene[key]);else delete canvas.dataset[key];}
 clearHud(viewport,camera,vertical,cinematic||!started?[]:hudAreas(s,painted.heroes,viewport));
 canvas.dataset.plunger=campaign==='arcade'&&s.round===2?JSON.stringify(plungerPose(s)):'';canvas.dataset.forgeMaterial=campaign==='arcade'&&s.round===5?JSON.stringify(forgeMaterialPose(s)):'';canvas.dataset.environment=JSON.stringify(environmentPose(s));canvas.dataset.animations=JSON.stringify(s.heroes.map(h=>({id:h.id,...animationFor(h)})));canvas.dataset.impact=JSON.stringify(s.impact||null);canvas.dataset.shots=JSON.stringify(s.shots.map(p=>({...projectilePose(p,renderAlpha),kind:p.kind,enemy:!!p.enemy})));for(const p of s.shots)if(p.kind!=='hall-cup'&&(s.level.mechanic!=='momentum'||p.kind!=='fire'))drawProjectile(ctx,p,renderAlpha,s.time);

 const shadows=s.heroes.map(h=>completion?.method?.art!==undefined||h.form===3&&s.machine?.spark||arrival&&arrival.method.kind!=='fall'||h.sweptAway||(s.level.mechanic==='sewer'&&s.machine.captured[h.id])?null:groundShadow(s,{x:(h.prevX??h.x)+(h.x-(h.prevX??h.x))*renderAlpha,y:(h.prevY??h.y)+(h.y-(h.prevY??h.y))*renderAlpha},platforms));canvas.dataset.shadows=JSON.stringify(shadows);
 for(const shadow of shadows)if(shadow)drawContactShadow(ctx,shadow);
 const attraction=drawMagneticAttraction(ctx,s);if(attraction)canvas.dataset.magneticAttraction=JSON.stringify(attraction);else delete canvas.dataset.magneticAttraction;
 for(const h of heroDrawOrder(painted.heroes)){
  // Include the entire transformed pose, weapons and crossing fringe.
  if(h.x<camera-200||h.x>camera+viewWidth+200||h.y<vertical-200||h.y>vertical+sceneHeight+200)continue;
  if(h.sweptAway||arrival&&arrival.method.kind!=='fall'||s.won&&completion&&!['alehall','chair'].includes(s.level.mechanic))continue;ctx.save();if(h.dead){ctx.translate(snapPixel(h.x),snapPixel(h.y+44));ctx.rotate(-Math.PI/2);hero(ctx,h,-22,-22);text('FALLEN',h.x,h.y-25,'#ff8d7f',12);}else{if(h.transferred)ctx.globalAlpha=.3;else if(h.hurt>0&&Math.floor(s.time*16)%2)ctx.globalAlpha=.4;withLights(ctx,s.level.mechanic,()=>hero(ctx,h,h.x,h.y),lights);}ctx.restore();}
 drawAlehallOverlay(ctx,s,{x:camera,y:vertical},viewport,text);drawBashEffects(ctx,s,box,text);drawWaterOverlay(ctx,s);const wardenOptics=drawWardenOverlay(ctx,s);if(wardenOptics)canvas.dataset.wardenOptics=JSON.stringify(wardenOptics);else delete canvas.dataset.wardenOptics;
 const magneticOptics=scene.cycleArt?.magneticOptics;if(magneticOptics)canvas.dataset.magneticOptics=JSON.stringify(magneticOptics);else delete canvas.dataset.magneticOptics;
 const sewerDarkness=withLights(ctx,s.level.mechanic,()=>drawSewerDarkness(ctx,s,{x:camera,y:vertical},viewport),lights);if(sewerDarkness)canvas.dataset.sewerDarkness=JSON.stringify(sewerDarkness);else delete canvas.dataset.sewerDarkness;
 const travel=arrival||completion?.phase==='exit'&&completion;if(travel){const anchor={x:(travel.anchor.x-camera)/2,y:(travel.anchor.y-vertical)/2};canvas.dataset.transitionOptics=JSON.stringify(drawTransitionWarp(ctx,surface,travel.method,travel.phase,travel.elapsed,anchor));}else delete canvas.dataset.transitionOptics;
 if(!cinematic)drawHeroFeedback(painted,box,text);
 const reveal=!cinematic&&!travel&&s.campaign==='cycle'&&s.machine?.reveal&&
  drawMechanismInset(ctx,s,{x:camera,y:vertical},viewport,drawRemoteRoom,followMechanism,clockworkView(s,viewport).split);
 if(reveal)canvas.dataset.mechanismInset=reveal;
 else delete canvas.dataset.mechanismInset;

 if(!cinematic&&!travel&&started&&s.level.mechanic==='chair')drawKnutDetail(ctx,s,camera,vertical,viewport);
 canvas.dataset.worldResources=JSON.stringify(cinematic?[]:drawWorldResources(ctx,painted,text,viewport.uiScale));
 if(travel)labelQueue=[];
 if(paused&&started&&!s.won&&!cinematic){const split=clockworkView(s,viewport).split,badgeWidth=Math.min(viewWidth-20,split?72:220),badgeY=vertical+(split&&viewport.mobile?clockworkView(s,viewport).inset.y+clockworkView(s,viewport).inset.h+8:split?42:60),badgeX=split?camera+8:camera+(viewWidth-badgeWidth)/2;box('#0e181bee',badgeX,badgeY,badgeWidth,split?18:40);text(split?'PAUSED':'PAUSED · ESC / Ⅱ',badgeX+badgeWidth/2,badgeY+(split?12:25),'#d5ef83',split?8:12);}
 ctx.restore();const clockView=clockworkView(s,viewport);canvas.dataset.clockView=JSON.stringify(clockView);drawClockworkInset(ctx,s,clockView);present(surface,WORLD_PIXEL);if(viewport.mobile&&labelQueue.some(l=>l.kind==='speech')){
  const crew=document.querySelector('.crew')?.getBoundingClientRect(),bounds=canvas.getBoundingClientRect();
  if(crew?.width&&crew.left>bounds.left+bounds.width*.5){
   for(const l of labelQueue)if(l.kind==='speech')l.rightLimit=crew.left-bounds.left;
  }
 }
 let talking=false;
 const work=printMix(ctx);
 if(work)audio.play('orbWork',work);
 drawLabels(labels,labelQueue,camera,canvas.clientHeight/sceneHeight,window.devicePixelRatio||1,vertical,label=>{
  if(!label.speaker||!started||campaign!=='fall'||talking)return label.t.length;
  talking=true;
  return rollDialogue(s,label,(name,pitch)=>{
   if(!paused&&!document.hidden)audio.play(name,{pitch,pan:((label.x-camera)/viewWidth-.5)*.7});
  });
 },screen);
 if(!talking)rollDialogue(s,null);
}
function toast(t){document.querySelector('#toast').textContent=t;document.querySelector('#toast').classList.add('show');document.querySelector('#message-label').textContent='MESSAGE';if(hintsVisible)document.querySelector('#clue').classList.add('new-clue');toastUntil=performance.now()+5500;}
import {createFreightSounds} from '../levels/freight/audio.js?v=orbit113';
const audio=createSoundLayer(),soundEvents=createSoundEvents(),details=createDetails(),wardenSounds=createWardenSounds(),freightSounds=createFreightSounds(),orbitSounds=createOrbitSounds(),lodeSounds=createLodeSounds(),sewerSounds=createSewerSounds(),alehallSounds=createAlehallSounds();try{sound=localStorage.getItem('last-call-sound')!=='off';}catch{}audio.setEnabled(sound);audio.setFall(campaign==='fall');soundEvents(s);
const score=createFallMusic(audio),rollDialogue=createDialogueRoll();
const mixer=document.querySelector('#sound-dialog'),soundButton=document.querySelector('#sound');
const muteAll=document.querySelector('#mute-all');
const trackName=document.querySelector('#track-name');
let mixerWasPaused=false;
function updateSoundButton(){
 soundButton.querySelector('span').textContent=sound?'SOUND ON':'SOUND OFF';
 soundButton.setAttribute('aria-label',sound?'Sound settings':'Sound settings, muted');
 soundButton.classList.toggle('muted',!sound);
 muteAll.textContent=sound?'MUTE ALL':'UNMUTE ALL';
}
for(const channel of ['music','sfx']){
 const input=document.querySelector('#'+channel+'-volume');
 const output=input.nextElementSibling;
 const key='last-call-'+channel+'-volume';
 try{
  const saved=localStorage.getItem(key);
  if(saved!==null&&/^\d{1,3}$/.test(saved))input.value=saved;
 }catch{}
 function apply(){
  const percent=input.value+'%';
  input.style.setProperty('--level',percent);
  input.setAttribute('aria-valuetext',percent);
  output.value=percent;
  audio.setVolume(channel,input.valueAsNumber/100);
 }
 apply();
 input.oninput=()=>{apply();try{localStorage.setItem(key,input.value);}catch{}};
 if(channel==='sfx')input.onchange=()=>audio.play('click');
}
updateSoundButton();
soundButton.onclick=()=>{
 mixerWasPaused=paused;
 paused=true;controls.clear();mixer.showModal();
};
document.querySelector('#close-sound').onclick=()=>mixer.close();
mixer.addEventListener('close',()=>{
 paused=mixerWasPaused;
 controls.clear();canvas.focus({preventScroll:true});
});
mixer.addEventListener('click',e=>{
 if(e.target!==mixer)return;
 const r=mixer.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)mixer.close();
});
const ambientPitch=[.8,1.1,1.8,.55,.85,.6,1.3,.45,1.5,1.2,.65,1,.92];
function playWorldSounds(){
 canvas.dataset.cooldown=String(s.cooldown);
 const camera=JSON.parse(canvas.dataset.camera||'{"x":0,"width":1440}');
 const cues=[...soundEvents(s),...alehallSounds(s),...wardenSounds(s),...freightSounds(s),...orbitSounds(s),...lodeSounds(s),...sewerSounds(s)];
 if(campaign==='fall')details(s,cues);
 for(const e of cues){
  if(e.bed&&(campaign==='fall'||s.level.mechanic==='alehall')||e.name==='hallLyre'&&score.playing)continue;
  let pitch=1;
  if(e.name==='step')pitch=([1.2,1,.75][e.id]??1)*(.95+Math.random()*.1);
  if(e.name==='ambient')pitch=ambientPitch[campaign==='story'?Math.min(s.round,10):s.round]??1;
  const options=worldSoundOptions(e,camera,pitch);
  if(e.submerged){options.submerged=true;options.pitch*=.85;options.volume*=.75;}
  if(e.detail&&Math.abs(options.pan)>1.6)continue;
  if(e.name==='step'||e.name==='land')options.material=footMaterial(s,s.heroes[e.id]);
  if(e.name==='shieldHit'&&s.level.mechanic==='alehall')options.material='plank';
  if(e.name==='orbWork'&&Math.abs(options.pan)>1.25)continue;
  if(audio.play(e.name,options)&&campaign==='fall'&&Math.abs(options.pan)<=1)score.warn(s,e.name);
 }
 canvas.dataset.audio=JSON.stringify(audio.diagnostics);
}
for(const event of ['pointerdown','keydown'])document.addEventListener(event,()=>{if(sound)audio.unlock();},{capture:true});
document.addEventListener('click',e=>{if(!sound||!e.target.closest('button')||e.target.closest('#sound,#mute-all,#bag,#pause'))return;audio.unlock().then(()=>audio.play(e.target.closest('#play,#restart,#retry-death,#next-round')?'start':'click'));});
document.addEventListener('visibilitychange',()=>{audio.setEnabled(sound&&!document.hidden);});
function select(i){s.active=i;updateActionLabels();document.querySelectorAll('.hero-card').forEach((el,n)=>el.classList.toggle('active',n===i));audio.play('switch',{pitch:1+i*.15});canvas.focus({preventScroll:true});}
function reset(incoming=null,station=0,preview=false){previewInputs=null;audio.stopLoops();incoming=incoming?.kind?incoming:null;travelKeys.beginEntry();arrival=null;document.body.classList.remove('level-arrival');document.body.classList.toggle('has-ladders',campaignFamily(campaign)==='cycle');completion=null;canvas.dataset.transition='idle';transit.hidden=true;document.body.classList.remove('portal-travel');controls.clear();sewerWatching=false;s=createState(round,campaignFamily(campaign));retryFoundry(s,station);syncHeroArt();applyArchiveCheckpoint(s,carry);soundEvents(s);accumulator=0;cameraX=0;cameraY=cameraTarget(s.heroes[s.active],viewportSize(canvas.clientWidth,canvas.clientHeight,zoom),s.level).y;renderAlpha=1;document.querySelector('#rounds').textContent=`${roundPosition()+1}/${campaignOrder(campaign,levels.length).length} · ${s.level.name}`;elapsed=0;paused=false;document.querySelector('#win').hidden=true;document.querySelector('#death').hidden=true;select(0);toast(campaign!=='arcade'?s.level.subtitle:round===0?'Baleog clears the crates. Erik can jump onto the shelves.':s.level.hint);try{if(!trial&&!overloadTrial&&!preview)localStorage.setItem(roundKey(campaign),String(round));}catch{}const entryMethod=arrivalMethod(s,incoming);const spawns=arrivalSpawns(s,entryMethod.kind);for(const h of spawns)Object.assign(s.heroes[h.id],h);const entryView=orbitViewport(s,viewportSize(canvas.clientWidth,canvas.clientHeight,zoom)),target=cameraTarget(s.heroes[0],entryView,cameraBounds(entryView));cameraX=target.x;cameraY=target.y;cameraTime=0;arrival={method:entryMethod,phase:'entry',elapsed:0,heroes:s.heroes.map(h=>({...h})),anchor:{x:entryMethod.art!==undefined?(entryMethod.entryX??100):s.heroes.reduce((a,h)=>a+h.x,0)/3,y:s.heroes.reduce((a,h)=>a+h.y,0)/3}};transit.hidden=false;document.body.classList.add('level-arrival');canvas.dataset.transition='arriving';if(campaign==='story'&&localStorage.getItem('last-call-story-cards')!=='off')showChapter();}
function play(){if(fullscreenMode(document,window)==='browser')void toggleGameFullscreen(document,window).then(updateFullscreenButton);started=true;document.body.classList.remove('at-title');document.querySelector('#start').style.display='none';reset();}
document.querySelector('#retry-death').onclick=()=>reset(null,s.level.mechanic==='overload'?s.machine.station:0);document.querySelector('#restart').onclick=()=>{if(started)reset();else play();};document.querySelector('#again').onclick=reset;function continueRound(){if(!s.won||!canAdvance(completion))return;const incoming=completion.method;if(campaign==='story'){carry=archiveCheckpoint(s);try{localStorage.setItem('last-call-story46-custody',JSON.stringify(carry));}catch{}}round=campaignNext(campaign,round,levels.length);reset(incoming,0,!!previewInputs);}document.querySelector('#next-round').onclick=continueRound;
const roundDialog=document.querySelector('#round-dialog');let menuWasPaused=false;
document.querySelector('#rounds').onclick=()=>{menuWasPaused=paused;paused=true;controls.clear();roundMenu.show(campaign);roundDialog.showModal();};
document.querySelector('#close-rounds').onclick=()=>roundDialog.close();
function renderCampaignChoices(){debugSelect.replaceChildren();campaignOrder(campaign,levels.length).forEach((id,position)=>{const o=document.createElement('option');o.value=id;o.textContent=(position+1)+' · '+levels[id].name;debugSelect.append(o);});}
roundDialog.addEventListener('close',()=>{paused=menuWasPaused||chapterDialog.open;controls.clear();if(started)canvas.focus({preventScroll:true});});
import {stages,seekStage} from './debug-stages.js';
let previewInputs=null,seekVersion=0;
const stageSelect=document.querySelector('#debug-stage'),progress=document.querySelector('#debug-progress');
function stageOptions(){
 const id=Number(debugSelect.value);
 const options=(campaign==='fall'||campaign==='deleted')&&stages[id];
 document.querySelector('#debug-checkpoints').hidden=!options;
 document.querySelector('#debug-go').textContent='LOAD LEVEL';
 stageSelect.replaceChildren(new Option('Level entrance',''));
 for(const [seconds,name] of options||[])stageSelect.add(new Option(name,seconds));
 progress.textContent='';
}
async function loadStage(stage){
 const id=Number(debugSelect.value);
 if(!stage)return debugLoad(id);
 const version=++seekVersion;
 const buttons=debugDialog.querySelectorAll('select,.debug-actions button,#debug-exit');
 const busy=Array.from(buttons).filter(b=>!b.disabled);
 for(const b of busy)b.disabled=true;
 progress.textContent='Preparing…';
 try{
  const checkpoint=await seekStage(id,stage,n=>{
   if(version!==seekVersion||!debugDialog.open)return false;
   progress.textContent='Preparing '+Math.round(n*100)+'%';
  });
  if(!checkpoint||version!==seekVersion||!debugDialog.open)return;
  debugLoad(id,!!checkpoint.preview);
  advanceLevelTransitions(ENTRY_DURATION);
  s=checkpoint.state;
  previewInputs=checkpoint.preview;
  elapsed=checkpoint.seconds;accumulator=0;renderAlpha=1;
  syncHeroArt();soundEvents(s);select(s.active);
  const v=orbitViewport(s,viewportSize(canvas.clientWidth,canvas.clientHeight,zoom));
  const focus=orbitCameraFocus(s,clockworkView(s,v).focus);
  const target=cameraTarget(focus,v,cameraBounds(v));
  cameraX=target.x;cameraY=target.y;cameraTime=0;last=0;
  draw();
 }catch(e){console.error(e);progress.textContent='Could not load this stage.'}
 finally{for(const b of busy)b.disabled=false}
}
stageSelect.onchange=()=>{document.querySelector('#debug-go').textContent=stageSelect.value?'PLAY STAGE':'LOAD LEVEL'};
document.querySelector('#debug-exit').onclick=()=>loadStage('exit');
const debugDialog=document.querySelector('#debug-dialog'),debugSelect=document.querySelector('#debug-level');
renderCampaignChoices();
debugSelect.onchange=()=>{stageOptions();stageSelect.onchange()};
function openDebug(){paused=true;debugSelect.value=round;debugSelect.onchange();document.querySelector('#debug-prev').disabled=campaignPrevious(campaign,round,levels.length)===null;document.querySelector('#debug-next').disabled=campaignNext(campaign,round,levels.length,false)===null;document.querySelector('#debug-status').textContent='LEVEL '+(roundPosition()+1)+' / '+levels[round].name+'\n'+objective(s)+'\n\n'+Object.entries(debugState(s)).filter(([,v])=>v!==undefined).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n');debugDialog.showModal();}
function debugLoad(n,preview=false){carry=null;round=campaignOrder(campaign,levels.length).includes(n)?n:campaignOrder(campaign,levels.length)[0];started=true;document.querySelector('#start').style.display='none';debugDialog.close();reset(null,0,preview);}
document.querySelector('#debug').onclick=openDebug;document.querySelector('#close-debug').onclick=()=>debugDialog.close();debugDialog.addEventListener('close',()=>{seekVersion++;paused=chapterDialog.open;canvas.focus({preventScroll:true});});
document.querySelector('#debug-go').onclick=()=>loadStage(stageSelect.value);document.querySelector('#debug-prev').onclick=()=>debugLoad(campaignPrevious(campaign,round,levels.length)??round);document.querySelector('#debug-next').onclick=()=>debugLoad(campaignNext(campaign,round,levels.length,false)??round);

function toggleZoom(){if(s.level.mechanic==='chair'&&s.machine.phase==='dawn')return;zoom=nextZoom(zoom);const view=viewportSize(canvas.clientWidth,canvas.clientHeight,zoom),target=cameraTarget(orbitCameraFocus(s,clockworkView(s,view).focus),view,cameraBounds(view));cameraX=target.x;cameraY=target.y;cameraTime=performance.now();document.querySelector('#zoom').textContent=zoom+'×';document.querySelector('#zoom').setAttribute('aria-label',`Zoom ${zoom}×; press for ${nextZoom(zoom)}×`);try{localStorage.setItem('last-call-zoom',String(zoom));}catch{}}document.querySelector('#zoom').textContent=zoom+'×';document.querySelector('#zoom').setAttribute('aria-label',`Zoom ${zoom}×; press for ${nextZoom(zoom)}×`);document.querySelector('#zoom').onclick=toggleZoom;
const fullscreenDialog=document.querySelector('#fullscreen-dialog');let fullscreenWasPaused=false;
function updateFullscreenButton(){const mode=fullscreenMode(document,window),button=document.querySelector('#fullscreen');button.hidden=mode==='standalone';button.title=mode==='fullscreen'?'Exit fullscreen':'Fullscreen / Home Screen mode';button.setAttribute('aria-label',mode==='fullscreen'?'Exit fullscreen':'Enter fullscreen or show Home Screen instructions');}
function showFullscreenHelp(){fullscreenWasPaused=paused;paused=true;controls.clear();fullscreenDialog.showModal();}
document.querySelector('#fullscreen').onclick=async()=>{const result=await toggleGameFullscreen(document,window);updateFullscreenButton();if(result==='install')showFullscreenHelp();};
document.querySelector('#close-fullscreen').onclick=()=>fullscreenDialog.close();fullscreenDialog.addEventListener('close',()=>{paused=fullscreenWasPaused||chapterDialog.open;controls.clear();if(started)canvas.focus({preventScroll:true});});
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,updateFullscreenButton);window.matchMedia('(display-mode: standalone)').addEventListener?.('change',updateFullscreenButton);updateFullscreenButton();
function togglePause(){paused=!paused;if(campaign==='fall')audio.play(paused?'pause':'resume');}
document.addEventListener('focusin',e=>{if(campaign==='fall'&&e.target.matches('button:focus-visible'))audio.play('focus');});
document.querySelector('#pause').onclick=()=>{if(started)togglePause();};
muteAll.onclick=()=>{sound=!sound;audio.setEnabled(sound);updateSoundButton();try{localStorage.setItem('last-call-sound',sound?'on':'off');}catch{}if(sound)audio.unlock().then(()=>audio.play('click'));};
document.querySelectorAll('[data-hero]').forEach(el=>el.onclick=()=>{if(arrival)return;const id=Number(el.dataset.hero);if(selectHudHero(s,id)){canvas.focus({preventScroll:true});return;}select(id);});
const dialog=document.querySelector('#help-dialog');document.querySelector('#help').onclick=()=>{paused=true;dialog.showModal();};document.querySelector('#close-help').onclick=()=>dialog.close();dialog.addEventListener('close',()=>paused=false);
const skinLabel=document.createElement('label');skinLabel.textContent='Viking skin ';
const skinSelect=document.createElement('select');skinSelect.id='hero-skin';
for(const option of skinOptions){const el=document.createElement('option');el.value=option.id;el.textContent=option.label;skinSelect.append(el);}
skinSelect.value=selectedSkin;skinSelect.onchange=()=>{selectedSkin=saveSkin(localStorage,skinSelect.value);setHeroSkin(selectedSkin);syncHeroArt();if(heroesReady())paintPortraits();};
skinLabel.append(skinSelect);dialog.querySelector('h2').after(skinLabel);
const hintDialog=document.querySelector('#hint-dialog');document.querySelector('#clue').onclick=()=>{paused=true;controls.clear();document.querySelector('#hint-objective').textContent=objective(s);document.querySelector('#clue').classList.remove('new-clue');hintDialog.showModal();};document.querySelector('#close-hint').onclick=()=>hintDialog.close();document.querySelector('#resume-hint').onclick=()=>hintDialog.close();hintDialog.addEventListener('close',()=>{paused=false;canvas.focus({preventScroll:true});});
const inventoryDialog=document.querySelector('#inventory-dialog');
function updateItemAction(){
 const h=s.heroes[s.active],slot=h.itemSlot||0,type=h.inventory[slot],button=document.querySelector('[data-key=item]'),name=type?itemTypes[type].name:'EMPTY',key=campaign+':'+(type||'')+':'+slot;
 button.disabled=!type||h.dead||s.failed;button.dataset.item=type||'';button.dataset.slot=String(slot);button.classList.toggle('equipped',type==='magneticShoes'&&!!h.boots);
 button.setAttribute('aria-label','Use '+name+', slot '+(slot+1)+' of 4 (Q)');button.title=type?name+' · selected slot '+(slot+1)+' · Q':'Slot '+(slot+1)+' is empty. Tap the active Viking to select the next slot.';
 if(button.dataset.painted===key)return;button.querySelector('.item-action-slot').textContent=String(slot+1);button.querySelector('.item-action-name').textContent=name;
 const g=button.querySelector('canvas').getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,16,16);if(!type||(campaign==='story'?drawStoryItem(g,type,8,15,14,14):drawItemSprite(g,itemTypes[type].icon,8,15,14,14)))button.dataset.painted=key;
}
function renderBag(){const h=s.heroes[s.active];document.querySelector('#inventory-title').textContent=['Erik','Baleog','Olaf'][s.active]+' · '+h.hp+'/3 health';const root=document.querySelector('#inventory-slots');root.replaceChildren();h.inventory.forEach((type,i)=>{const b=document.createElement('button');b.classList.toggle('selected',i===h.itemSlot);b.dataset.slot=i;b.disabled=!type;const icon=document.createElement('canvas');icon.width=48;icon.height=48;b.append(icon);if(type){const g=icon.getContext('2d');g.imageSmoothingEnabled=false;if(campaign==='story')drawStoryItem(g,type,24,46,40,40);else drawItemSprite(g,itemTypes[type].icon,24,46,40,40);}const name=document.createElement('span');name.textContent=type?itemTypes[type].name:'Empty';b.append(name);b.onclick=()=>{h.itemSlot=i;renderBag();};root.append(b);});const type=h.inventory[h.itemSlot];document.querySelector('#inventory-description').textContent=type?itemDescription(type,hintsVisible):'Select an item slot.';document.querySelector('#use-item').disabled=!type||s.failed;document.querySelector('#drop-item').disabled=!type||s.failed;document.querySelector('#give-item').disabled=!type||s.failed;document.querySelector('#give-target').value=(s.active+1)%3;}
function openBag(){if(!started)return;if(campaign==='fall')audio.play('bag');paused=true;controls.clear();renderBag();document.querySelector('#inventory-message').textContent='';inventoryDialog.showModal();}
document.querySelector('#bag').onclick=openBag;document.querySelector('#close-inventory').onclick=()=>inventoryDialog.close();inventoryDialog.addEventListener('close',()=>{paused=false;controls.clear();canvas.focus({preventScroll:true});});document.querySelector('#use-item').onclick=()=>{useItem(s);renderBag();document.querySelector('#inventory-message').textContent=s.feedback?.message||'';inventoryDialog.close();};document.querySelector('#drop-item').onclick=()=>{dropItem(s);renderBag();document.querySelector('#inventory-message').textContent=s.feedback?.message||'';};document.querySelector('#give-item').onclick=()=>{transferItem(s,s.active,Number(document.querySelector('#give-target').value));renderBag();document.querySelector('#inventory-message').textContent=s.feedback?.message||'';};
window.addEventListener('keydown',e=>{if(mixer.open)return;if(travelKeys.press(e.code)){e.preventDefault();return;}if(!started)return;if(e.key==='F2'){e.preventDefault();if(debugDialog.open)debugDialog.close();else openDebug();return;}if(chapterDialog.open){if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();continueKeys.add(e.code);chapterDialog.close();}return;}if(inventoryDialog.open){if(e.key==='i'||e.key==='Escape'){e.preventDefault();inventoryDialog.close();}return;}if(fullscreenDialog.open||dialog.open||debugDialog.open||roundDialog.open||hintDialog.open)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(s.won){if(['Enter',' ','r'].includes(k))e.preventDefault();if(!e.repeat&&['Enter',' '].includes(k)&&canAdvance(completion)){continueKeys.add(e.code);continueRound();}else if(k==='r'&&!e.repeat)reset();return;}if(arrival){if(k==='Escape'&&!e.repeat){togglePause();controls.clear();}else if(k==='r'&&!e.repeat)reset();else if(k==='v'&&!e.repeat)toggleZoom();if(keyAction(k)||['Tab','Control'].includes(k)){travelKeys.press(e.code,true);e.preventDefault();}return;}const action=keyAction(k);if(action||['Tab','Control'].includes(k))e.preventDefault();if(!e.repeat){if(['1','2','3'].includes(k)){const id=Number(k)-1;if(!selectHudHero(s,id))select(id);}if(k==='Tab'||k==='Control')select((s.active+1)%3);if(k==='Escape'&&started){togglePause();controls.clear();}if(k==='r'&&started)reset();if(k==='v')toggleZoom();if(k==='h')toggleHints();if(k==='i')openBag();if(k==='['||k===']')cycleItem(s.heroes[s.active],k===']'?1:-1);}controls.press(action,'keyboard:'+e.code);});
window.addEventListener('keyup',e=>{travelKeys.release(e.code);controls.release('keyboard:'+e.code);});window.addEventListener('blur',()=>{travelKeys.clear();controls.clear();if(started)paused=true;});
document.querySelectorAll('[data-key]').forEach(el=>{el.addEventListener('pointerdown',e=>{e.preventDefault();if(arrival)return;el.setPointerCapture(e.pointerId);controls.press(el.dataset.key,'pointer:'+e.pointerId);el.classList.add('held');});for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>{controls.release('pointer:'+e.pointerId);el.classList.toggle('held',controls.has(el.dataset.key));});});
function beginPortalTransit(now){if(completion)return;controls.clear();const exit=departureAnchor(s);completion={method:departureMethod(s),phase:'exit',elapsed:0,start:now/1000,done:false,anchor:exit,heroes:s.heroes.map(h=>({...h}))};transit.hidden=false;document.body.classList.add('portal-travel');canvas.dataset.transition=completion.method.kind==='water'?'downstream':'entering';}
function transitHero(g,h,x,y,scale){if(h.entryTilt){g.save();g.scale(.5,.5);drawMagneticHero(g,{...h,ground:false,skin:selectedSkin,rotation:h.entryTilt,magnetSole:{x:x*2,y:y*2+44}});g.restore();}else drawSprite(g,{...h,skin:selectedSkin},x,y,scale*.5);}
function updatePortalTransit(now){
 const current=arrival||completion;if(!current||current.phase==='wait')return;
 const camera=JSON.parse(canvas.dataset.camera),width=surface.width,height=surface.height;
 if(transit.width!==width||transit.height!==height){transit.width=width;transit.height=height;}
 const g=transit.getContext('2d');g.imageSmoothingEnabled=false;const anchor={x:Math.round((current.anchor.x-camera.x)/2),y:Math.round((current.anchor.y-camera.y)/2)};
 const heroes=current.heroes.map(h=>({...h,x:Math.round((h.x-camera.x)/2),y:Math.round((h.y-camera.y)/2)}));
 const pose=drawLevelTransition(g,width,height,current.method,current.phase,current.elapsed,anchor,heroes,transitHero,passageDeck);
 canvas.dataset.transitionDetail=JSON.stringify({method:current.method.kind,color:current.method.color,phase:current.phase,elapsed:current.elapsed,progress:pose.progress??Math.min(1,current.elapsed/1.7),anchor,native:[width,height]});
 canvas.dataset.transition=current.phase==='entry'?'arriving':pose.done?'complete':current.method.kind==='water'?'downstream':pose.travel>.1?'tunnel':'entering';
 if(current.phase==='exit'&&pose.done){current.done=true;current.phase='wait';if(['alehall','sewer'].includes(s.level.mechanic)||current.method.art!==undefined){continueRound();return;}canvas.dataset.transitionDetail=JSON.stringify({...JSON.parse(canvas.dataset.transitionDetail),phase:'wait'});transit.hidden=true;document.body.classList.remove('portal-travel');document.querySelector('#win').hidden=false;canvas.focus({preventScroll:true});audio.play(current.method.kind==='water'?'sewerWater':current.method.kind==='door'?'ambient':current.method.kind==='transfer'?'lens':'arrival');}
}
function advanceLevelTransitions(dt){
 if(arrival){if(!paused){arrival.elapsed+=dt;if(arrival.elapsed>=ENTRY_DURATION){arrival=null;transit.hidden=true;document.body.classList.remove('level-arrival');controls.clear();accumulator=0;canvas.dataset.transition='idle';delete canvas.dataset.transitionDetail;}}}
 else if(completion?.phase==='exit'){completion.elapsed+=dt;if(s.level.mechanic==='alehall')alehallStep(s,{},dt);}
}
let actionLabelMode=null;function updateActionLabels(){const actor=s.heroes[s.active];let form=s.level.mechanic==='overload'?overloadActions(actor):(s.level.mechanic==='observatory'?starForms:s.level.mechanic==='nightshift'||s.level.mechanic==='chair'?nightForms:s.level.mechanic==='echo'?echoForms[s.level.echo]:s.level.mechanic==='orchard'?orchardForms:forms)[actor.form];if(form&&actor.hanging)form=[actor.hanging.ring?'HOLD':'↑ CLIMB','DROP'];else if(form&&actor.crouch)form=['SPIN','BRAKE'];const mode=form?form.join("/"):s.level.mechanic==="orbit"&&s.machine.operator===s.active?"hook":String(s.active);if(mode===actionLabelMode)return;actionLabelMode=mode;if(form){
 document.querySelector('[data-key=primary]').innerHTML='ACTION<small>'+form[0]+' · SPACE/F</small>';
 document.querySelector('[data-key=secondary]').innerHTML='ALT<small>'+form[1]+' · D</small>';
}else if(s.level.mechanic==="orbit"&&s.machine.operator===s.active){document.querySelector("[data-key=primary]").innerHTML="ACTION<small>CLAMP · SPACE/F</small>";document.querySelector("[data-key=secondary]").innerHTML="ALT<small>RELEASE · D</small>";}else{document.querySelector("[data-key=primary]").innerHTML="ACTION<small>"+["JUMP","SWORD","SHIELD ↑"][s.active]+" · SPACE/F</small>";document.querySelector("[data-key=secondary]").innerHTML="ALT<small>"+["BASH","BOW","SHIELD →"][s.active]+" · D</small>";}}
let sewerWatching=false;
canvas.addEventListener('pointerdown',()=>{
 if(s?.machine?.phase==='dawn'&&!paused)s.machine.tapHome=true;
});
function consumeGameControls(){
 if(previewInputs){
  const command=previewInputs();
  if(command)return command;
  previewInputs=null;
 }
 if(sewerGlobeIntro(s)){sewerWatching=true;return{};}if(sewerWatching){controls.clear();sewerWatching=false;}if(arrival)return{};const i=controls.consume(s.active);
 if(s.machine?.phase==='dawn'&&s.machine.tapHome){s.machine.tapHome=false;return {...i,interact:true}}
 if(['echo','observatory','overload'].includes(s.level.mechanic))i.altHeld=controls.has("secondary");if(s.level.mechanic==="orbit"&&s.machine.operator===s.active)return {...i,action:i.jump||i.sword,sword:i.action,jump:false};return i;}
function loop(now){
 const performanceSample=sampleFrame(now,started&&!paused&&!s.failed&&!s.won&&!document.hidden&&!arrival&&!completion);
 if(performanceSample){
  canvas.dataset.fps=performanceSample.fps;
  canvas.dataset.quality=performanceSample.tier;
 }
 if(paused||s.failed||s.won||document.hidden)audio.stopLoops();
 score.sync(campaign,s,started&&(!paused||mixer.open)&&!s.failed&&!s.won&&!document.hidden);
 if(canvas.dataset.music!==score.playing){
  canvas.dataset.music=score.playing;
  trackName.textContent=themeNames[score.playing]||'';
 }
 const dt=last?Math.min((now-last)/1000,.05):0;last=now;advanceLevelTransitions(dt);if(started&&!paused&&!s.won&&!s.failed&&(!arrival||arrival.method.kind==='fall')){const prev={fuse:s.fuse,power:s.power,latch:s.latch,turret:s.turret,feedback:s.feedback?.sequence||0,bash:s.heroes[0].bash||0,impact:s.impact?.time};accumulator+=dt;while(accumulator>=SIM_STEP&&!s.won&&!s.failed){syncHeroArt();step(s,consumeGameControls(),SIM_STEP);if(sewerWatching&&!sewerGlobeIntro(s)){controls.clear();sewerWatching=false;}if(!previewInputs&&s.level.mechanic==='sewer'&&s.heroes[s.active].sweptAway){const free=s.heroes.find(h=>!s.machine.captured[h.id]&&!h.dead);if(free)select(free.id);}playWorldSounds();elapsed+=SIM_STEP;accumulator-=SIM_STEP;controls.discard();}renderAlpha=accumulator/SIM_STEP;if(s.feedback?.sequence!==prev.feedback&&s.feedback)toast(s.feedback.message);if(!prev.fuse&&s.fuse){toast('Spare fuse found! Take it to the panel downstairs.');}if(!prev.power&&s.power){toast(objective(s));}if(campaign==='arcade'&&s.round===0&&!prev.latch&&s.latch){toast('Bridge locked open! Everyone can cross now.');}if(campaign==='arcade'&&s.round===0&&prev.turret&&!s.turret){toast('Arcade shut down. Get all three Vikings to the exit!');}if(s.won){const finale=s.level.mechanic==='chair';if(finale){controls.clear();completion={phase:'wait',done:true,method:departureMethod(s)};canvas.dataset.transition='complete';}else beginPortalTransit(now);document.querySelector('#win').hidden=!finale;document.querySelector('#win h2').textContent=finale?'Four cups.':s.level.mechanic==='sewer'?'All three swept into the deep works.':campaignFamily(campaign)==='cycle'?s.level.name+' — crew reunited.':lastRound()?'You escaped the arcade!':campaign==='story'?s.level.subtitle:round===0?'The door becomes a portal…':'Round cleared. Crew intact.';document.querySelector('#win p').textContent=campaignFamily(campaign)==='cycle'?(finale?'By morning, there was a path from their door to the first new light.':lastRound()?'The works are quiet. The crew is together.':`Next: ${nextLevel().name}`):lastRound()?campaign==='story'?'Three brass bodies. An unfinished archive. Real rain.':'Eleven worlds. Three Vikings. Everyone made it home.':`Next: ${nextLevel().name} — ${nextLevel().subtitle}`;document.querySelector('#next-round').textContent=lastRound()?'PLAY THE CAMPAIGN AGAIN ↻':s.level.mechanic==='sewer'?'FOLLOW THE CURRENT →':'ENTER NEXT GAME →';}}
 if(s.failed){document.querySelector('#death').hidden=false;document.querySelector('#death-reason').textContent=s.failure;}if(!started||paused||s.won||s.failed||arrival&&arrival.method.kind!=='fall'){accumulator=0;controls.discard();}document.querySelector('#timer').textContent=`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(Math.floor(elapsed%60)).padStart(2,'0')}`;document.querySelector('#mission').textContent=objective(s);updateActionLabels();updateItemAction();const nearby=nearbyInteraction(s),use=document.querySelector('[data-key=interact]');use.innerHTML='USE<small>'+ (nearby?.done?'ACTIVE ✓':'E / S')+'</small>';use.classList.toggle('available',!!nearby);document.querySelector('[data-key=secondary]').classList.toggle('available',s.active===0&&s.heroes[0].ground&&Math.abs(s.heroes[0].vx)>=130);if(now>toastUntil){document.querySelector('#toast').classList.remove('show');document.querySelector('#message-label').textContent='QUEST';}document.querySelectorAll('.hero-card').forEach((el,i)=>{updateHudBag(s.heroes[i],el);updateHeroResource(s,i,el);el.classList.toggle('dead',!!s.heroes[i].dead);el.querySelector('.hud-health').setAttribute('aria-label',s.heroes[i].hp+' health');el.querySelectorAll('.hud-health i').forEach((pip,n)=>pip.classList.toggle('spent',n>=s.heroes[i].hp));});draw();updatePortalTransit(now);requestAnimationFrame(loop);}
document.querySelector('#rounds').textContent=`${roundPosition()+1}/${campaignOrder(campaign,levels.length).length} · ${s.level.name}`;
select(s.active);
requestAnimationFrame(loop);


function updateHints(){const button=document.querySelector('#hint');button.textContent=hintsVisible?'HINTS ON':'HINTS OFF';button.setAttribute('aria-pressed',String(hintsVisible));button.setAttribute('aria-label',hintsVisible?'Hide puzzle hints':'Show puzzle hints');document.querySelector('#clue').hidden=!hintsVisible;document.body.classList.toggle('hints-hidden',!hintsVisible);canvas.dataset.hints=String(hintsVisible);if(!hintsVisible)document.querySelector('#clue').classList.remove('new-clue');}
function toggleHints(){hintsVisible=!hintsVisible;updateHints();try{localStorage.setItem('last-call-hints',hintsVisible?'on':'off');}catch{}}
document.querySelector('#hint').onclick=toggleHints;updateHints();

const chapterDialog=document.querySelector('#chapter-dialog');function showChapter(){paused=true;controls.clear();document.querySelector('#chapter-number').textContent='THE LAST EXIT · CHAPTER '+(round+1);document.querySelector('#chapter-title').textContent=s.level.name;document.querySelector('#chapter-story').replaceChildren(...s.level.story.map(line=>{const p=document.createElement('p');p.textContent=line;return p;}));chapterDialog.showModal();}document.querySelector('#chapter-continue').onclick=()=>chapterDialog.close();chapterDialog.addEventListener('close',()=>{paused=false;controls.clear();canvas.focus({preventScroll:true});});document.querySelector('#skip-story').onchange=e=>localStorage.setItem('last-call-story-cards',e.target.checked?'off':'on');document.querySelector('#skip-story').checked=localStorage.getItem('last-call-story-cards')==='off';
function loadLevel(next,index){carry=null;campaign=next;audio.setFall(campaign==='fall');levels=campaignLevels(next);round=index;started=true;menuWasPaused=false;document.body.classList.remove('at-title');document.querySelector('#start').style.display='none';if(roundDialog.open)roundDialog.close();renderCampaignChoices();reset();}
const startMenu=campaignMenu(document.querySelector('#start-picker'),{campaign,onLevel:loadLevel});
const roundMenu=campaignMenu(document.querySelector('#round-picker'),{campaign,onLevel:loadLevel});
document.querySelector('#start-picker [aria-pressed="true"]').focus({preventScroll:true});
document.body.classList.toggle('has-ladders',campaignFamily(campaign)==='cycle');

if(overloadTrial)loadLevel('fall',21);else if(trial)loadLevel('fall',lightRooms[trialRoom]);
