// Row 5 is the first solid rung pixel. Two native pixels further in is its grip.
export function ladderContacts(y,top,id,raised){
 const depth=Math.round(y/2)+22-Math.round(top/2);
 const phase=((depth-5)%26+26)%26,r=phase%13;
 const edge=depth<5;
 return {cell:(id===2&&raised?32:0)+(edge?26+Math.max(0,depth):phase),
  handX:edge||phase<13?33:46,handY:edge?51-Math.max(0,depth):46-r,
  bootX:phase<13?44:35,sole:70-r};
}
