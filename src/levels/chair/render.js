import {drawHeat} from '../../render/heat.js';
import {atChair,dropped,detail} from './cup.js';
import {printFront} from '../nursery/field-optics.js';
import {filament} from '../../render/spark-optics.js';
import {east,lowerGap,upperGap,pressY,coilX,relayPhase,treadY,jackJob,clampJob,clampX} from './campaign.js';
import {bench,discarded,passage,drink,homeWords,homeReady} from './home.js';
import {glaze,maker} from './glass.js';
import {horizon,farWorld,changedWorld,passingGlass,lensReady} from './dawn.js';
import {drawProjectile} from '../../render/environment-animation.js';
import {sentries,caughtShot} from './volley.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawConnection,connectionsReady} from '../../render/connection-render.js';
import {cool,glassWell,station,fieldBackdrop,fuseArt,fuseText,bus,contact,stamp,fittings,workshopReady,ladder,mid,brick,floor,fitting,glow,dot} from '../nightshift/render.js';
import {waiting,homeOffset,homeAt,takeAt,setDownAt,contour,pressX,inlet,junction,blade,atSwitch,atInlet,brake,seat,dockY,ease,near,chamber,selector,gap,line,socket,wireReach,fallTime,fallenFeed,replacementLength,feedStart,span,ground} from './campaign.js';

