import {bench,passage,homeWords,homeReady} from './home.js';
import {glaze,maker} from './glass.js';
import {horizon,farWorld,changedWorld,passingGlass,lensReady} from './dawn.js';
import {sentries,forgeTime} from './volley.js';
import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel as q} from '../../render/pixel-grid.js';
import {drawConnection,connectionsReady} from '../../render/connection-render.js';
import {cool,glassWell,station,fieldBackdrop,fuseArt,fuseText,bus,contact,stamp,fittings,workshopReady,ladder,mid,brick,floor,fitting,glow,dot} from '../nightshift/render.js';
import {waiting,homeOffset,homeAt,takeAt,toastAt,contour,pressX,inlet,junction,blade,atSwitch,atInlet,brake,seat,ease,near,chamber,selector,gap,line,socket,wireReach,fallTime,fallenFeed,replacementLength,feedStart,span,ground} from './campaign.js';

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
 const work=m.phase==='welcome'?t:m.phase==='rise'?t-m.age:0;
 const f=m.phase==='welcome'?1:m.phase==='rise'?1-ease(m.age/1.5):0;
 const x=1242;
 // The cup and handle are separate native pieces on the table.
 c.save();c.beginPath();c.rect(x-126,1198,252,102);c.clip();
 part(c,5,x,1300);c.restore();
 const y=1198;
 const j=q(f*6*Math.sin(work*3.1));
 put(c,actor,[102,103,15,19],x,y);
 put(c,actor,[117,107,8,13],x+22,y-4+j);
 if(!f)return;
 const [u,v]=job(1,work);
 glow(c,x+18,y-20,38,'#ffb43070');
 if(f===1)for(let i=0;i<9;i++){
  const a=(i/9+t*2)%1;
  dot(c,u+(x+20-u)*a,v+30+(y-50+j-v)*a,2,i%2?'#ffc32a':'#fffcc0');
 }
}
// All dimensions are native. Cut the long straight courses between
// the carved crest, armrests and feet to lower the back without scaling it.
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
 [120,26,bench]
];
const benches=[
 [538,1300,5.6,[0,1,2,5,6]],
 [2298,1300,7.3,[5,4,6,1]],
 [752,950,4.8,[3,2,5,2]]
];
function revisions(c,s){
 const t=s.time;
 if(s.machine.phase==='dawn')return;
 for(const [x,y,period,order] of benches){
  const cycle=t/period,phase=cycle%1;
  const [width,height,paint]=projects[order[Math.floor(cycle)%order.length]];
  const f=ease(phase/.32)-ease((phase-.73)/.27);
  const h=q(height*f),edge=y-h;
  if(h){
   c.save();c.beginPath();c.rect(x-width/2,edge,width,h);c.clip();
   paint(c,x,y);c.restore();
  }
  const working=h>0&&h<height;
  const u=x+Math.min(54,width*.39)*Math.sin(t*3+x);
  maker(c,u,edge-34-16*ease((phase-.32)/.14)*ease((.73-phase)/.14),10,t,working);
  if(!working)continue;
  glow(c,u,edge,35,'#ffd82e88');
  for(let j=0;j<11;j++)dot(c,x+width*(j-5)/12,edge+Math.sin(t*13+j)*4,2,j%2?'#9fefff':'#ffb32b');
 }
}
function hearth(c,s){
 const m=s.machine,t=s.time,beat=t%28;
 const adjust=m.phase==='welcome'?1:m.phase==='rise'?1-ease(m.age):0;
 const heat=adjust*(ease((beat-3)/2)-ease((beat-6)/2)+.66*ease((beat-23)/2)-.66*ease((beat-26)/2));
 part(c,9,300,1300);
 // Keep the original grate and voussoirs still. Only sample inside the
 // arched opening, mapping each fire row to its native atlas position.
 const tick=Math.floor(t*14);
 for(let row=317;row<343;row++){
  const half=Math.min(21,10+row-317);
  const draft=(343-row)/26;
  const shift=Math.round(draft*(Math.sin(row*.39+tick*.65)*1.6+Math.cos(tick*.7)));
  const lift=Math.round(heat*6*draft+Math.sin(tick+row*.21));
  c.drawImage(kit,192-half+shift,row+lift,half*2,1,300-half*2,1300+(row-380)*2,half*4,2);
 }
 glow(c,300,1220,172+heat*82+9*Math.sin(t*13),heat>.6?'#ffba455e':'#ff6f164a');
 for(let i=0;i<12;i++){
  const k=(i/12+t*.62+heat*.15)%1;
  dot(c,300+22*Math.sin(i*21+k*2),1230-(58+heat*24)*k,2,i%3?'#ffc847':'#fff1a2');
 }
}
function room(c,s){
 const m=s.machine,t=s.time;
 brick(c,0,1300,2940,160);floor(c,0,1300,2400);
 brick(c,0,0,650,1300);
 for(const x of [108,324,540])part(c,6,x,1018);
 for(const x of [70,590,738,972])post(c,x,x<650?710:944,1300);
 for(const x of [118,354,590,826,1062,1298,1534,1770,2006])part(c,10,x,310);
 post(c,2090,286,1300);post(c,50,286,928);
 hearth(c,s);
 for(const x of [478,1770]){
  rail(c,x,298,738);part(c,11,x,970);glow(c,x,868,160,'#ff94233c');
 }
 small(c,4,1080,1300);
 small(c,5,1144,1300);
 floor(c,692,950,322);
 revisions(c,s);workbench(c,s);
 for(let y=950;y<1300;y+=26){
  const h=Math.min(26,1300-y);c.drawImage(ladder,0,0,24,h/2,814,y,48,h);
 }
 // The quay lifts all four into the open, leaving the rain below.
 for(const x of [2420,2920]){
  rail(c,x,m.phase==='dawn'?-1400:0,m.deck+28);fitting(c,7,x,m.deck+28);
 }
 floor(c,2400,q(m.deck),540);
 for(const x of [2520,2758,2870])part(c,10,x,q(m.deck)+116);
}
function powerCircuit(c,s){
 const m=s.machine,t=s.time,live=!!m.hits;

 const vertical=Math.PI/2;
 bus(c,chamber,line,junction-line,vertical,live,t,m.spark);
 bus(c,inlet,junction,1210-junction,vertical,m.broken&&!m.branch,t,m.spark);
 bus(c,inlet,junction,chamber-inlet-blade,0,m.broken&&!m.branch,t,m.spark);
 bus(c,chamber,junction,blade,Math.PI-ease(m.branch)*vertical,m.broken&&!m.routing&&!m.rearm,t,m.spark);
 contact(c,inlet,junction,m.broken&&!m.branch,m.spark);
 contact(c,chamber-blade,junction,m.broken&&!m.branch,m.spark);
 bus(c,chamber,junction+blade,1066-junction-blade,vertical,m.branch===1,t,m.spark);
 contact(c,chamber,junction+blade,m.branch===1,m.spark);
 contact(c,chamber,junction,live,m.spark);
 glassWell(c,m,chamber);
 if(m.branch===1&&m.spark)glow(c,chamber,1176,104,'#00ceff77');
 // Recessed service aperture behind the walkable quay.
 if(m.broken)bus(c,inlet-84,1210,168,0,!m.branch,t,m.spark);
 station(c,s,pressX,inlet,1298);
 stamp(c,8,inlet,1300);
 if(m.broken)contact(c,inlet,1210,!m.branch,m.spark);
 fuseArt(c,s);
 bus(c,gap[1],line,chamber-gap[1],0,live,t,m.spark);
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
 const tread=q(834+18*m.tension);
 drawConnection(c,[[brake,294],[brake,188],[seat,188],[seat,300]],'cable');
 drawConnection(c,[[brake+54,884],[brake+54,590],[seat,590],[seat,400]],'cable');
 for(const x of [brake-54,brake+54])rail(c,x,270,888);
 if(m.tension>0)for(let j=0;j<14;j++)dot(c,1234+q((t*220+j*24)%266),590,3,'#ffd654');
 part(c,1,brake,458);
 for(const x of [brake-40,brake+40])fitting(c,4,x,tread+10);
 c.drawImage(kit,385,198,96,6,brake-96,882,192,12);
 for(const x of [brake-54,brake+54]){
  const h=(882-tread-16)/2;
  c.drawImage(fittings,60,88-h,25,h,x-24,tread+16,50,h*2);
 }
 if(m.tension===1)glow(c,brake,tread+24,90,'#ffbc36');
 const hub=q(glass-314);
 rail(c,seat,260,hub);rail(c,seat,hub,glass-208);
 part(c,1,seat,420);
 if(!free){
  fitting(c,1,seat,hub);
  const h=q(76*m.repair);
  if(h){
   c.save();c.beginPath();c.rect(seat-40,hub+38-h,80,h);c.clip();
   fitting(c,0,seat,hub);c.restore();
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
 const hatch=q(m.cover*52);
 c.drawImage(kit,402,16,92,21,seat-92,hub-42-hatch,184,42);
 c.drawImage(kit,402,92,92,21,seat-92,hub+hatch,184,42);
 // Cap the sheared face of each sliding shutter with the same brass channel as the brake.
 for(const y of [hub-hatch-10,hub+hatch-2])c.drawImage(kit,385,198,96,6,seat-96,y,192,12);
 if(m.docked&&!free&&m.repair===1)glow(c,seat,hub,90+8*Math.sin(t*5),'#ff931455');
 const settle=free?m.phase==='free'?ease((m.settle||0)/.72):1:0;
 const foot=q(b-94*(1-settle));
 if(foot<b-34){
  const length=(b-34-foot)/2;
  c.drawImage(kit,55,303,19,length,seat-18,foot,38,length*2);
 }
 small(c,4,seat,foot);
 glaze(c,seat,glass-112,41,t);
 if(!free||m.phase==='free'&&settle<1){
  const working=m.repair<1&&!free||m.divert&&!free;
  person(c,m.phase==='welcome'?((t%7)>5?1:2):m.phase==='free'||!working&&m.hits?1:2,seat,foot-10);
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
   const homeX=seat+d*(140+12*Math.sin(t*3)+(1-handoff)*48);
   const homeY=glass-76+Math.sin(t*4+d)*30-(1-handoff)*180;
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
   glaze(c,x,y-42,10,t,()=>put(c,orb,[149,100,37,37],x,y));
  }
 }
}
function patrol(c,s){
 const m=s.machine;
 if(!['welcome','rise','hoist','free'].includes(m.phase))return;
 const away=m.phase==='welcome'?1:m.phase==='rise'?1-ease(m.age/2.7):m.phase==='free'?ease(m.age/.8):0;
 for(const g of sentries(m,m.bottom-314)){
  const [u,v]=job(g.i,m.phase==='welcome'?s.time:s.time-m.age);
  const leaving=m.phase==='free';
  const x=q(g.x+(leaving?-440:u-g.x)*away);
  const y=q(g.y+(leaving?-1160:v-g.y)*away-130*Math.sin(away*Math.PI));
  const charge=Math.min(1,g.age/forgeTime);
  if(charge<1){
   const h=q(58*charge);
   c.save();c.beginPath();c.rect(x-42,y+28-h,84,h);c.clip();
   glaze(c,x,y,11,s.time,()=>put(c,orb,[99,101,41,29],x,y+28));c.restore();
   for(let j=0;j<14;j++){
    const a=j*2.4+charge*4,r=(1-charge)*(34+j%4*9);
    dot(c,x+Math.cos(a)*r,y+Math.sin(a)*r,2,j%2?'#ffcf4a':'#a9eaff');
   }
   glow(c,x,y,48+32*charge,'#ff3522');
   dot(c,x,y,4+charge*7,'#fff3a4');
  }else{
   glaze(c,x,y,11,s.time,()=>put(c,orb,[99,101,41,29],x,y+28));
   glow(c,x,y,34,'#ff92263c');
  }
 }
 // Ember tail points back at the maker. The common projectile draws the tip.
 for(const p of s.shots)if(p.kind==='bolt'){
  glow(c,p.x,p.y,40,'#ff2b23ce');
  for(let i=1;i<8;i++){
   const offset=4*Math.sin(i*2+Math.floor(s.time*24));
   dot(c,p.x+6*i,p.y+offset,i<4?4:2,i<4?'#ffab4a':'#fa5148');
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
 const say=(line,x,y)=>text(line,x,Math.max(y,cam.y+108),'#fff1c7',13,0,100,{kind:'speech',maxWidth:248,insetTop:84});
 if(m.phase==='welcome'){
  if(h.x<940){
   const beat=s.time%28;
   const line=[
    [3,'There you are. I got the fire right.'],
    [5.9,'Ah, no. A little more draught.'],
    [8.6,'Too hot. You used to sit closer.'],
    [11,'Still too high. Who could sit in that?'],
    [14.2,'There. Try it now.'],
    [16.7,'Wait. You always sat together.'],
    [20,'Two chairs. Elbow to elbow.'],
    [22.6,'A bench! Of course.'],
    [25.2,'Now the fire’s too far away.'],
    [27.5,'Let me just…']
   ].find(([until])=>beat<until);
   if(line)say('“'+line[1]+'”',Math.max(320,h.x+40),1050);
  }
  if(near(h,seat))text('USE · KNOCK',seat,1086,'#ffe6a9',14);
  else if(h.x>980)say('“Wait. The handle’s crooked.”',seat,1086);
 }
 if(m.phase==='rise'){
  if(a<1.15)say('“Knut? It’s us.”',seat-30,1180);
  else say('“Just let me finish this one.”',seat+108,1160);
 }
 fuseText(s,text);
 if(m.hits&&m.phase==='hoist'){
  if(s.time-m.breakAt<2.35){
   const remote=seat>cam.x+v.width-(v.mobile?330:110)||m.bottom-138>cam.y+v.height-110;
   say(m.hits===1?'“No. I need that. Make another!”':'“I can put it back.”',
    remote?cam.x+v.width*.59:seat,remote?cam.y+v.height*.34:m.bottom-138);
  }
  else if(!m.spark&&s.items.some(i=>Math.abs(h.x-i.x)<48&&Math.abs(h.y-i.y)<64))text('USE · BOMBER',h.x,1140,'#ffeda2',14);
  else if(!m.spark&&atInlet(h)&&!m.preview&&!m.fuse&&h.inventory.includes('jobBomber'))text('ITEM · BOMBER',h.x,1140,'#ffeda2',14);
  else if(m.spark&&socket(m.spark)&&h.id===2)text(m.divert?'REWIRING · '+Math.ceil(m.divert):'USE · CUT POWER',selector,line-84,'#ffeda2',14);
  else if(m.divert&&h.id===1)text('REWIRING · '+Math.ceil(m.divert),h.x,h.y-94,'#ffeda2',14);
  else if(!m.spark&&h.id===2&&near(h,seat))say('“That stamp. I know how to get inside.”',seat,1114);
 }
 if(m.spark&&h.id===2&&!m.build&&!m.routing){
  const p=m.spark;
  const prompt=atSwitch(p)?(m.branch?'↑ CIRCUIT   ↓ REBUILD':m.phase==='hoist'?'↑ CIRCUIT   USE · CONNECT GLASS':'USE · CONNECT GLASS')
   :m.phase!=='hoist'&&p.y===line?(p.x===chamber?'↓ TO GLASS':'RETURN TO GLASS →'):null;
  if(prompt)text(prompt,p.x,p.y-76,'#ffeda2',13);
 }
 if(m.phase==='rest'&&near(h,m.friend))say(s.time-m.greeting>2.35?'USE · OFFER A HAND':'“I never fixed your cup.”',m.friend,1160);
 if(m.phase==='walk'){
  if(a<4)say('“Knut, it fits my hand just fine.”',seat,1140);
  else if(h.x>2250)say('“We’ll take the lift together.”',2640,1120);
 }
 if(m.phase==='dawn'){
  const choice=waiting(m);
  if(choice)text((v.mobile?'TAP':'E')+' · '+choice,cam.x+v.width/2,m.deck-134,'#ffefa8',14,0,100,{kind:'speech',maxWidth:260});
  homeWords(s,say);
  if(a>6.7&&a<9.4)say('“That arch… I can still fix it.”',m.friend,m.deck-146);
  if(a>=9.4&&a<12.5)say('“Sleep, Knut. I’ve got this watch.”',s.heroes[2].x,m.deck-148);
 }
}
export function drawChair(c,s,cam,v,text=()=>{}){
 if(!homeReady()||!lensReady()||![sky,kit,actor,orb,cool].every(imageReady)||!workshopReady()||!connectionsReady())return {ready:false};
 c.save();c.imageSmoothingEnabled=false;
 if(s.machine.phase==='dawn'&&s.machine.age>=21){
  if(s.machine.age<homeAt+2.6){planes(c,s,cam,v);room(c,s)}
  passage(c,s,cam,v,sky);
  const {age,friend,deck}=s.machine;
  if(age>homeAt+1.8)small(c,4,2510-homeOffset,deck);
  c.save();c.translate(friend,deck);
  if(age>=homeAt&&age<takeAt)c.scale(-1,1);
  person(c,s.machine.stride?stride[Math.floor(s.machine.walk/9)%stride.length]:age<homeAt?2:age<26.2?3:age<takeAt?8:age<toastAt?2:0,0,age>=26.2?-18:0);
  c.restore();
  words(c,s,cam,v,text);
  c.restore();return {ready:true};
 }
 planes(c,s,cam,v);
 if(s.machine.hits&&!s.machine.broken)fieldBackdrop(c,s,contour,inlet);
 room(c,s);powerCircuit(c,s);apparatus(c,s);patrol(c,s);
 if(s.machine.phase==='dawn')passingGlass(c,cam,v,s.machine.age);
 words(c,s,cam,v,text);
 c.restore();return {ready:true};
}
