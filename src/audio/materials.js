import {cupFactoryFrame} from '../levels/pub/cup-factory.js?v=pub139';
// The collision support takes precedence over the floor behind it.
const ironRooms=new Set(['cycle','momentum','clockwork','warden','freight','orbit','lode','observatory','nursery']);
export function footMaterial(s,h=s.heroes[s.active]){
 if(h.underwater||h.support==='current')return 'wet';
 if(h.support===2||h.support==='water-pontoon'||h.support==='ferry')return 'plank';
 if(h.magnet||/lift|clock-|orbit-|winch|brake|spring|bell|cart|warden-|cradle|furnace/.test(h.support))return 'iron';
 const room=s.level.mechanic;
 if(room==='alehall')return 'plank';
 if(room==='orchard')return h.y+44>=794?'dirt':'plank';
 if(room==='chair'&&s.machine.phase==='dawn'&&s.machine.age>=30)return 'plank';
 if(room==='sewer'&&h.y+44>=760&&(h.x>=2700||Math.abs(h.x-940)<55&&s.machine.jet?.pose>.1))return 'wet';
 if(room==='echo'){
  if(s.level.echo===2)return 'iron';
  if(h.support==='basket'||h.support==='ballast'||h.support==='sky-bed'||s.level.echo===1&&h.y+44>=1156)return 'dirt';
  if(s.level.echo===0&&h.support==='east'&&h.x>=1750)return 'dirt';
 }
 return ironRooms.has(room)?'iron':'boot';
}

// Snapshot mutable spark state before physics advances it in place.
export function energySnapshot(m){
 const p=m.spark;
 return p&&{x:p.x,y:p.y,flight:p.flight,dirX:p.dirX,dirY:p.dirY,speed:p.speed};
}
export function energyEdges(g,old,add){
 const p=g.energy,b=old.energy;
 if(!p&&!b){
  if(g.fuseX!=null&&g.fuse>0&&Math.ceil(g.fuse)!==Math.ceil(old.fuse))add('sparkFuse',g.fuseX,2);
  return;
 }
 const x=p?.x??b.x;
 if(!b)return add('sparkBurst',x,2);
 if(!p)return add('sparkReturn',x,2);
 if(p.flight&&!b.flight)add('sparkArc',x,2);
 if(!p.flight&&b.flight)add(g.sound!==old.sound&&g.sound?.name==='reflect'?'sparkMiss':'sparkLand',x,2);
 if(!b.flight&&!p.flight&&(g.sound!==old.sound&&g.sound?.name==='reflect'||Math.hypot(x-b.x,p.y-b.y)>90))add('sparkMiss',x,2);
 if(g.live!==old.live||g.cutoff!==old.cutoff||g.driving!==old.driving||g.routing&&!old.routing||g.divert&&!old.divert)
  add(g.driving===false&&old.driving||old.cutoff&&!g.cutoff?'sparkOff':'sparkLink',x,2);
 if(g.east&&!old.east||g.wasDocked&&!old.wasDocked||g.branch===1&&old.branch!==1||g.feed===1&&old.feed!==1&&!g.divert)add('sparkLand',x,2);
 if(g.build&&!old.build)add('sparkRebuild',x,2);
 if(!p.flight&&p.speed>0&&b.speed>0&&(p.dirX!==b.dirX||p.dirY!==b.dirY))add('sparkTurn',x,2);
}

// Heartbeats maintain existing voices. Only a few nearby sources are audible.
export function workingSounds(s,g,old,events){
 const t=s.time,room=s.level.mechanic;
 function work(x,volume=.54,pitch=1){
  events.push({name:'orbWork',x,id:x,volume,pitch});
 }
 if(g.energy){
  const p=g.energy;
  if(!p.flight){
   const travel=Math.min(1,Math.hypot(p.x-old.energy?.x,p.y-old.energy?.y)/(s.time-old.at||1)/310||0);
   events.push({name:'sparkFlow',x:p.x,id:2,pitch:.87+.48*travel,volume:.5+.5*travel});
  }
  if(g.build)work(room==='chair'?2220:2780,.86,1.14);
 }
 if(g.globe?.phase==='make'&&g.globe.phaseTime<.76)work(g.globe.x,.85);
 if(room==='alehall'&&[1,2].includes(cupFactoryFrame(s)))work(2120);
 if(room==='nursery'&&t%4>.75&&t%4<3.67)work(1000,.64);
 if(room==='echo'){
  if(g.ferry!==old.ferry)events.push({name:'floatMove',x:g.ferry});
  if(g.basket!==old.basket||g.lower!==old.lower)events.push({name:'motor',x:g.basket!==old.basket?1080:904});
 }
 if(g.moving&&room==='nightshift')events.push({name:'motor',x:1768});
 if(room==='suncrane'&&(g.x!==old.x||g.y!==old.y))events.push({name:'motor',x:g.x});
 if(room==='clockwork'&&(g.winding&&!g.catchWound||g.wheelMode==='docked'&&g.wheelAngle!==old.wheelAngle))events.push({name:'motor',x:g.wheel.x});
}

// Collect the actual visible fabrication passes, including the moving horizon.
// Many simultaneous makers share a single spatial bed, weighted toward the nearest.
const frames=new WeakMap();
export function beginPrintFrame(ctx,enabled){
 if(!enabled){frames.delete(ctx);return;}
 frames.set(ctx,{weight:0,pan:0,level:0});
}
export function printing(ctx,x,y,level){
 const frame=frames.get(ctx);
 if(!frame)return;
 const m=ctx.getTransform(),u=(m.a*x+m.c*y+m.e)/ctx.canvas.width,v=(m.b*x+m.d*y+m.f)/ctx.canvas.height;
 if(u<0||u>1||v<0||v>1)return;
 frame.weight+=level;frame.pan+=level*(u*2-1);
 frame.level=Math.max(frame.level,level);
}
export function printMix(ctx){
 const f=frames.get(ctx);
 return f?.weight?{pan:f.pan/f.weight,volume:f.level,id:'visible'}:null;
}
