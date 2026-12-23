// A reveal follows simulation time. Replays and pauses keep the same pose.
export function revealMechanism(s,kind,duration,focus){
 s.machine.reveal={kind,start:s.time,duration,focus,originX:s.heroes?.[s.active]?.x};
}
export function activeReveal(s){
 const event=s.machine?.reveal;
 if(!event)return null;
 const age=s.time-event.start;
 if(age<0||age>=event.duration)return null;
 return {...event,age};
}
export function panToMechanism(s,focus){
 const event=activeReveal(s);
 if(!event||event.focus.width)return focus;
 const {age,duration,focus:{y}}=event;
 const mix=Math.sin(Math.min(1,age/.75,(duration-age)/.75)*Math.PI/2)**2;
 return {...focus,y:focus.y+(y-focus.y)*mix,prevY:undefined,vy:0};
}
