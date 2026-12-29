import {headland,worksReady} from '../../render/headland.js';
import {drawWorldSprite,nativeComposite} from '../../render/sprite-light.js';
import {drawHeat} from '../../render/heat.js';
import {loadImage} from '../../render/image-loader.js';
import {drawDepthMidground,drawDepthWallFaces,depthReady} from '../../render/depth-render94.js?v=depth146';
import {railPoint,BALL_RADIUS,laserPhase,momentumLiftPlacement} from './campaign.js?v=momentum72';
import {createAtlas} from '../../render/sprite-atlas.js?v=fan66';
import {worldVisibility} from '../../render/world-visibility.js';
import {drawTerrainSurface} from '../../render/terrain-render.js?v=depth146';
import {drawConnection,drawConnectionTile,connectionsReady} from '../../render/connection-render.js?v=connections53';
import {snapPixel} from '../../render/pixel-grid.js?v=arc46';
import {backdropY} from '../../render/vertical-parallax.js?v=vertical65';
const relay=createAtlas('assets/momentum68/relay.png',4,4),hazards=createAtlas('assets/momentum68/hazards.png',4,4),gate=createAtlas('assets/gate61/gate.png',1,1);
const rollingBall=createAtlas('assets/momentum72/ball.png',8,8);
const furnace=createAtlas('assets/momentum68/furnace.png',4,1),bumper=createAtlas('assets/momentum68/bumper.png',4,1);
const load=src=>loadImage(src);
const scene=load('assets/momentum68/scene.png'),tiles=load('assets/momentum68/tiles.png'),arm=load('assets/momentum68/arm.png'),ladder=load('assets/platform56/ladder.png'),lift=load('assets/refraction62/lift.png');
let dimScene;
function scenery(){
 if(!dimScene){
  dimScene=document.createElement('canvas');
  dimScene.width=scene.naturalWidth;dimScene.height=scene.naturalHeight;
  const g=dimScene.getContext('2d');
  g.filter='brightness(.62)';
  g.drawImage(scene,0,0);
 }
 return dimScene;
}
const armFrames=new Map();
const railImage=load('assets/connections53/connections.png'),railCache=new Map();
function curvedRail(branch){
 if(railCache.has(branch))return railCache.get(branch);if(!railImage.complete||!railImage.naturalWidth)return null;
 // Keep the original raster origin. Translating a rotated rail before
 // sampling changes a handful of edge texels on some Canvas backends.
 const rail=nativeComposite(1700,640,part=>{
  for(let p=branch==='upper'?480:1000;p<=(branch==='upper'?1800:1500);p+=8){
   const r=railPoint(p,branch);
   // The broad rail starts three pixels above its centre. Allow one
   // pixel for the rim, which ends at row 58 in the 64px sphere cell.
   part(railImage,0,48,16,16,Math.round(p/2),Math.round(r.y/2)+2,Math.atan(r.slope));
  }
 });
 railCache.set(branch,rail);return rail;
}
function laser(ctx,phase,time){
 if(phase==='charge'){ctx.fillStyle='#a97437';ctx.fillRect(2158,242,4,266);return}
 if(phase!=='live')return;
 // Runs start on the same 2-unit rows as the original beam.
 const offset=Math.floor((242+time*120)/2);
 for(let row=0;row<133;){
  const n=Math.min(5-(offset+row)%5,133-row);
  ctx.fillStyle=Math.floor((offset+row)/5)%2?'#fff3bd':'#f55b4d';
  ctx.fillRect(2156,242+2*row,8,2*n);
  row+=n;
 }
}
function paddle(angle){const deg=Math.round(angle*180/Math.PI);if(armFrames.has(deg))return armFrames.get(deg);const angleRad=deg*Math.PI/180;
 const c=nativeComposite(192,192,part=>part(arm,0,0,96,64,96-32*Math.cos(angleRad)-6*Math.sin(angleRad),96-32*Math.sin(angleRad)+6*Math.cos(angleRad),angleRad));
 armFrames.set(deg,c);return c;}
