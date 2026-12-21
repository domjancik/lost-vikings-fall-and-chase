// Row 5 is the first solid rung pixel. Two native pixels further in is its grip.
export function ladderContacts(y,top,id,raised){
 const depth=Math.round(y/2)+22-Math.round(top/2);
 const phase=((depth-5)%26+26)%26,r=phase%13;
 const edge=depth<5;
 const lead=phase<13?0:13;
 const swap=!edge&&r>=11,half=swap?(lead+13)%26:lead;
 return {cell:(id===2&&raised?32:0)+(edge?26+Math.max(0,depth):phase),
  handX:id===2&&raised?47:edge||half===0?33:46,handY:edge?51-Math.max(0,depth):46-r+(swap?13:0),
  bootX:half===0?44:35,sole:70-r+(swap?13:0)};
}

// Distance keys for the current skin. A pair of rungs is 52 world units.
// Hold the whole drawing on its contacts until the next pull, including
// while reversing or stopped between keys. Simulation movement stays smooth.
export function climbKey(y,top,id,up){
 const depth=Math.round(y/2)-Math.round(top/2)+22;
 const step=Math.max(0,Math.round((depth-5)*2/13));
 const edge=depth<3,phase=edge?4:step%4;
 const anchor=edge?0:5+Math.floor(step*13/2);
 const raised=id===2&&up;
 return {
  cell:phase+(raised?5:0),y:2*(Math.round(top/2)+anchor-22),
  // At the top the boot is on the deck. There is no rung above it.
  handX:edge?null:raised?48:[46,id===0?32:29,32,id===0?48:50][phase],
  handY:edge?null:raised?[46,40,46,40][phase]:[33,40,33,40][phase],
  bootX:phase===2||phase===3?35:44,sole:phase===1||phase===3?64:70
 };
}
