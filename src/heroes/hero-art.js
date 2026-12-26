import {walkFrame,heroAnimationCell,HERO_CELL,HERO_ORIGIN} from './hero-frames.js?v=orbit121';
import {loadImage,whenImageReady} from '../render/image-loader.js';
import {imagegen81} from './imagegen81-registration.js?v=trial82';
import {shieldTransform} from './hero-geometry.js?v=vikings70';
import {snapPixel} from '../render/pixel-grid.js?v=arc46';
import {drawProceduralHeroArt} from './hero-procedural.js?v=orbit116';
import {normalizeSkin,heroSkin} from './hero-skins.js?v=orbit121';

const climbs=[];
const sheets=[],locomotion=[],trial=[],native85=[],imagegen88=[],imagegen90=[];let shield,erikSwim,walkingBow,rest;
let selectedSkin='current';
export function setHeroSkin(skin){selectedSkin=normalizeSkin(skin);if(selectedSkin==='imagegen88')ensureImagegen88();if(selectedSkin==='imagegen90'){ensureImagegen90();ensureErikSwim();}}
function ensureImagegen88(){if(imagegen88.length)return;for(const name of ['erik','baleog','olaf'])imagegen88.push(load(`assets/vikings88/${name}-native.png`));}
function ensureErikSwim(){erikSwim??=load('assets/vikings173/erik-swim-native.png');}
function ensureImagegen90(){if(imagegen90.length)return;rest=load('assets/vikings173/rest.png');walkingBow=load('assets/vikings169/bow-walk.png');for(const name of ['erik','baleog','olaf']){imagegen90.push(load(`assets/vikings${name==='erik'?173:168}/${name}-native.png`));climbs.push(load(`assets/vikings172/${name}-climb.png`));}}
function ensureLoaded(){
 if(sheets.length)return;
 for(const name of ['erik','baleog','olaf'])sheets.push(load(`assets/vikings63/${name}.png`));
 for(const name of ['erik','baleog','olaf'])locomotion.push(load(`assets/vikings70/${name}.png`));
 for(const art of imagegen81)trial.push(load(art.path));
 for(const name of ['erik','baleog','olaf'])native85.push(load(`assets/vikings85-native/${name}-native.png`));
 shield=load('assets/vikings63/shield.png');
}
function load(src){
 const image=loadImage(src);
 return {image,promise:whenImageReady(image)};
}
const selectedGenerated=()=>['current','imagegen90'].includes(selectedSkin)?[...imagegen90,...climbs,...(walkingBow?[walkingBow,rest]:[]),...(selectedSkin==='imagegen90'&&erikSwim?[erikSwim]:[])]:selectedSkin==='imagegen88'?imagegen88:[];
export const heroesReady=()=>sheets.length===3&&[...sheets,...locomotion,...trial,...native85,shield,...selectedGenerated()].every(a=>a.image.complete&&a.image.naturalWidth);
export const whenHeroesReady=()=>{ensureLoaded();if(selectedSkin==='imagegen88')ensureImagegen88();if(['current','imagegen90'].includes(selectedSkin))ensureImagegen90();if(selectedSkin==='imagegen90')ensureErikSwim();return Promise.all([...sheets,...locomotion,...trial,...native85,shield,...selectedGenerated()].map(a=>a.promise));};
const brass=new Map();let shieldData;
function bronze(image){
 if(brass.has(image))return brass.get(image);
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
 const g=c.getContext('2d'),p=(g.drawImage(image,0,0),g.getImageData(0,0,c.width,c.height));
 for(let n=0;n<p.data.length;n+=4){const v=p.data[n]*.3+p.data[n+1]*.6+p.data[n+2]*.1;
  if(v>35){p.data[n]=Math.min(255,v*1.18+18);p.data[n+1]=v*.91+7;p.data[n+2]=v*.55;}}
 g.putImageData(p,0,0);brass.set(image,c);return c;
}
function drawShield(ctx,h,pose,frame){
 if(!shieldData){const c=document.createElement('canvas');c.width=14;c.height=24;const g=c.getContext('2d');g.drawImage(shield.image,0,0);shieldData=g.getImageData(0,0,14,24).data;}
 const t=shieldTransform(h,pose,frame),cos=Math.cos(t.angle),sin=Math.sin(t.angle);
 // Inverse sample the same authored shield for every orientation on the world grid.
 for(let yy=-36;yy<=36;yy+=2)for(let xx=-36;xx<=36;xx+=2){
  const u=Math.floor((cos*xx+sin*yy+t.width/2)/2),v=Math.floor((-sin*xx+cos*yy+t.height/2)/2);
  if(u<0||u>=14||v<0||v>=24)continue;const n=(v*14+u)*4;
  if(!shieldData[n+3])continue;
  ctx.fillStyle=`rgb(${shieldData[n]},${shieldData[n+1]},${shieldData[n+2]})`;
  ctx.fillRect(snapPixel(t.x+xx),snapPixel(t.y+yy),2,2);
 }
}
export function drawHeroArt(ctx,h,x,y,pose,frame,scale=1){
 h={...h,skin:heroSkin(h.skin||selectedSkin,h.id)};
 if((h.skin||selectedSkin)==='procedural'){drawProceduralHeroArt(ctx,h,x,y,pose,frame,scale);return;}
 ensureLoaded();
 if((h.skin||selectedSkin)==='imagegen88'){ensureImagegen88();if(!imagegen88.every(a=>a.image.complete&&a.image.naturalWidth))return;}
 if((h.skin||selectedSkin)==='imagegen90'){ensureImagegen90();if(!imagegen90.every(a=>a.image.complete&&a.image.naturalWidth))return;}
 if(h.id===0&&pose==='swim'&&h.skin==='imagegen90'){ensureErikSwim();if(!erikSwim.image.complete||!erikSwim.image.naturalWidth)return;}
 if(!heroesReady())return;
 let {cell,cols,sheet}=heroAnimationCell({...h,skin:h.skin||selectedSkin},pose,frame);
 const resting=sheet==='imagegen90'&&(pose==='idle'||pose==='overhead');
 if(resting)cell=2*(pose==='overhead'||h.shieldUp?3:h.id)+(frame>=2?1:0);
 const movingBow=sheet==='imagegen90'&&pose==='bow'&&h.id===1&&h.ground&&Math.abs(h.magnet?h.magV||0:h.vx||0)>7;
 if(movingBow)cell=frame*8+walkFrame(h);
 const grip=sheet==='imagegen90'&&pose==='climb'&&(h.ladderContact??{cell:frame%4+(h.id===2&&h.shieldUp?5:0)});
 if(grip){cell=grip.cell;cols=5;}
 ctx.save();ctx.translate(scale===1?snapPixel(x):x,scale===1?snapPixel(y):y);
 ctx.scale((grip?1:h.face||1)*scale,scale);ctx.imageSmoothingEnabled=false;
 if(sheet==='imagegen81'){
  const r=imagegen81[h.id].cells[cell],source=trial[h.id].image;
  ctx.drawImage(h.brass?bronze(source):source,r.sx,r.sy,r.sw,r.sh,r.dx,r.dy,r.dw,r.dh);
  // Olaf's generated front shield is already part of this frame.
  ctx.restore();return;
 }
 const source=resting?rest.image:movingBow?walkingBow.image:grip?climbs[h.id].image:sheet==='erik-swim114'?erikSwim.image:sheet==='imagegen90'?imagegen90[h.id].image:sheet==='imagegen88'?imagegen88[h.id].image:sheet==='native85'?native85[h.id].image:sheet==='locomotion'?locomotion[h.id].image:sheets[h.id].image;
 const image=h.brass?bronze(source):source;
 const generated=['imagegen88','imagegen90','erik-swim114'].includes(sheet),size=generated?80:HERO_CELL,origin=generated?{x:40,y:48}:HERO_ORIGIN;
 if(h.spriteLight)h.spriteLight(ctx,image,cell%cols*size,Math.floor(cell/cols)*size,size,size,-origin.x*2,-origin.y*2,size*2,size*2);
 else ctx.drawImage(image,cell%cols*size,Math.floor(cell/cols)*size,size,size,
  -origin.x*2,-origin.y*2,size*2,size*2);
 // The opaque shield face covers the gripping palm in front as well as overhead.
 if(h.id===2&&!['native85','imagegen88','imagegen90'].includes(sheet))drawShield(ctx,h,pose,frame);
 ctx.restore();
}

