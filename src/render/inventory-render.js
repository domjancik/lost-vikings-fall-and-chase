import {loadImage} from './image-loader.js';
import {drawMachine,drawSafeDoor} from './machine-render.js?v=arc46';
import {itemTypes} from '../core/inventory.js?v=alehall135';
import {snapPixel,animationTime} from './pixel-grid.js?v=arc46';
const image=loadImage('assets/pixel/inventory-sprites.png?v=pipeline44'),cells=[];image.onload=()=>{const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const g=c.getContext('2d');g.drawImage(image,0,0);const data=g.getImageData(0,0,c.width,c.height).data;for(let n=0;n<16;n++){const x0=n%4*c.width/4,y0=Math.floor(n/4)*c.height/4;let l=x0+c.width/4,r=x0,t=y0+c.height/4,b=y0;for(let y=y0;y<y0+c.height/4;y++)for(let x=x0;x<x0+c.width/4;x++)if(data[(y*c.width+x)*4+3]>30){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}cells[n]={x:l,y:t,w:r-l+1,h:b-t+1};}};
const pressureCell=loadImage('assets/freight109/cell-native.png?v=freight109');
const shoes=loadImage('assets/shoes124/icon-native.png?v=shoes124');
const hallKey=loadImage('assets/alehall135/key-icon.png');
const sewerItems=loadImage('assets/sewer125/icons-native.png?v=sewer125');
const badges=loadImage('assets/echo/kit.png');
export function drawItemSprite(ctx,n,x,y,w=32,h=32){
 if(n>=21&&n<=24){
  if(!badges.naturalWidth)return false;
  ctx.drawImage(badges,(n-21)*w,({12:192,14:204,40:218})[w],w,h,Math.round(x-w/2),Math.round(y-h),w,h);return true;
 }
 if(n===20){if(!hallKey.complete||!hallKey.naturalWidth)return false;const size=Math.max(1,Math.floor(Math.min(w,h)));ctx.drawImage(hallKey,Math.round(x-size/2),Math.round(y-size),size,size);return true;}if(n>=17&&n<=19){if(!sewerItems.complete||!sewerItems.naturalWidth)return false;const size=Math.max(1,Math.floor(Math.min(w,h)));ctx.drawImage(sewerItems,(n-17)*16,0,16,16,Math.round(x-size/2),Math.round(y-size),size,size);return true;}if(n===16){if(!shoes.complete||!shoes.naturalWidth)return false;const size=Math.max(1,Math.floor(Math.min(w,h)));ctx.drawImage(shoes,Math.round(x-size/2),Math.round(y-size),size,size);return true;}if(n===15){if(!pressureCell.complete||!pressureCell.naturalWidth)return false;const scale=Math.max(1,Math.floor(Math.min(w/8,h/12))),ww=8*scale,hh=12*scale;ctx.drawImage(pressureCell,Math.round(x-ww/2),Math.round(y-hh),ww,hh);return true;}const c=cells[n];if(!c)return false;ctx.drawImage(image,c.x,c.y,c.w,c.h,snapPixel(x-w/2),snapPixel(y-h),snapPixel(w),snapPixel(h));return true;}
