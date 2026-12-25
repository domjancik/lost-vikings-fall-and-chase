export function keyAction(key){return {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'primary',f:'primary',Enter:'primary',d:'secondary',x:'secondary',z:'sword',e:'interact',s:'interact',q:'item'}[key];}
export function createControls(){
 const held=new Map(),pending=new Set();
 return {
  press(action,source){if(!action||held.has(source))return;held.set(source,action);pending.add(action);},
  release(source){held.delete(source);},
  has(action){return [...held.values()].includes(action);},
  clear(){held.clear();pending.clear();},
  discard(){pending.clear();},
  consume(hero){const primary=pending.has('primary');const result={left:this.has('left'),right:this.has('right'),up:this.has('up'),down:this.has('down'),jump:primary&&hero!==1,sword:pending.has('sword')||(primary&&hero===1),action:pending.has('secondary'),interact:pending.has('interact'),item:pending.has('item')};pending.clear();return result;}
 };
}

export function cycleItem(h,direction=1){
 const size=h.inventory?.length||0;
 for(let step=1;step<size;step++){
  const slot=((h.itemSlot??0)+step*direction+size)%size;
  if(h.inventory[slot]){
   h.itemSlot=slot;
   return;
  }
 }
}

// Re-selecting a Viking cycles their bag, from HUD buttons or number shortcuts.
export function selectHudHero(s,id){
 if(!Number.isInteger(id)||!s.heroes[id])return false;
 if(s.active===id){cycleItem(s.heroes[id]);return true;}
 s.active=id;return false;
}

// Safari can begin selection/callouts from nested SMALL/SPAN labels during holds.
// Scope the guard to game chrome; native selects and readable dialog text still work.
export function bindControlSelectionGuards(root){
 const stop=e=>{const target=e.target?.closest?e.target:e.target?.parentElement;if(target?.closest('button,.mobile-controls,.crew,.game-top,#game,#game-labels,#hint'))e.preventDefault();};
 for(const event of ['selectstart','contextmenu','dragstart'])root.addEventListener(event,stop);
}
