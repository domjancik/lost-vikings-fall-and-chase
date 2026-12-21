import {prepareMotion,integrateMotion,finishClimb} from '../../core/movement.js';
import {ladderAtHero} from '../../core/ladder-context.js';
import {startBash} from '../../core/bash.js';

export const nurseryLevel={
 name:'THE PATTERN NURSERY',mechanic:'nursery',subtitle:'The cup changes first. Then your hands.',
 story:['The makers turn out perfect copies. One cup still has a crooked handle.'],
 hint:'Block the carriers beside the brick feeder, then build. Climb and leave a friend on the brass pedal. Roll under the lifted press and bring the spindle to the cart. Hook to the high perch, then haul. Kick from the red post and cut the rope in flight. Gather at the orb.',
 worldWidth:2000,worldTop:0,worldBottom:1260,deathY:1320,
 floors:[{x:0,y:1080,w:2000}],platforms:[{x:80,y:540,w:1840},{x:680,y:880,w:160},{x:1650,y:390,w:190}],
 ladders:[{x:764,top:540,bottom:880}],exit:{x:1000,y:1080,w:180}
};
export const forms=[['ROLL','BRAKE'],['BUILD','BLOCK'],['HOOK','HAUL'],['KICK','CUT']];
export const fields=[[480,454,'#ffbf56'],[480,970,'#ff7952'],[1520,454,'#63ffda'],[1520,970,'#ff94b5']];
// One contour for physics, world masks, moving objects and character wipes.
export function span(i,y){
 const [x,cy]=fields[i],dy=y-cy;
 if(Math.abs(dy)>=218)return null;
 const width=352*Math.sqrt(1-(dy/218)**2);
 return [x-width*(1+.05*Math.sin(dy*.06+i)),x+width*(1+.05*Math.cos(dy*.08+i))];
}
export function patternAt(x,y){
 const i=(x<1000?0:2)+(y<710?0:1),r=span(i,y);
 return r&&x>=r[0]&&x<=r[1]?i:-1;
}
export function setupNursery(s){
 s.level=nurseryLevel;s.turret=false;s.enemies=[];
 for(const h of s.heroes)Object.assign(h,{x:930+h.id*70,y:1036,ground:true,form:-1});
 s.machine={steps:0,building:false,bricks:0,feed:0,press:0,owner:null,loaded:false,
  cartX:1100,cartY:540,haul:null,drop:0,cut:false,weightY:878,open:0};
}
export function nurserySurfaces(s){
 return [...nurseryLevel.floors,...nurseryLevel.platforms,...Array.from({length:s.machine.steps},(_,i)=>({x:360+32*i,y:1060-20*i,w:32}))];
}
const near=(h,x,y,r=55)=>Math.abs(h.x-x)<r&&Math.abs(h.y+44-y)<12;
const move=(a,b,d)=>a+Math.sign(b-a)*Math.min(d,Math.abs(a-b));
function tell(s,message){s.feedback={message,sequence:(s.feedback?.sequence||0)+1};}
export function nurseryObjects(s){
 const m=s.machine;
 return [{id:'spindle',x:232,y:496,title:'PORCELAIN CORE',done:m.loaded||m.owner!==null,ready:m.owner===null&&!m.loaded,radius:62,
 run(){m.owner=s.active;return 'The core fits the empty carriage.';}},
 {id:'cradle',x:1100,y:496,title:'SEAT CORE',done:m.loaded,ready:m.owner===s.active,radius:68,
 run(){m.seatedBy=m.owner;m.owner=null;m.loaded=true;return 'The ring rises. Pull from the high landing.';}}];
}
function drive(s,dt){
 const m=s.machine;
 if(m.haul!==null){
  const driver=s.heroes[m.haul];
  if(!near(driver,1740,390,116))m.haul=null;
  else{
   m.cartX=move(m.cartX,1250,dt*Math.min(150,42+3*(1250-m.cartX)));
   if(m.cartX===1250){m.haul=null;m.drop=.001;tell(s,'The carriage is descending to the red workshop.');}
  }
 }
 if(m.drop){
  m.drop=Math.min(1,m.drop+dt*.31);
  const down=Math.min(1,m.drop*1.5),roll=Math.max(0,m.drop*3-2);
  m.cartY=540+540*down*down*(3-2*down);
  m.cartX=1250+290*roll*roll*(3-2*roll);
 }
 if(m.cut){
  m.weightY=move(m.weightY,1016,dt*(110+4*(m.weightY-878)));
  if(m.weightY===1016)m.open=Math.min(1,m.open+dt);
 }
 if(m.open>0)m.openedAt??=s.time;
 s.power=m.open===1;
 s.won=s.power&&s.heroes.every(v=>v.ground&&near(v,1000,1080,90));
}
export function nurseryStep(s,input,dt){
 const a=s.heroes[s.active],m=s.machine,primary=input.jump||input.sword,alt=input.action;
 s.time+=dt;s.cooldown=Math.max(0,s.cooldown-dt);
 const pedal=s.heroes.some(h=>near(h,916,540,45)||near(h,494,540,72)&&h.roll);
 m.press=move(m.press,pedal?1:0,dt*2);
 for(const h of s.heroes){
  h.swing=Math.max(0,(h.swing||0)-dt);h.poseTime=Math.max(0,(h.poseTime||0)-dt);
  if(h.form>=0){h.shieldUp=false;h.bash=0;h.bashBuffer=0;h.jumpBuffer=0;}
 }
 prepareMotion(s,a.form<0?input:{...input,jump:false,action:false},dt);
 if(a.form<0){
  startBash(s,dt);
  if(a.id===1&&primary)a.swing=.24;
  if(a.id===1&&alt&&!s.cooldown){a.bow=.28;s.cooldown=.35;s.shots.push({kind:'arrow',x:a.x,y:a.y,v:a.face*580});}
 }else if(a.form===0){
  if(primary)a.roll=true;
  if(alt)a.roll=false;
  if(a.roll){a.moveX=(input.left?-1:input.right?1:0)*310*dt;a.spin=(a.spin||0)+a.moveX/19;}
 }else if(a.form===1){
  if(alt){
   a.block=!a.block;
   if(a.block&&!near(a,344,1080,76))tell(s,'Stop the makers at the foot of the stairs.');
  }
  if(a.block)a.moveX=0;
  if(primary&&m.steps<10){
   a.block=false;
   if(!m.bricks&&!m.steps)tell(s,'Block the carriers at the foot of the stairs for bricks.');
   else if(near(a,344,1080,100)||m.steps)m.building=true;
   else tell(s,'Build beside the brick feeder.');
  }
 }else if(a.form===2){
  if(primary&&!a.hook){a.hook={x:a.x,y:a.y,t:0};a.face=1;}
  if(alt){
   if(!m.loaded)tell(s,'Seat the porcelain core in the carriage first.');
   else if(!near(a,1740,390,116))tell(s,'Hook onto the upper ring for leverage.');
   else if(!m.drop){m.haul=a.id;a.face=-1;}
  }
 }else{
  if(primary&&a.ground){
   const kick=Math.abs(a.x-1376)<66;
   a.vy=kick?-820:-460;a.ground=false;a.kick=kick;
   if(kick){a.face=1;a.vx=350;}
  }
  if(a.kick&&!a.ground)a.moveX=dt*260;
  if(alt){a.poseTime=.35;if(m.drop<1)tell(s,'There is no carriage beneath the casting.');}
  if(a.poseTime&&a.kick&&m.drop===1&&Math.abs(a.x-1540)<86&&a.y+44<883)m.cut=true;
 }
 for(const p of s.shots)p.x+=p.v*dt;
 s.shots=s.shots.filter(p=>p.x>0&&p.x<2000);
 if(input.interact)for(const o of nurseryObjects(s))if(o.ready&&near(a,o.x,540,o.radius))tell(s,o.run());
 // Stopping a carrier at the feeder diverts its load onto the stair.
 const stop=s.heroes.some(h=>h.block&&near(h,344,1080,76));
 m.feed+=dt*.9;
 if(m.feed>=1){
  m.feed-=1;
  if(stop&&m.bricks+m.steps<10){
   m.bricks=10-m.steps;m.unloadAt=s.time;
   tell(s,'The bricks are stacked. Build from the foot of the stairs.');
  }
 }
 if(m.building&&m.bricks>0&&m.steps<10&&s.time-m.unloadAt>.55){
  m.lay=(m.lay||0)+dt;
  if(m.lay>=.27){m.steps++;m.bricks--;m.lay=0;}
 }
 const climbs=[];
 for(const h of s.heroes){
  const l=ladderAtHero(s.level,h);
  if(h===a){
   if(l&&(input.up||input.down))h.climbing=true;
   if(input.left||input.right||primary)h.climbing=false;
  }
  if(h.climbing&&l){
   const dir=h===a?Number(!!input.down)-Number(!!input.up):0;
   climbs.push([h,l.x,Math.max(l.top-44,Math.min(l.bottom-44,h.y+dir*164*dt))]);h.moveX=0;
  }
  // A retracted press leaves clearance for the curled form only. Always let it back out.
  if(near(h,494,540,78)&&h.x>=566&&h.moveX<0&&(!h.roll||m.press<.98)){
   h.moveX=0;h.vx=0;
   if(!h.stopped)tell(s,h.roll?'Someone needs to stand on the brass pedal.':'Curl up to fit under the press.');
   h.stopped=true;
  }else h.stopped=false;
  if(h.x<566&&h.y<540&&h.form===0)h.roll=true;
  if(h.y<540&&h.x<114)h.moveX=Math.max(h.moveX,0);
  if(h.ground&&!h.climbing&&h.moveX>0&&h.x>=340&&h.x<680&&h.y+44>=880){
   const step=Math.min(m.steps,Math.floor((h.x+h.moveX+15-360)/32)+1);
   const rise=h.y+44-(1080-20*step);
   if(rise>0&&rise<=21)h.y-=rise;
  }
 }
 integrateMotion(s,nurserySurfaces(s),[],dt);
 for(const args of climbs)finishClimb(s,...args,input);
 for(const h of s.heroes){
  if(h.hook){
   const k=h.hook;k.t=Math.min(1,k.t+dt*1.42);
   const u=k.t*k.t*(3-2*k.t);
   h.x=k.x+(1740-k.x)*u;h.y=k.y+(346-k.y)*u-80*Math.sin(Math.PI*u);
   h.vy=h.vx=0;h.ground=k.t===1;if(h.ground)h.hook=null;
  }
  h.hauling=m.haul===h.id;
  h.laying=h.form===1&&m.building&&m.steps<10&&near(h,344,1080,100);
  if(h.ground)h.kick=false;
  const f=patternAt(h.x,h.y+22);
  if(f!==h.form){h.form=f;h.roll=h.block=false;h.changed=s.time;}
 }
 drive(s,dt);
}
