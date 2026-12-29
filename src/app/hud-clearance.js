import {feedbackLift} from './hero-feedback.js';

// World rectangles use the same projection as the main canvas. Rooms can
// register additional moving contacts on the frame's viewport during draw.
export function hudOverlap(box,areas,pad=0){
 return areas.some(a=>box.x<a.x+a.w+pad&&box.x+box.w>a.x-pad&&
  box.y<a.y+a.h+pad&&box.y+box.h>a.y-pad);
}

export function hudAreas(s,heroes,view){
 const areas=view.contacts||[];
 for(const h of heroes)if(!h.dead)
  areas.push({x:h.x-32,y:h.y-48-feedbackLift(h),w:64,h:94+feedbackLift(h)});
 for(const i of s.items||[])if(!i.collected)areas.push({x:i.x-14,y:i.y-16,w:28,h:32});
 const exit=s.level.exit;
 if(exit)areas.push({x:exit.x-42,y:exit.y-100,w:84,h:110});
 return areas;
}

export function createHudClearance(canvas){
 const nodes=[...document.querySelectorAll('.hero-card,#hint,#clue,.game-top,.mobile-controls button')];
 let layout,mode;
 const invalidate=()=>{layout=null};
 const observer=new ResizeObserver(invalidate);
 for(const node of [canvas,...nodes])observer.observe(node);
 window.addEventListener('resize',invalidate);
 return (view,x,y,areas)=>{
  // Read positions only on layout changes, before writing any opacity.
  const key=document.body.classList.contains('orchard-exit');
  if(!layout||mode!==key){
   mode=key;
   const frame=canvas.getBoundingClientRect();
   layout=nodes.map(node=>{
    const b=node.getBoundingClientRect();
    return {node,x:(b.left-frame.left)/frame.width,y:(b.top-frame.top)/frame.height,
     w:b.width/frame.width,h:b.height/frame.height};
   });
  }
  for(const b of layout){
   const box={x:x+b.x*view.width,y:y+b.y*view.height,w:b.w*view.width,h:b.h*view.height};
   const active=b.node.classList.contains('clear-view');
   const next=!!(b.w&&b.h&&hudOverlap(box,areas,active?12:4));
   if(next!==active)b.node.classList.toggle('clear-view',next);
  }
 };
}