const [sky,kit,actor,orb]=['dawn','machine','crew','orbs'].map(n=>loadImage('assets/chair/'+n+'.png'));
const parts=[[19,5,90,117],[138,5,110,118],[271,0,99,121],[394,12,109,106],[23,133,82,116],[130,148,124,94],[266,136,108,108],[385,169,125,53],[26,261,77,117],[130,262,124,114],[260,292,120,51],[390,256,116,119]];
const people=[[4,8,24,22],[38,9,20,21],[67,8,26,22],[104,6,16,24],[6,37,20,25],[39,37,18,25],[72,37,16,25],[103,37,18,25],[6,72,20,22],[34,79,27,15],[71,69,18,25],[104,69,16,25],[5,99,19,28],[32,105,32,21]];
const stride=[4,5,6,7,10,11];
function put(c,image,[u,v,w,h],x,y){c.drawImage(image,u,v,w,h,q(x-w),q(y-2*h),2*w,2*h)}
const part=(c,i,x,y)=>put(c,kit,parts[i],x,y);
const small=(c,i,x,y)=>put(c,actor,people[i+8],x,y);
const person=(c,i,x,y)=>put(c,actor,people[i],x,y);
function rail(c,x,a,b){if(b>a)drawConnection(c,[[x,q(a)],[x,q(b)]],'rail')}
function planes(c,s,cam,view){
 const m=s.machine,t=s.time,cx=cam.x+view.width/2,cy=cam.y+view.height/2;
 const dawn=m.phase==='dawn'?ease(m.age/4):0;
 function layer(image,x,y){
  for(let i=-1;i<=1;i++){
   c.save();c.translate(q(x+1920*i),q(y));if(i)c.scale(-1,1);
   if(i)c.translate(-1920,0);
   c.drawImage(image,0,0,1920,2*image.naturalHeight);c.restore();
  }
 }
 const skyEnd=horizon(cam,view);
 const sx=q((cx-960+(2420-cx)*.16)*(1-dawn)+skyEnd.x*dawn);
 const sy=q((cy-630+(740-cy)*.16)*(1-dawn)+skyEnd.y*dawn);
 layer(sky,sx,sy);
 if(dawn)farWorld(c,sky,sx,sy,cam,view,m.skyTime??m.age);
 c.fillStyle='rgba(10,16,44,'+(.69*(1-dawn))+')';c.fillRect(cam.x,cam.y,view.width,view.height);
 layer(mid,cx-960+(1580-cx)*.38,846+(cy-1080)*.48);
 if(dawn<1){
  c.save();c.globalAlpha=1-dawn;
  for(let i=0;i<230;i++){
   const y=(i*373+(t%7)*420)%1470;
   c.fillStyle='#9ceaff65';c.fillRect(q((i*1277+Math.sin(i*3)*76)%2960-y*.08),q(y),2,14);
  }
  c.restore();
 }
 if(dawn)changedWorld(c,sky,cam,view,m.skyTime??m.age);
}
function post(c,x,top,y){
 c.save();c.beginPath();c.rect(x-80,top,160,y-top);c.clip();
 for(let v=y-144;v>top;v-=80)c.drawImage(kit,55,303,19,40,x-18,v-80,38,80);
 part(c,8,x,y);c.restore();
}
// Both guards have jobs before the knock. Their last working positions
// are also the departure points of their flight to the chamber.
function job(i,t){
 return i?[1274+8*Math.cos(3*t),1128+4*Math.sin(t*5)]:[300+44*Math.sin(t*2),1124+8*Math.cos(t*4)];
}
function workbench(c,s){
 const t=s.time,m=s.machine;
 const work=t;
 const x=1242;
 // The cup and handle are separate native pieces on the table.
 c.save();c.beginPath();c.rect(x-126,1198,252,102);c.clip();
 part(c,5,x,1300);c.restore();
 if(m.phase!=='welcome')return;
 const y=1198;
 const j=q(6*Math.sin(work*3.1));
 put(c,actor,[102,103,15,19],x,y);
 put(c,actor,[117,107,8,13],x+22,y-4+j);
 const [u,v]=job(1,work);
 glow(c,x+18,y-20,38,'#ffb43070');
 for(let i=0;i<9;i++){
  const a=(i/9+t*2)%1;
  dot(c,u+(x+20-u)*a,v+30+(y-50+j-v)*a,2,i%2?'#ffc32a':'#fffcc0');
 }
}
// All dimensions are native. Cut the long straight courses between
// the carved crest, armrests and feet to lower the back without scaling it.
function impossibleTankard(c,x,y){
 // A handle for every hand and an extra-deep barrel.
 for(let j=0;j<5;j++){
  const top=y-38-j*24;
  put(c,actor,[102,107,15,12],x,top+24);
  for(const d of [-1,1]){
   c.save();c.translate(x,top+24);c.scale(d,1);
   put(c,actor,[117,107,8,13],22,0);c.restore();
  }
 }
 put(c,actor,[102,103,15,4],x,y-134);
 put(c,actor,[102,119,15,3],x,y);
 put(c,actor,[102,112,15,8],x,y-4);
}
function springSeat(c,x,y){
 for(const d of [-1,1])put(c,actor,[72,102,16,20],x+18*d,y);
 bench(c,x,y-38);small(c,4,x,y-64);
}
const projects=[
 [164,232,(c,x,y)=>part(c,4,x,y)],
 [164,190,(c,x,y)=>{
  put(c,kit,[23,133,82,28],x,y-134);
  put(c,kit,[23,182,82,67],x,y);
 }],
 [38,56,(c,x,y)=>small(c,4,x,y)],
 [64,42,(c,x,y)=>small(c,5,x,y)],
 [248,188,(c,x,y)=>part(c,5,x,y)],
 [100,56,(c,x,y)=>{for(const d of [-1,1])small(c,4,x+30*d,y)}],
 [120,26,bench],
 [60,142,impossibleTankard],
 [120,120,springSeat]
];
const benches=[
 [538,1300,5.6,[0,1,2,5,6]],
 [2298,1300,7.3,[7,4,8,1]],
 [752,950,4.8,[7,8,5,2]]
];
// The release timestamp survives phase changes. Keep each unfinished piece
// exactly as Knut left it, even when the party waits before heading out.
function revisions(c,s,crew){
 const m=s.machine,clock=m.releaseTime??s.time;
 const released=s.machine.releaseTime!=null;
 if(s.machine.phase==='dawn'&&!released)return;
 for(const [x,y,period,order] of benches){
  const start=x===752?m.jackAt:x===2298?m.clampAt:null;
  // Leave the interrupted project exactly as it stood at dispatch.
  const t=start??clock;
  const cycle=t/period,phase=cycle%1;
  const project=order[Math.floor(cycle)%order.length];
  const [width,height,paint]=projects[project];
  const f=ease(phase/.32)-ease((phase-.73)/.27);
  const h=q(height*f),edge=y-h;
  if(h){
   c.save();c.beginPath();c.rect(x-width/2,edge,width,h);c.clip();
   paint(c,x,y);c.restore();
   // Only the fully printed table has an exposed candle.
   if(project===4&&h===height)drawHeat(c,s.time,x,y-154,16,48);
  }
  const working=!released&&h>0&&h<height;
  const u=x+Math.min(54,width*.39)*Math.sin(t*3+x);
  const hover=edge-34-16*ease((phase-.32)/.14)*ease((.73-phase)/.14);
  if(start!=null){
   crew.push({jack:x===752,u,hover,park:x===752?716:x+90,deck:y});
   continue;
  }
  // Fold the tools, clear the work, then settle on the floor or gallery.
  const age=s.time-t,slide=ease(age/.55),land=ease((age-.22)/.65);
  const park=x===752?716:x+90;
  maker(c,u+(park-u)*slide,hover+(y-24-hover)*land,10,t,working);
  if(!working)continue;
  printFront(c,x,edge,width,t);
  glow(c,u,edge,24,'#ffd82e42');
  for(let j=0;j<3;j++){
   const a=(t*2+j/3)%1;
   dot(c,u+(j-1)*16*a,edge-16*a,1,j%2?'#9fefff92':'#ffce65ac');
  }
 }
}
// A cabinet of discarded trials in the fixed workshop plane. Compose
// once at one pixel per atlas pixel, then recess behind the iron posts.
let heap;
export function castoffs(c){
 // Leave space for rotated corners on both sides. Only the floor crops the heap.
 const pad=160;
 if(!heap){
  heap=document.createElement('canvas');heap.width=424+pad;heap.height=282;
  const g=heap.getContext('2d');g.imageSmoothingEnabled=false;
  g.scale(.5,.5);g.translate(pad,0);
  const place=(n,x,y,angle)=>{
   g.save();g.translate(x,y);g.rotate(angle);
   if(n>=14)discarded(g,n-14);
   else if(n<0)small(g,-n,0,0);
   else if(n===5)put(g,kit,[130,168,124,74],0,0); // unlit rejects
   else if(n===12)bench(g,0,0);
   else if(n===13)put(g,actor,[102,103,23,19],0,0);
   else part(g,n,0,0);
   g.restore();
  };
  // Tall pieces lean into the centre. Bury their feet in the next row.
  for(const row of [
   [[4,300,450,-.7],[6,448,369,-.23],[4,524,298,.33],[5,552,360,.91],[3,365,312,-.57]],
   [[7,178,456,-.28],[4,284,520,.56],[10,404,382,.33],[5,490,495,-.2],[6,618,478,.57],[4,670,502,1.02]],
   [[3,170,590,-.43],[6,312,598,.2],[7,470,558,-.07],[4,598,604,-.7],[5,662,630,.22],[7,760,552,.26]],
   [[7,106,580,-.17],[10,302,524,.2],[3,470,646,.42],[7,675,614,-.21]]
  ])for(const p of row)place(...p);
  // Small edits accumulate on ledges among larger failures.
  for(const [x,y,n] of [[64,528,5],[194,442,6],[304,382,8],[410,298,6],[514,394,7],[620,426,6],[746,508,5],[410,522,8]]){
   for(let j=0;j<n;j++){
    const a=j*2.4;
    place([13,-4,-5,12,13][j%5],x+Math.cos(a)*42,y-10*j,Math.sin(a+x)*1.25);
   }
  }
  // Larger recognizable failures interrupt the small brass hardware.
  for(const p of [
   [16,422,226,-.54],[14,394,196,-.24],[15,450,176,.33],
   [-4,365,166,-.3],[17,485,160,-.25],[14,580,280,.64],
   [18,628,344,-.32],[16,184,404,-.55],[14,244,322,-.44],
   [17,160,333,-.28],[15,134,384,-.42],[14,364,450,.25],
   [16,556,490,-.4],[15,506,470,-.37],[14,686,494,.33],
   [-4,620,426,-.31],[17,754,524,.22],[14,292,560,.02]
  ])place(...p);
  g.globalCompositeOperation='source-atop';
  const shade=g.createLinearGradient(0,0,0,564);
  shade.addColorStop(0,'#14142b69');shade.addColorStop(1,'#0a12289d');
  g.fillStyle=shade;g.fillRect(-pad,0,heap.width*2,564);
  const shadow=g.createLinearGradient(274,0,414,0);
  shadow.addColorStop(0,'#060b1c00');shadow.addColorStop(.5,'#060b1cdb');shadow.addColorStop(1,'#060b1c00');
  g.fillStyle=shadow;g.fillRect(274,214,140,350);
 }
 c.drawImage(heap,494-pad,736,heap.width*2,heap.height*2);
}
// Remap the coals' own value ramp. Never recolour stone, grate or trim.
const flames=[];
function firePalette(index){
 if(!index)return kit;
 if(flames[index])return flames[index];
 const sheet=document.createElement('canvas');sheet.width=60;sheet.height=54;
 const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
 g.drawImage(kit,162,310,60,54,0,0,60,54);
 const pixels=g.getImageData(0,0,60,54),d=pixels.data;
 for(let j=0;j<d.length;j+=4){
  const r=d[j],v=d[j+1],b=d[j+2];
  // The grate crosses the coals. Only transform hot pixels underneath it.
  if(j>=32*60*4&&(r<112||r<b*2||r<1.06*v&&b>95))continue;
  const colors=[[0,0,0],[v+b*.18,b+r*.19,r],[b,r,v],[b+v*.28,v*.6+r*.32,r]];
  [d[j],d[j+1],d[j+2]]=colors[index];
 }
 g.putImageData(pixels,0,0);flames[index]=sheet;
 return sheet;
}
function rime(c,f,t){
 // Faceted spears grow from behind the grate. Shorter icicles hang
 // from the lintel. The two fronts meet as the fire freezes solid.
 for(const [x,h,lean] of [[274,34,-6],[322,42,10],[292,54,-8],[306,48,8],[284,28,-4],[314,22,6]]){
  const height=q(f*h);
  for(let j=0;j<height;j+=2){
   const k=j/height,w=2+q(Math.min(9,(1-k)*17)),u=x+q(lean*k),y=1242-j;
   c.fillStyle='#0d3771';c.fillRect(u-w,y,w*2,2);
   c.fillStyle=j<height*.45?'#419eda':'#81edff';c.fillRect(u-w,y,w,2);
   c.fillStyle='#ffffff';c.fillRect(u-w,y,2,2);
   if(j>height*.7)c.fillRect(u,y,2,2);
  }
 }
 for(let i=0;i<9;i++){
  const h=q(f*(10+10*Math.cos(i*7.9)+8)),x=248+i*12;
  for(let j=0;j<h;j+=2){
   const w=2+q((1-j/h)*4);
   c.fillStyle='#4289bf';c.fillRect(x-w,1154+j,w*2,2);
   c.fillStyle='#c0ffff';c.fillRect(x-w,1154+j,2,2);
  }
 }
 for(let j=0;j<10*f;j++)dot(c,258+9*j,1152+((t*33+j*29)%82),2,'#defaff');
}
function hearth(c,s){
 const m=s.machine,t=s.time,beat=t%28;
 const adjust=m.phase==='welcome'?1:m.phase==='rise'?1-ease(m.age):0;
 const heat=adjust*(ease((beat-3)/2)-ease((beat-6)/2)+.66*ease((beat-23)/2)-.66*ease((beat-26)/2));
 const frost=adjust*(ease((beat-6)/1.5)-ease((beat-10)/1.5));
 const [at,previous,color]=!adjust?[0,0,0]:beat>=24?[24,2,0]:beat>=20?[20,0,2]:
  beat>=11?[11,3,0]:beat>=6?[6,1,3]:beat>=3?[3,0,1]:[0,0,0];
 const line=1268-q(96*ease((beat-at)/.65));
 part(c,9,300,1300);
 // Keep the original grate and voussoirs still. Only sample inside the
 // arched opening, mapping each fire row to its native atlas position.
 const tick=frost===1?0:Math.floor(t*14);
 for(const [index,top,bottom] of [[previous,1224,Math.max(1224,line)],[color,Math.max(1224,line),1268]]){
  if(index&&bottom>top)c.drawImage(firePalette(index),6,32+(top-1224)/2,48,(bottom-top)/2,252,top,96,bottom-top);
 }
 for(let row=317;row<343;row++){
  const half=Math.min(24,10+row-317);
  const draft=(343-row)/26;
  const shift=Math.round(draft*(Math.sin(row*.39+tick*.65)*1.6+Math.cos(tick*.7)));
  const lift=Math.min(342-row,Math.round(heat*6*draft+Math.sin(tick+row*.21)));
  const y=1300+(row-380)*2,index=y<line?previous:color;
  c.drawImage(firePalette(index),192-half+shift-(index?162:0),row+lift-(index?310:0),half*2,1,300-half*2,y,half*4,2);
 }
 if(frost<1)drawHeat(c,t,300,1206,60,92,0,(1-frost)*(1.15+heat*.45));
 if(frost>0)rime(c,frost,t);
 if(previous!==color&&line>1172&&line<1268)printFront(c,300,line,Math.min(94,40+2*(line-1172)),t);
 glow(c,300,1220,172+heat*82+9*Math.sin(t*13),['#ff6f164a','#bb49fd75','#45ff9470','#68dfff90'][color]);
 if(frost>.4)return;
 for(let i=0;i<12;i++){
  const k=(i/12+t*.62+heat*.15)%1;
  dot(c,300+22*Math.sin(i*21+k*2),1230-(58+heat*24)*k,2,color?'#dbffff':i%3?'#ffc847':'#fff1a2');
 }
}
// Draw dispatched makers over their work. Their actual bench pose is the
// first point of the flight, even if the order interrupted a partial print.
function defend(c,s,crew){
 const m=s.machine,t=m.releaseTime??s.time;
 for(const {jack,u,hover,park,deck} of crew){
  const {travel,built}=(jack?jackJob:clampJob)(m,t);
  const extending=jack&&m.jack>0&&m.jack<1&&!m.crushed&&!m.divert;
  const working=m.releaseTime==null&&travel===1&&(built<1||extending);
  const edge=jack?jackEdge(m,built):clampEdge(built);
  const target=jack?brake:clampX;
  const tx=jack?brake-116:clampX+Math.sin(t*5)*18;
  const ty=jack?edge-42:edge-34;
  const x=u+(tx-u)*travel;
  // Clear the archer's head but stay below the conversation above him.
  const bend=jack?816-(hover+ty)/2:-30;
  const y=hover+(ty-hover)*travel+bend*Math.sin(Math.PI*travel);
  const back=ease((s.time-t)/1.28);
  maker(c,x+(park-x)*back,y+(deck-24-y)*back-64*Math.sin(back*Math.PI),10,t,working);
  if(!working)continue;
  printFront(c,target,edge,jack?52:86,t);
  glow(c,target,edge,32,'#ffd82e45');
  const count=jack?16:6;
  for(let j=0;j<count;j++){
   const a=(t*2.6+j/count)%1;
   const px=x+(target-x)*a,py=y+32+(edge-y-32)*a+4*Math.sin(a*6);
   if(jack)dot(c,px,py,3,'#2d163498');
   dot(c,px,py,2,j%2?'#ffdc70':'#a2eaff');
  }
 }
}
const jackEdge=(m,built)=>q(884+(treadY(m)+14-884)*built);
const clampEdge=built=>line+56-q(112*built);