export function drawInventoryWorld(ctx,s,text,box){const g=s.machine,c=s.level.accent,t=animationTime(s.time),status=text.status||text,clue=text.clue||text;
 for(const i of s.items){drawItemSprite(ctx,i.locked?14:itemTypes[i.type].icon,i.x,i.y+44,i.locked?44:30,i.locked?44:30);status(i.locked?'CONTAINER':itemTypes[i.type].name.toUpperCase(),i.x,i.y-10,c,10);}
 for(const b of s.bombs){drawItemSprite(ctx,10,b.x,b.y+12,26,26);status(b.fuse.toFixed(1)+'s',b.x,b.y-24,'#ffbc78',12);}
 if(s.blast&&s.time-s.blast.time<.5){const age=s.time-s.blast.time;ctx.strokeStyle=age<.12?'#fff8b2':'#ff8d55';ctx.lineWidth=6;ctx.beginPath();ctx.arc(snapPixel(s.blast.x),snapPixel(s.blast.y),snapPixel(10+age*190),0,Math.PI*2);ctx.stroke();status('BOOM',s.blast.x,s.blast.y-30,'#ffe8b0',20);}
 if(s.round===6){if(g.oven){for(let i=0;i<4;i++){const yy=475-((t*35+i*17)%60);box('#ead1a0',990+(i%2)*12,yy,4,4);}box('#252020',958,486,84,8);box('#ffc679',960,488,80*Math.min(g.cook/3,1),4);}if(!drawMachine(ctx,s,'bowl',620,624,108,108))drawItemSprite(ctx,12,620,610,86,52);status('MIX · '+g.ingredients.length+'/2',620,535,c,12);if(!drawMachine(ctx,s,'oven',1000,612,146,146))drawItemSprite(ctx,13,1000,610,112,126);status('OVEN · '+['OFF','WARM','HOT'][g.ovenMode],1000,470,c,12);if(g.oven||g.baked)status(g.baked?'DING!':Math.round(g.cook/3*100)+'%',1000,450,'#fff5bc',12);box('#1c262c',1200,540,38,70);drawItemSprite(ctx,3,1218,576,22,22);text(s.power?'TICKET ACCEPTED':'USE TICKET',1218,520,c,11);}
 if(s.round===7){drawItemSprite(ctx,9,630,610,90,90);if(g.lens)drawItemSprite(ctx,itemTypes[g.lens].icon,650,565,28,28);status((g.lamp?'UV ON':'UV OFF')+' · '+(g.angle?'HIGH':'LOW'),630,500,c,11);clue('SUNSET ABOVE · OCEAN BELOW',880,190,c,13);
  for(const [x,y,color,on,name] of [[780,330,'#ff837e',g.sunset,'SUNSET'],[1170,580,'#8ea9ff',g.ocean,'OCEAN']]){drawItemSprite(ctx,color==='#ff837e'?7:8,x,y+25,40,40);status(name+(on?' ✓':''),x,y-30,color,11);}
  if(g.lamp&&g.lens){ctx.strokeStyle=g.lens==='red'?'#ff847f':'#7da3ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(650,555);ctx.lineTo(g.lens==='red'?780:1170,g.angle?330:580);ctx.stroke();}
  if(!g.motor){text('SWINGING GLASS · DANGER',870,285,'#ffb48b',10);ctx.strokeStyle='#726b88';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(870,320);ctx.lineTo(snapPixel(g.bladeX||870),snapPixel(g.bladeY||525));ctx.stroke();drawItemSprite(ctx,7,g.bladeX||870,(g.bladeY||525)+22,44,44);}drawItemSprite(ctx,14,930,610,34,50);text(g.motor?'MOTOR CUT':'SWORD · MOTOR',930,530,c,11);
 }
 if(s.round===8){drawItemSprite(ctx,10,520,610,54,60);text('USE · BOMB DISPENSER',520,528,c,11);if(!g.gate){drawItemSprite(ctx,14,834,610,48,100);text('BLAST GATE',834,490,c,11);}drawSafeDoor(ctx,s,(...args)=>drawItemSprite(ctx,...args));text(g.safe?'SAFE OPEN':'BLAST SAFE',970,290,c,11);drawItemSprite(ctx,11,1260,610,40,64);text(s.power?'UNLOCKED':'USE NEON KEY',1260,526,c,11);}
 if(s.round>=6){for(const wall of s.round===6?[{x:1240,on:!s.power}]:s.round===7?[{x:700,on:!g.sunset},{x:1100,on:!g.ocean}]:[]){if(wall.on){for(let y=200;y<610;y+=32)box(c+'99',wall.x,y,24,24);}}status(s.power?'EXIT · ALL THREE':'EXIT LOCKED',s.level.exit.x,472,c,12);ctx.strokeStyle=s.power?'#bfff8c':'#897787';ctx.lineWidth=6;ctx.strokeRect(1305,500,70,110);}
}
