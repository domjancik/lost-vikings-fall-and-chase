const approach=(a,b,d)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),d);
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export const createSewerGlobe=()=>({phase:'fall',x:235,y:520,vx:90,vy:240,bounces:0,legs:0,legCount:6,age:0,phaseTime:0,distance:0,rotation:0,stepAt:0});
// The glass and the actual pickup share a release point. Keep the full
// object behind the lower rim until it has emerged from the sphere.
const supplies=[
 {id:'sewer-lamp',type:'inspectionLamp',x:390,height:44},
 {id:'sewer-oil',type:'lampOil',x:445,height:28},
 {id:'sewer-lens',type:'bullseyeLens',x:500,height:24}
];
export function fabrication(g){
 if(g?.phase!=='make')return null;
 const n=g.made,t=g.phaseTime,item=supplies[n],progress=smooth((t-.08)/.48);
 const flight=Math.max(0,Math.min(1,(t-.76)/.62)),bounce=Math.max(0,Math.min(1,(t-1.38)/.22));
 const mouth=g.y+16;
 // Launch once. Only floor contact can change lateral speed. The little
 // rebound retains a quarter of the throw's speed until the pickup settles.
 const skid=.25*.22/(2*.62);
 const x=g.x+(item.x-g.x)*(flight+skid*bounce*(2-bounce))/(1+skid);
 const bottom=mouth+(760-mouth)*flight-625*(.62**2*flight*(1-flight)+.22**2*bounce*(1-bounce));
 return {n,x,bottom,mouth,height:item.height,progress,flight,release:smooth((t-.67)/.23)};
}
const cue=(s,name,volume,x,y)=>{const g=s.machine,p=g.globe;g.events.push({name,x:x??p.x,y:y??p.y,id:g.eventSerial++,volume});if(g.events.length>16)g.events.shift();};
// Feet lock to the floor. Load slowly, then drive up through the legs
// with a final velocity close to the launch speed. Glass stays rigid.
function spring(t,depth,drive){
 const thrust=Math.max(0,Math.min(1,(t-.16)/drive));
 return depth*(smooth(t/.14)-thrust*thrust);
}
export function stepSewerGlobe(s,dt){
 const g=s.machine.globe;if(!g||g.phase==='gone')return;
 g.age+=dt;g.phaseTime+=dt;const oldX=g.x;
 if(g.phase==='fall'||g.phase==='bounce'){
  g.vy+=1250*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.rotation=Math.sin(g.age*7)*.12;
  if(g.y+24>=760&&g.vy>0){g.y=736;g.bounces++;cue(s,'globeBounce',g.bounces===1?.45:.22);
   if(g.bounces>=2){g.phase='settle';g.phaseTime=0;g.vy=0;}
   else{g.phase='bounce';g.vy*=-.49;g.vx*=.92;}
  }
 }else if(g.phase==='settle'){
  g.vx=approach(g.vx,0,650*dt);g.x+=g.vx*dt;g.rotation=approach(g.rotation,0,dt);
  g.legs=smooth((g.phaseTime-.13)/.13);
  g.y=736-20*g.legs+spring(g.phaseTime-.26,11,.065);
  if(g.phaseTime>=.485){g.phase='hop';g.phaseTime=0;g.vy=-330;g.vx=90;cue(s,'globeWake',.6);}
 }else if(g.phase==='hop'){
  g.vy+=1250*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.rotation=approach(g.rotation,0,dt);
  const sole=g.y+24+20*g.legs;
  if(g.vy>0&&sole>=760){g.y=716;g.vy=0;g.legs=1;g.phase='run';g.phaseTime=0;cue(s,'globeFeet',.3);}
 }else if(g.phase==='run'){
  const braking=!g.made&&g.x>=405;
  g.vx=approach(g.vx,braking?0:260,(braking?1250:430)*dt);
  g.x+=g.vx*dt;g.y=716;g.rotation=0;
  if(braking&&!g.vx){
   const roof=s.level.layout.solids.find(a=>a.roost);
   g.ceiling=roof.y+roof.h;g.startX=g.x;g.phase='crouch';g.phaseTime=0;
   cue(s,'globeWake',.45);
  }
  if(g.distance-g.stepAt>12){g.stepAt=g.distance;cue(s,'globeFeet',.12);}
  if(g.x>670){g.phase='gone';g.vx=0;}
 }else if(g.phase==='crouch'){
  g.y=716+spring(g.phaseTime-.08,16,.04);
  if(g.phaseTime>=.28){g.phase='vault';g.phaseTime=0;}
 }else if(g.phase==='vault'){
  // A ballistic leap with one half-turn. Finish with six feet on the underside.
  const u=Math.min(1,g.phaseTime/.58);
  g.x=g.startX+(450-g.startX)*u;
  g.y=716-(716-g.ceiling-44)*u*(2-u);
  g.flip=smooth((u-.12)/.7);
  if(u===1){g.phase='make';g.phaseTime=0;g.made=0;cue(s,'click',.65);}
 }else if(g.phase==='escape'){
  const u=Math.min(1,g.phaseTime/.68);
  g.x=450+128*smooth(u);
  if(u===1){g.phase='detach';g.phaseTime=0;cue(s,'globeFeet',.32);}
 }else if(g.phase==='detach'){
  const u=Math.min(1,g.phaseTime/.52);
  g.y=g.ceiling+44+(716-g.ceiling-44)*u*u;
  g.flip=1-smooth((u-.1)/.72);
  if(u===1){g.phase='landing';g.phaseTime=0;cue(s,'globeBounce',.45);}
 }else if(g.phase==='landing'){
  const t=g.phaseTime;
  g.y=716+12*(1-Math.max(0,1-t/.04)**2-smooth((t-.04)/.10));
  if(t>=.14){g.phase='run';g.phaseTime=0;g.vx=150;cue(s,'globeFeet',.24);}
 }else if(g.phase==='make'){
  const pose=fabrication(g);
  for(const [at,name,gain] of [[.14,'globeWake',.3],[.58,'click',.42],[1.38,['globeBounce','lever','click'][g.made],.55]]){
   if(g.phaseTime>=at&&g.phaseTime-dt<at)cue(s,name,gain,pose.x,pose.bottom);
  }
  if(g.phaseTime>=1.6){
   const {id,type,x}=supplies[g.made++];
   s.items.push({id,type,x,y:716});
   g.phaseTime=0;
   if(g.made===supplies.length){g.lensAt=s.time;g.phase='escape';}
  }
 }
 // Local +X points left while the chassis is inverted.
 g.distance+=(g.flip===1?-1:1)*(g.x-oldX);
}
export const sewerGlobeIntro=s=>s.level.mechanic==='sewer'&&s.machine.globe?.phase!=='gone'&&s.machine.globe?.made==null;
export const orbGlow=g=>g.phase==='gone'?0:g.made===3?1-smooth((g.x-578)/92):1;
export function sewerGlobeCamera(s,fallback){
 if(s.level.mechanic!=='sewer')return fallback;
 const g=s.machine.globe;
 if(sewerGlobeIntro(s))return {x:Math.min(322,270+Math.max(0,g.x-320)*.4),y:598,vx:0,vy:0};
 if(g?.phase!=='make')return fallback;
 // Frame both the work and the landing until the player leaves the bay.
 const w=1-smooth((fallback.x-465)/145);
 return {...fallback,x:fallback.x+Math.max(0,322-fallback.x)*w,y:fallback.y+(598-fallback.y)*w};
}
export function sewerGlobeViewport(s,view){if(!sewerGlobeIntro(s)||view.width>=500)return view;return {...view,width:500,height:Math.round(view.height*500/view.width)};}
