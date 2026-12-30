// Shared by climbing and camera controls: directional actions have priority.
export function ladderAtHero(level,hero){
 return (level.ladders||[]).find(l=>Math.abs(hero.x-l.x)<26&&hero.y+44>=l.top-5&&hero.y+44<=l.bottom+5)||null;
}

// Plan before collision integration, commit afterwards with finishClimb so a
// passenger inherits the exact displacement, including a stop or reversal.
export function planClimb(s,h,input,dt,eligible=true){
 const k=h.id===s.active&&input||{};
 const l=eligible&&!h.magnet&&ladderAtHero(s.level,h);
 if(!l||k.left||k.right||k.jump||k.sword){h.climbing=false;return null}
 if(k.up||k.down)h.climbing=true;
 if(!h.climbing)return null;
 h.rungOrigin=l.top;
 h.rungBottom=l.bottom;
 const dir=Number(!!k.down)-Number(!!k.up);
 const speed=h.underwater?135:150;
 h.moveX=h.vx=0;h.vy=-1250*dt;
 return {h,x:l.x,y:Math.max(l.top-44,Math.min(l.bottom-44,h.y+dir*speed*dt))};
}
export function planClimbs(s,input,dt){
 return s.heroes.map(h=>planClimb(s,h,input,dt)).filter(Boolean);
}
