import {loadImage} from './image-loader.js';
import {drawCycleWorld} from '../campaigns/machines/cycle-render.js?v=pub154';
import {drawStoryBackground,drawStoryWorld} from '../campaigns/story/story-render.js?v=depth146';
import {drawWorld} from './world-render.js?v=pub154';
import {drawInventoryWorld} from './inventory-render.js?v=alehall135';
import {drawParallax} from './parallax-render.js?v=zoom127';
import {platforms,W,H} from '../core/engine.js?v=pub154';
import {snapPixel} from './pixel-grid.js?v=menu95';
const image=src=>loadImage(src+'?v=menu95');
// Native copper returns, 24×23 (48×46 world). The outer uprights align
// with columns 0..3 and 20..23 of platform56. Both palms have purchase at
// 19 and 6 native pixels above the landing. Leave the walk-off clear.
const returnRows=[
 '..####..',
 '.#hhha#.',
 '#hapbah#',
 '#ha##ba#',
 '#ah#.#a#',
 ...Array(14).fill('#ah#.#b#'),
 '#ah##ba#',
 '#ahhaab#',
 '#ahbbpb#',
 '#ah#####'
];
let grips;
function railEnds(){
 if(grips)return grips;
 const c=document.createElement('canvas');
 c.width=24;c.height=returnRows.length;
 const g=c.getContext('2d');
 const colors={'#':'#09162e',b:'#603522',a:'#905132',h:'#f39057',p:'#ffcd82'};
 returnRows.forEach((row,y)=>{
  for(let x=0;x<row.length;x++){
   if(row[x]==='.')continue;
   g.fillStyle=colors[row[x]];
   g.fillRect(x,y,1,1);
   // Mirror the bend, but keep the shaft highlight on the same side
   // as the rung tile below it. Only the inner return closes at the base.
   if(y>=4&&(x===1||x===2))g.fillStyle=x===1?'#f18c54':'#945233';
   g.fillRect(23-x,y,1,1);
  }
 });
 return grips=c;
}
function drawRailEnds(ctx,ladders){
 for(const l of ladders){
  if(l.entry||l.bottom<=l.top)continue;
  const x=snapPixel(l.x),y=snapPixel(l.top);
  // A second flight can occupy one side of the same landing.
  for(const side of [-1,1]){
   const blocked=ladders.some(other=>other!==l&&other.bottom===l.top&&
    Math.abs(other.x-(l.x+side*16))<32);
   if(blocked)continue;
   const u=side<0?0:16,left=x+side*16-8;
   if(l.wallMount){
    // Shallow bolted hooks on the winding assembly, no walk-off here.
    ctx.drawImage(railEnds(),u,0,8,6,left,y-12,16,12);
    ctx.drawImage(railEnds(),u,19,8,4,left,y,16,8);
   }else ctx.drawImage(railEnds(),u,0,8,23,left,y-46,16,46);
  }
 }
}
const art=image('assets/pixel/arcade-pub.png'),arcade=Array.from({length:5},(_,i)=>image('assets/pixel/arcade-background-'+(i+1)+'.png'));
const inventory=Array.from({length:3},(_,i)=>image('assets/pixel/inventory-background-'+(i+1)+'.png'));
const vertical=[9,10].map(i=>image('assets/pixel/depth-near-'+i+'.png')),scenery=image('assets/pixel/parallax-scenes.png');
// Both the live game and its static level cards use this exact scene renderer.
export function drawScene(ctx,s,camera,view,text=()=>{}){
 const box=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(snapPixel(x),snapPixel(y),snapPixel(w),snapPixel(h));};
 if(s.campaign==='cycle'){const cycleArt=drawCycleWorld(ctx,s,camera,view,text);
  drawRailEnds(ctx,s.level.ladders||[]);
  return{cycleArt,ready:cycleArt.ready};}
 if(s.campaign==='story'){const storyBackground=drawStoryBackground(ctx,s,camera,view);drawStoryWorld(ctx,s,text,box);return{storyBackground,ready:storyBackground.ready&&storyBackground.middle.ready};}
 const background=s.round>=9?vertical[s.round-9]:s.round>=6?inventory[s.round-6]:s.round>0?arcade[s.round-1]:art;
 box('#151b27',Math.min(camera.x,0),0,Math.max(W,view.width),790);
 const metadata={ready:false};
 if(background.complete&&background.naturalWidth){
  const parallax=drawParallax(ctx,background,scenery,s.round,camera,view,{time:s.time});
  metadata.parallax=parallax.layers;metadata.backgroundEffects={ready:parallax.effectsReady,poses:parallax.effects};
  metadata.background={round:s.round,source:background.src,crop:parallax.crop,width:Math.max(1440,view.width),height:790};
  metadata.ready=parallax.layers.every(l=>l.ready)&&parallax.effectsReady;
 }
 if(s.round===0)box('#10142466',0,0,W,H);
 drawWorld(ctx,s,platforms,text,box);if(s.round<6)drawInventoryWorld(ctx,s,text,box);
 return metadata;
}
