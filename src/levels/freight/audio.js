// Observe actual transitions once. No repeated sounds from held action buttons.
export function createFreightSounds(){let state=null,old=null,lastCart=0;return s=>{
 if(s.level.mechanic!=='freight'){state=null;old=null;return [];}
 const g=s.machine,now={job:g.tender.job,flee:g.tender.flee,repairs:g.tender.repairs,vent:g.ventOpen,cell:g.cellInstalled,exhaust:g.exhaustOpen,shutter:g.shutter,rescue:g.rescue.map(Boolean),inspectors:g.inspectors.map(e=>({hp:e.hp,phase:e.phase})),cart:g.cart.x};
 if(state!==s){state=s;old=now;lastCart=s.time;return [];}
 const events=[],add=(name,x,id=0)=>events.push({name,x,id});
 if(!old.flee&&now.flee)add('impact',g.tender.x,1);
 if(now.job!==old.job||now.repairs>old.repairs)add('pump',g.tender.x);
 if(!old.vent&&now.vent)add('pump',480);
 if(!old.cell&&now.cell)add('unlock',1580,1);
 if(!old.exhaust&&now.exhaust)add('pour',2300);
 // The shared power cue marks the other end of this stroke.
 if(old.shutter===0&&now.shutter>0)add('shutterOpen',2690);
 for(let n=0;n<2;n++)if(!old.rescue[n]&&now.rescue[n])add('chain',[620,1840][n],1);
 for(const e of g.inspectors){const prior=old.inspectors[e.id];if(e.hp>0&&e.phase==='aim'&&prior.phase!=='aim')add('inspectorAim',e.x,e.id);if(e.hp<prior.hp)add(e.hp?'impact':'explosion',e.x,1);}
 if(s.time-lastCart>.35&&Math.abs(now.cart-old.cart)>.01){add('cart',g.cart.x);lastCart=s.time;}
 old=now;return events;
 };}
