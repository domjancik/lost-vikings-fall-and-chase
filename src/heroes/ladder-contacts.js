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