export function drawMomentumWorld(ctx,s,camera,viewport){
 const visible=worldVisibility(ctx);
 const g=s.machine,b=g.ball,surfaces=[...s.level.floors,...s.level.platforms],contacts=[];
 ctx.fillStyle='#142a31';ctx.fillRect(camera.x,camera.y,viewport.width,viewport.height);
 const background={x:snapPixel(camera.x*.78),y:backdropY(camera.y,0),width:1536,height:1024,verticalSpeed:.22};
 if(scene.complete&&scene.naturalWidth){for(let x=background.x-1536;x<camera.x+viewport.width;x+=1536)if(visible(x,background.y,1536,1024))ctx.drawImage(scenery(),x,background.y,1536,1024);}
 const decor=drawDepthMidground(ctx,s);
 // Piers always connect deck undersides to a real lower footing.
 for(const p of s.level.platforms)for(const x of [p.x+18,p.x+p.w-26]){const f=surfaces.filter(f=>f.y>p.y&&x>=f.x&&x<=f.x+f.w).sort((a,b)=>a.y-b.y)[0];if(f)drawConnection(ctx,[[x,p.y+22],[x,f.y]],'rail',{visible});}
 // Seat the posts behind the rail centreline, including on steep slopes.
 for(const p of [600,800,1040,1300,1550,1780])drawConnection(ctx,[[p,railPoint(p,'upper').y+4],[p,1120]],'rail',{visible});
 for(const branch of ['upper','lower']){const rail=curvedRail(branch);if(rail){ctx.save();ctx.filter=branch===b.branch&&b.mode!=='cradle'?'brightness(1.4)':'brightness(.7)';drawWorldSprite(ctx,rail,0,0,3400,1280);ctx.restore();}}
 drawConnection(ctx,[[680,1120],[680,664],[480,664]],'rail',{visible});drawConnection(ctx,[[520,1100],[1520,1100]],'rail',{visible});
 for(const p of s.level.floors)drawTerrainSurface(ctx,p,160,5,visible);
 for(const p of s.level.platforms)drawTerrainSurface(ctx,p,24,5,visible);
 drawDepthWallFaces(ctx,s);
 if(ladder.complete&&ladder.naturalWidth)for(const l of s.level.ladders)if(visible(l.x-24,l.top,48,l.bottom-l.top))for(let y=l.top;y<l.bottom;y+=26){const h=Math.min(26,l.bottom-y);drawWorldSprite(ctx,ladder,0,0,24,h/2,snapPixel(l.x-24),snapPixel(y),48,snapPixel(h));}
 if(tiles.complete&&tiles.naturalWidth)for(const t of g.tiles){const n=t.t===0?0:t.t<.45?1:t.t<.9?2:3;drawWorldSprite(ctx,tiles,n*40,0,40,32,t.x,snapPixel(t.y+(t.t<.9?Math.min(2,t.t*2):t.drop)),80,64);}
 // The striker's spring pedestal rests on a connected service post.
 drawConnection(ctx,[[1030,1034],[1030,1120]],'rail',{visible});relay.draw(ctx,12,966,906,128,128);
 if(visible(838,740,384,384)&&arm.complete&&arm.naturalWidth)drawWorldSprite(ctx,paddle(g.guide*.62),838,740,384,384);
 drawConnection(ctx,[[1030,932],[1070,932],[1070,970],[1000,970]],'cable',{time:s.time,visible});
 drawConnectionTile(ctx,g.guide>.55?31:30,1000,970);
 for(const [x,y,on]of [[330,720,b.mode==='return'||g.returnPending],[1350,1120,b.mode==='return'||g.returnPending],[2580,508,g.safety]])relay.draw(ctx,on?15:14,x-64,y-128,128,128);
 rollingBall.draw(ctx,((Math.round(b.angle/(Math.PI*2)*64)%64)+64)%64,snapPixel(b.x)-64,snapPixel(b.y)-64,128,128);
 contacts.push({name:'sphere',radius:BALL_RADIUS,center:[b.x,b.y],rail:[b.p,railPoint(b.p,b.branch).y],mode:b.mode,riders:s.heroes.filter(h=>h.support==='momentum-ball').map(h=>({id:h.id,x:h.x,feet:h.y+44}))});
 const phase=g.safety?'safe':g.highReached?laserPhase(g.clock):'off',emitterFrame=phase==='safe'?11:phase==='live'?10:phase==='charge'?9:8;
 drawConnection(ctx,[[2100,176],[2240,176],[2240,1120]],'rail',{visible});hazards.draw(ctx,emitterFrame,2088,176,128,128);
 laser(ctx,phase,s.time);
 const fireTime=g.fireClock%2.8,dragonFrame=g.safety||!g.highReached||g.fireClock<2.2?4:fireTime>2.2?5:fireTime<.15?7:fireTime<.4?6:4;
 if(dragonFrame>=6)drawHeat(ctx,s.time,2416,462,42,60);
 furnace.draw(ctx,dragonFrame-4,2392,364,144,144);
 contacts.push({name:'furnace',bottom:508,surface:508,mouth:[2428,454]});
 const bumperFrame=s.time-g.bumperAt<.1?1:s.time-g.bumperAt<.24?2:0;bumper.draw(ctx,bumperFrame,1928,380,160,128);
 for(const [end,floor,branch]of [[1500,1120,'lower'],[1800,720,'upper']]){
  const active=b.branch===branch&&b.mode==='caught',age=s.time-(b.caughtAt??-10),frame=active&&age<.12?1:active&&age<.26?2:0;
  ctx.save();ctx.translate(end+BALL_RADIUS+92,floor-128);ctx.scale(-1,1);bumper.draw(ctx,frame,0,0,160,128);ctx.restore();
  if(floor<1120)drawConnection(ctx,[[end+BALL_RADIUS+56,floor],[end+BALL_RADIUS+56,1120]],'rail',{visible});
 }
 for(const p of s.shots)if(p.kind==='fire'){drawHeat(ctx,s.time,p.x,p.y+8,44,52);const n=Math.floor(s.time*12)%4;ctx.save();if(p.v>0){ctx.translate(snapPixel(p.x),snapPixel(p.y));ctx.scale(-1,1);hazards.draw(ctx,n,-44,-70,128,128);}else hazards.draw(ctx,n,p.x-44,p.y-70,128,128);ctx.restore();}
 if(lift.complete&&lift.naturalWidth){const c=g.carrier,p=momentumLiftPlacement(c),y=snapPixel(p.y);for(const [sx,sw,dx,dw]of [[0,16,0,32],[16,32,32,64],[16,26,96,52],[48,16,148,32]])drawWorldSprite(ctx,lift,sx,0,sw,64,c.x+dx,y,dw,128);}
 drawConnection(ctx,[[2940,1120],[2940,220],[3060,220],[3060,1120]],'rail',{visible});
 headland(ctx,s);
 return {decor,ready:worksReady()&&depthReady()&&connectionsReady()&&[rollingBall.image,relay.image,hazards.image,furnace.image,bumper.image,gate.image,scene,tiles,arm,ladder,lift].every(i=>i.complete&&i.naturalWidth),background,contacts,guide:g.guide,laser:phase,ball:{...b},fireballs:s.shots.filter(p=>p.kind==='fire').map(p=>({x:p.x,y:p.y,age:p.age})),lift:{x:g.carrier.x,y:g.carrier.y}};
}