function room(c,s,crew){
 const m=s.machine,t=s.time;
 brick(c,0,1300,2940,160);floor(c,0,1300,2400);
 brick(c,0,0,650,1300);
 for(const x of [108,324,540])part(c,6,x,1018);
 castoffs(c);
 for(const x of [70,590,738,972])post(c,x,x<650?710:944,1300);
 for(const x of [118,354,590,826,1062,1298,1534,1770,2006])part(c,10,x,310);
 post(c,2090,286,1300);post(c,50,286,928);
 hearth(c,s);
 for(const x of [478,1770]){
  rail(c,x,298,738);
  // Atlas-local wick X, base, width and flame height. The air bends
  // behind the chain. On the fixture itself only the tongues move.
  const wicks=[[8,311,7,13],[26,303,7,13],[43,314,4,8],[58,301,4,5],
               [72,315,4,8],[89,303,7,13],[108,311,7,13]];
  for(const [u,v,w] of wicks)drawHeat(c,t,x+(u-58)*2,970+(v-375)*2,w*2+4,46,x+u);
  part(c,11,x,970);
  for(const [u,v,w,h] of wicks)drawHeat(c,t,x+(u-58)*2,970+(v-375)*2,w*2,h*2,x+u);
  glow(c,x,868,160+5*Math.sin(t*7+x),'#ff94233c');
 }
 small(c,4,1080,1300);
 small(c,5,1144,1300);
 floor(c,692,950,322);
 revisions(c,s,crew);workbench(c,s);
 for(let y=950;y<1300;y+=26){
  const h=Math.min(26,1300-y);c.drawImage(ladder,0,0,24,h/2,814,y,48,h);
 }
 // The quay lifts all four into the open, leaving the rain below.
 for(const x of [2420,2920]){
  rail(c,x,m.phase==='dawn'?-1400:0,m.deck+28);fitting(c,7,x,m.deck+28);
 }
 // The lift passes in front of the fixed feeder, including the crew's feet.
 switchback(c,s,!!m.hits&&(m.releaseTime==null||!!m.spark));
 floor(c,2400,q(m.deck),540);
 for(const x of [2520,2758,2870])part(c,10,x,q(m.deck)+116);
}
// Both clamps slide on fixed guide rails. The moving brass shoes close
// onto the conductor and the outer lamps warn before contact.
function jaws(c,x,y,angle,closed,warning){
 c.save();c.translate(x,y);c.rotate(angle);
 for(const dx of [-30,30])rail(c,dx,-50,50);
 for(const side of [-1,1]){
  const v=side*(12+q(30*(1-closed)));
  fitting(c,4,0,v);
  if(warning){
   glow(c,0,v,48,'rgba(255,47,17,'+warning*.78+')');
   for(const dx of [-26,26])dot(c,dx,v,4,warning>.75?'#fff6aa':'#fa592c');
  }
 }
 c.restore();
}
function switchback(c,s,live){
 const m=s.machine,t=s.time,p=m.spark;
 const phase=relayPhase(m,t);
 // Bolt the isolated U to the lift guide at both elbows.
 for(const y of [line,junction])drawConnection(c,[[east,y],[2920,y]],'rail');
 for(const [y,[a,b]] of [[junction,lowerGap],[line,upperGap]]){
  bus(c,chamber,y,a-chamber,0,live,t,p);
  bus(c,b,y,east-b,0,live,t,p);
  for(const x of [a,b])contact(c,x,y,live,p);
 }
 bus(c,east,line,junction-line,Math.PI/2,live,t,p);
 for(const y of [line,junction])contact(c,east,y,live,p);
 jaws(c,east,pressY,Math.PI/2,phase.jaws,Math.max(phase.warning,phase.jaws));
 // The lower coil stands on the receiving terminal. Its opposite number
 // hangs from the overhead girder, leaving the whole arc in the open.
 const top=line-184,bottom=junction-82;
 drawConnection(c,[[2420,352],[coilX,352]],'rail');
 rail(c,coilX,352,top-58);
 for(const [y,side] of [[top,-1],[bottom,1]]){
  c.save();c.translate(coilX,y);c.scale(1,side);fitting(c,7,0,36);c.restore();
  if(phase.charge){
   const u=phase.charge;
   glow(c,coilX,y,28+u*54,'rgba(255,38,38,'+u*.92+')');
   dot(c,coilX,y,4+u*4,'#ffea81');
   if(!phase.hot)filament(c,coilX,y,coilX,y-side*u*48,t,side,false,true);
  }
 }
 if(phase.hot){
  for(let y=top;y<bottom;y+=26)glow(c,coilX,y,42,'#ff292d88');
  filament(c,coilX,top,coilX,bottom,t,3,false,true);
  filament(c,coilX,bottom,coilX,top,t,7,false,true);
 }
}
function powerCircuit(c,s){
 const m=s.machine,t=s.time,live=!!m.hits&&(m.releaseTime==null||!!m.spark);

 const vertical=Math.PI/2;
 bus(c,inlet,junction,1210-junction,vertical,m.broken&&!m.branch,t,m.spark);
 bus(c,inlet,junction,chamber-inlet-blade,0,m.broken&&!m.branch,t,m.spark);
 bus(c,chamber,junction,blade,Math.PI-ease(m.branch)*vertical,m.broken&&!m.routing&&!m.rearm,t,m.spark);
 contact(c,inlet,junction,m.broken&&!m.branch,m.spark);
 contact(c,chamber-blade,junction,m.broken&&!m.branch,m.spark);
 bus(c,chamber,junction+blade,1066-junction-blade,vertical,m.branch===1,t,m.spark);
 contact(c,chamber,junction+blade,m.branch===1,m.spark);
 contact(c,chamber,junction,live,m.spark);
 glassWell(c,m,chamber,t);
 if(m.branch===1&&m.spark)glow(c,chamber,1176,84,'#00ceff39');
 // Recessed service aperture behind the walkable quay.
 if(m.broken)bus(c,inlet-84,1210,168,0,!m.branch,t,m.spark);
 station(c,s,pressX,inlet,1298);
 stamp(c,8,inlet,1300);
 if(m.broken)contact(c,inlet,1210,!m.branch,m.spark);
 fuseArt(c,s);
 bus(c,gap[1],line,chamber-gap[1],0,live,t,m.spark);
 if(m.clampAt!=null){
  const {built}=clampJob(m,t),edge=clampEdge(built);
  c.save();c.beginPath();c.rect(clampX-44,edge,88,line+56-edge);c.clip();
  jaws(c,clampX,line,0,ease(m.jaws||0),m.jaws||0);
  c.restore();
 }
 bus(c,selector,line,gap[0]-selector,0,live,t,m.spark);
 // The broken bar and the one being printed never share a span.
 drawConnection(c,[[feedStart,line],[feedStart,590],[seat,590]],'cable');
 const age=t-m.cutAt;
 if(m.cutAt!=null){
  const y=fallenFeed(age);
  if(m.previousScrap&&age<fallTime)bus(c,feedStart,ground-16,span,0,false,t);
  bus(c,feedStart,q(y),span,0,false,t);
  const impact=age-fallTime;
  if(impact>=0&&impact<.25){
   for(let i=0;i<16;i++)dot(c,feedStart+i*10+(i-8)*16*impact,ground-12-(140+i%4*22)*impact+600*impact*impact,2,'#ffb440');
  }
 }
 const length=q(replacementLength(m));
 if(length)bus(c,feedStart,line,length,0,live&&!m.divert,t,m.spark);
 for(const x of [chamber,...gap,selector])contact(c,x,line,live,m.spark);
 contact(c,feedStart,line,live&&!m.divert,m.spark);
 if(m.divert&&m.phase==='hoist'&&length){
  const tip=feedStart+length;
  glow(c,tip,line,47,'#ff9432');
  for(let j=0;j<8;j++){
   const f=(j/8+t*3)%1;
   dot(c,tip+(j-4)*9*f,line-35*f+62*f*f,2,'#ffe770');
  }
 }
}
function apparatus(c,s){
 const m=s.machine,t=s.time,b=q(m.bottom);
 const free=['free','rest','walk','dawn'].includes(m.phase);
 const pull=m.phase==='welcome'?0:m.phase==='rise'?ease(m.age/1.4):1;
 const away=m.phase==='free'?ease(m.age/1.6):free?1:0;
 const glass=q(b-680*away);
 const tread=q(treadY(m));
 drawConnection(c,[[brake,294],[brake,188],[seat,188],[seat,300]],'cable');
 drawConnection(c,[[brake+54,884],[brake+54,590],[seat,590],[seat,400]],'cable');
 for(const x of [brake-54,brake+54])rail(c,x,270,888);
 if(!free&&m.tension>0)for(let j=0;j<14;j++)dot(c,1234+q((t*220+j*24)%266),590,3,'#ffd654');
 part(c,1,brake,458);
 for(const x of [brake-40,brake+40])fitting(c,4,x,tread+10);
 c.drawImage(kit,385,198,96,6,brake-96,882,192,12);
 // Keep both end caps seated. Extend only the coil between them.
 const fitted=m.jackAt!=null?jackJob(m,t).built:0;
 for(const x of [brake-54,brake+54,brake]){
  if(x===brake){
   if(!fitted)continue;
   const edge=jackEdge(m,fitted);
   c.save();c.beginPath();c.rect(x-26,edge,52,884-edge);c.clip();
  }
  const top=tread+14;
  c.drawImage(fittings,60,53,25,6,x-24,top,50,12);
  for(let y=top+12;y<874;y+=36){
   const h=Math.min(36,874-y);
   c.drawImage(fittings,60,60,25,h/2,x-24,y,50,h);
  }
  c.drawImage(fittings,60,82,25,6,x-24,872,50,12);
  if(x===brake)c.restore();
 }
 if(m.jack){
  glow(c,brake,tread+32,58,'#ff351ca0');
 }else if(!free&&m.tension===1&&!fitted)glow(c,brake,tread+24,90,'#ffbc36');
 const hub=q(glass-314);
 rail(c,seat,260,hub);rail(c,seat,hub,glass-208);
 part(c,1,seat,420);
 if(!free){
  fitting(c,1,seat,hub);
  const h=q(76*m.repair);
  if(h){
   c.save();c.beginPath();c.rect(seat-40,hub+38-h,80,h);c.clip();
   fitting(c,0,seat,hub);c.restore();
   if(h<76)printFront(c,seat,hub+38-h,70,t);
  }
  if(m.hits&&t-m.breakAt<.55){
   const dt=t-m.breakAt;
   for(let i=0;i<18;i++)dot(c,seat+(i-9)*21*dt,hub-Math.cos(i*7)*148*dt+522*dt*dt,3,i%2?'#ffd875':'#b43a18');
  }
 }
 if(m.stand&&b<1300){
  const top=1300-q(80*m.stand);
  for(const dx of [-54,54]){
   c.save();c.beginPath();c.rect(seat+dx-38,top,76,1300-top);c.clip();
   fitting(c,7,seat+dx,top+48);
   fitting(c,4,seat+dx,top+10);
   c.restore();
  }
 }
 const hatch=q(m.cover*52-(m.hits?6*(1-m.cover):0));
 c.drawImage(kit,402,16,92,21,seat-92,hub-42-hatch,184,42);
 c.drawImage(kit,402,92,92,21,seat-92,hub+hatch,184,42);
 // Cap the sheared face of each sliding shutter with the same brass channel as the brake.
 for(const y of [hub-hatch-10,hub+hatch-2])c.drawImage(kit,385,198,96,6,seat-96,y,192,12);
 if(m.docked&&!free&&m.repair===1&&m.cover===1)glow(c,seat,hub,90+8*Math.sin(t*5),'#ff931455');
 const settle=free?m.phase==='free'?ease((m.settle||0)/.72):1:0;
 const foot=q(b-94*(1-settle));
 if(foot<b-34){
  const length=(b-34-foot)/2;
  c.drawImage(kit,55,303,19,length,seat-18,foot,38,length*2);
 }
 small(c,4,seat,foot);
 glaze(c,seat,glass-112,41,t);
 if(!free||m.phase==='free'&&settle<1){
  if(m.phase==='rise'||m.phase==='hoist')atChair(c,actor,person,m,seat,foot-10);
  else person(c,free||t%7>5?1:2,seat,foot-10);
 }else{
  const ending=m.phase==='dawn';
  const frame=ending?(m.age>=19?3:m.age>18.6?8:m.age>13?9:8):m.phase==='rest'?1:m.stride||m.phase==='free'?stride[Math.floor(m.walk/9)%stride.length]:3;
  person(c,frame,m.friend,m.deck);
 }
 c.save();
 c.beginPath();c.arc(seat,glass-110,86,0,Math.PI*2);c.clip();
 c.fillStyle='rgba(48,202,255,'+(.08+.14*pull)+')';c.fillRect(seat-90,glass-206,180,190);
 for(let i=0;i<18;i++){
  const a=t*1.6+i*2.39;dot(c,seat+76*Math.cos(a),glass-110+78*Math.sin(a),2,'#cefcff');
 }
 c.restore();
 c.drawImage(kit,19,5,90,96,seat-90,glass-234,180,192);
 if(settle<1)c.drawImage(kit,19,101,90,21,seat-90,b-42,180,42);
 if(m.phase==='hoist'||m.phase==='rise'||free||m.phase==='welcome'){
  for(const d of [-1,1]){
   const welding=m.hits&&m.repair<1;
   const wire=d===1?wireReach(m,t):{socket:0,tip:0};
   const repair=welding?Math.min(ease(((m.releaseTime??t)-m.breakAt)/.45),ease((1-m.repair)*7)):0;
   const reroute=wire.socket+wire.tip;
   const reach=free?(m.phase==='free'?1-ease(m.age/.65):0):1;
   const handoff=m.phase==='welcome'?0:m.phase==='rise'?ease(m.age/1.4):1;
   const clock=m.releaseTime??t;
   const homeX=seat+d*(140+reach*12*Math.sin(clock*3)+(1-handoff)*48);
   const homeY=glass-76+reach*Math.sin(clock*4+d)*30-(1-handoff)*180;
   const place=(home,weld,tip,source=tip)=>q(home+reach*((weld-home)*repair*(1-reroute)+(tip-home)*wire.tip+(source-home)*wire.socket));
   const x=place(homeX,seat+62*d,feedStart+replacementLength(m),selector);
   const y=place(homeY,hub+34-76*m.repair,line-4);
   if(!free&&repair>.8&&!reroute){
    glow(c,x-d*27,y,46,'#ffb230');
    for(let i=0;i<6;i++){
     const f=(t*3+i/6)%1;
     dot(c,x-d*(28+20*f),y-40*f+85*f*f,2,'#ffef75');
    }
   }
   const elbow=glass-208;
   const cable=[[seat,elbow],[x,elbow]];
   if(Math.abs(y-34-elbow)>=32)cable.push([x,y-34]);
   drawConnection(c,cable,'cable');
   glaze(c,x,y-42,10,clock,()=>put(c,orb,[149,100,37,37],x,y));
  }
 }
}
export function drawKnutDetail(c,s,x,y,v){
 if(imageReady(actor))detail(c,s,x,y,v,actor,person);
}
function patrol(c,s){
 const m=s.machine;
 const released=m.releaseTime!=null,clock=m.releaseTime??s.time;
 const away=m.phase==='welcome'?1:m.phase==='rise'?1-ease(m.age/2.7):0;
 // Use the final patrol positions, independent of the descending chair.
 for(const g of sentries(m,(released?dockY:m.bottom)-314)){
  const [u,v]=job(g.i,m.phase==='welcome'?s.time:s.time-m.age);
  const age=s.time-clock;
  // Catch the brake cable by the top fittings, leaving the cup alone.
  const slide=ease(age/.54),land=ease((age-.12)/.94);
  const x=q(g.x+(u-g.x)*away+(1290+g.i*98-g.x)*slide);
  const y=q(g.y+(v-g.y)*away-130*Math.sin(away*Math.PI)+(620-g.y)*land);
  const held=!released&&caughtShot(m.catches[g.i],g.age);
  // Never mask the glass. Only the projectile changes inside it.
  glaze(c,x,y,11,clock,()=>put(c,orb,[99,101,41,29],x,y+28),held?()=>{
   const px=x+q(held.x),py=y+q(held.y),arrow=held.kind==='arrow';
   glow(c,px,py,12+held.heat*14,arrow?'#ffa629ac':'#ff3626ee');
   drawProjectile(c,{kind:held.kind,x:px,y:py,vx:arrow?1:-1,vy:0},1,clock);
   if(!arrow)dot(c,px,py,2+2*held.heat,'#fff4bf');
  }:undefined);
  if(released)continue;
  glow(c,x,y,34,'#ff92263c');
  if(!held&&g.i===(m.gun||0)&&m.lock>=1){
   const u=m.lock-1;
   glow(c,x-16,y,40+40*u,'#ff3522');
   dot(c,x-16,y,4+8*u,'#fff3a4');
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4+s.time*3,r=42-30*u;
    dot(c,x-16+r*Math.cos(a),y+r*Math.sin(a),2,'#ffaf42');
   }
  }
 }
 // Ember tail points back at the maker. The common projectile draws the tip.
 for(const p of s.shots)if(p.kind==='bolt'){
  glow(c,p.x,p.y,40,'#ff2b23ce');
  for(let i=1;i<8;i++){
   const offset=4*Math.sin(i*2+Math.floor(s.time*24));
   dot(c,p.x+6*i,p.y+offset+6*i*p.vy/p.vx,i<4?4:2,i<4?'#ffab4a':'#fa5148');
  }
 }
 const a=m.parry;
 if(a&&s.time-a.at<.28){
  const u=s.time-a.at;
  glow(c,a.x,a.y,60*(1-u/.28),'#ffdb65');
  for(let i=0;i<9;i++)dot(c,a.x+u*(i-3)*54,a.y-260*u+u*u*720+Math.sin(i)*u*90,2,'#ffefa2');
 }
}
function words(c,s,cam,v,text){
 const m=s.machine,h=s.heroes[s.active],a=m.age;
 const say=(line,x,y,speaker='KNUT')=>text(line,x,Math.max(y,cam.y+108),'#fff1c7',13,0,100,{kind:'speech',speaker,maxWidth:248,insetTop:84});
 if(m.phase==='welcome'){
  if(h.x<940){
   const beat=s.time%28;
   const line=[
    [3,'There you are. I got the fire right.'],
    [5.9,'No, wait. How about violet?'],
    [8.6,'Too hot. I’ll cool it down.'],
    [9.8,'Oh. That’s ice.'],
    [12,'And who could climb into that chair?'],
    [14.2,'There. Try it now.'],
    [16.7,'Wait. You always sat together.'],
    [20,'Two chairs. Elbow to elbow.'],
    [22.6,'A bench. And green flames?'],
    [25.2,'Now the fire’s too far away.'],
    [27.5,'Let me just…']
   ].find(([until])=>beat<until);
   if(line)say(line[1],Math.max(320,h.x+40),1090);
  }
  if(near(h,seat))text('USE · KNOCK',seat,1086,'#ffe6a9',14);
  else if(h.x>980)say('Wait. The handle’s crooked.',seat,1086);
 }
 if(m.phase==='rise'){
  if(a<1.15)say('Knut? It’s us.',seat-30,1180,'ERIK');
  else say('One more. Then I’ll come.',seat+108,1160);
 }
 fuseText(s,text);
 if(m.hits&&m.phase==='hoist'){
  if(s.time-m.breakAt<2.35){
   const remote=seat>cam.x+v.width-(v.mobile?330:110)||m.bottom-138>cam.y+v.height-110;
   say(m.hits===1?'I nearly had the handle!':'I’ve lost my place.',
    remote?cam.x+v.width*(v.mobile&&v.height>=470 ? .445 : .59):seat,remote?cam.y+v.height*(v.height<470?.87:.34):m.bottom-138);
  }
  else if(!m.spark&&s.items.some(i=>Math.abs(h.x-i.x)<48&&Math.abs(h.y-i.y)<64))text('USE · BOMBER',h.x,1140,'#ffeda2',14);
  else if(!m.spark&&atInlet(h)&&!m.preview&&!m.fuse&&h.inventory.includes('jobBomber'))text('ITEM · BOMBER',h.x,1140,'#ffeda2',14);
  else if(m.spark&&socket(m.spark)&&h.id===2)text(m.divert?'REWIRING · '+Math.ceil(m.divert):'USE · CUT POWER',selector,line-84,'#ffeda2',14);
  else if(m.jack&&!m.crushed&&h.id===0&&h.support==='brake')text('JUMP · CRUSH JACK',brake,treadY(m)-128,'#ffeda2',14);
  else if(m.divert&&s.time-m.cutAt<1.9)say('Please. I was nearly finished.',h.x,h.y-108);
  else if(m.divert)text('REWIRING · '+Math.ceil(m.divert),h.x+(h.id===1&&v.width<900?82:0),h.y-94,'#ffeda2',14);
  else if(!m.spark&&h.id===2&&near(h,seat))say('That stamp. I know how to get inside.',seat,1114,'OLAF');
 }
 if(m.spark&&h.id===2&&!m.build&&!m.routing){
  const p=m.spark;
  const prompt=atSwitch(p)?(m.branch?'→ CIRCUIT   ↓ REBUILD':m.phase==='hoist'?'→ CIRCUIT   USE · CONNECT GLASS':'USE · CONNECT GLASS')
   :m.phase!=='hoist'&&p.y===line?(p.x===east?'↓ TO GLASS':'RETURN TO GLASS →'):null;
  if(prompt){
   const edge=cam.x+v.width-(v.mobile?224:90)/(v.uiScale||1);
   text(prompt,Math.min(p.x,edge),p.y-76,'#ffeda2',13);
  }
 }
 if(m.phase==='rest'&&near(h,m.friend)){
  if(s.time-m.greeting>2.35)say('USE · OFFER A HAND',m.friend,1160,null);
  else say('I never got the handle right.',m.friend,1160);
 }
 if(m.phase==='walk'){
  if(a<4)say('Knut, it fits my hand just fine.',seat,1140,'OLAF');
  else if(h.x>2250)say('We’ll take the lift together.',2640,1120,'BALEOG');
 }
 if(m.phase==='dawn'){
  const choice=waiting(m);
  if(choice)text((v.mobile?'TAP':'E')+' · '+choice,cam.x+v.width/2,m.deck-134,'#ffefa8',14,0,100,{kind:'speech',maxWidth:260});
  homeWords(s,say);
  if(a>6.7&&a<9.4)say('That arch… I can still fix it.',m.friend,m.deck-146);
  if(a>=9.4&&a<12.5)say('Sleep, Knut. I’ve got this watch.',s.heroes[2].x,m.deck-148,'OLAF');
 }
}
export function drawChair(c,s,cam,v,text=()=>{}){
 if(!homeReady()||!lensReady()||![sky,kit,actor,orb,cool].every(imageReady)||!workshopReady()||!connectionsReady())return {ready:false};
 c.save();c.imageSmoothingEnabled=false;
 if(s.machine.phase==='dawn'&&s.machine.age>=21){
  if(s.machine.age<homeAt+2.6){const crew=[];planes(c,s,cam,v);room(c,s,crew);defend(c,s,crew)}
  passage(c,s,cam,v,sky);
  const {age,friend,deck}=s.machine;
  if(age>homeAt+1.8)small(c,4,2510-homeOffset,deck);
  c.save();c.translate(friend,deck);
  if(age>=homeAt&&age<26.2)c.scale(-1,1);
  if(age>=takeAt-.4&&age<=setDownAt+.35)drink(c,age,actor,person);
  else{
   person(c,s.machine.stride?stride[Math.floor(s.machine.walk/9)%stride.length]:age<homeAt?2:age<26.2?3:1,0,age>=26.2?-18:0);
   drink(c,age);
  }
  c.restore();
  words(c,s,cam,v,text);
  c.restore();return {ready:true};
 }
 planes(c,s,cam,v);
 if(s.machine.hits&&!s.machine.broken)fieldBackdrop(c,s,contour,inlet);
 const crew=[];
 room(c,s,crew);powerCircuit(c,s);apparatus(c,s);patrol(c,s);defend(c,s,crew);
 if(s.machine.releaseTime!=null)dropped(c,actor,s.machine,s.time);
 if(s.machine.phase==='dawn')passingGlass(c,cam,v,s.machine.age);
 words(c,s,cam,v,text);
 c.restore();return {ready:true};
}
