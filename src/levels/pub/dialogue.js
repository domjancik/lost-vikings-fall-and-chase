import {snapPixel as q} from '../../render/pixel-grid.js';
export const PUB_PEOPLE={
 ASTRID:{x:954,y:694,row:0,phase:.1},
 EINAR:{x:1330,y:692,row:1,phase:1.7},
 HAKON:{x:1488,y:692,row:6,phase:3.2},
 RUNA:{x:1620,y:692,row:2,phase:2.3},
 TORSTEN:{x:440,y:694,row:4,phase:4.4},
 HALLDOR:{x:1540,y:692,row:3,phase:4.4}
};
export function speakerAnchor(s,name){
 const id=['ERIK','BALEOG','OLAF'].indexOf(name);
 if(id>=0){const h=s.heroes[id];return {x:q(h.x),y:q(h.y-42)};}
 const p=PUB_PEOPLE[name];return p?{x:p.x,y:p.y}:null;
}
export function formatDialogue(text,mobile=false){
 const keys=mobile?{primary:'ACTION',alt:'ALT',use:'USE',left:'LEFT',right:'RIGHT',olaf:'Olaf’s portrait'}:{primary:'Space / F',alt:'D',use:'E',left:'Left arrow',right:'Right arrow',olaf:'3 (Olaf)'};
 return text.replace(/\{(\w+)\}/g,(_,key)=>keys[key]||key);
}
export function dialogueLayout(s,camera,view){
 const d=s.machine.dialogue;if(!d||s.time>=d.until)return null;
 const anchor=speakerAnchor(s,d.speaker);if(!anchor||anchor.x<camera.x-20||anchor.x>camera.x+view.width+20)return null;
 // The panel can span a neighbour as well as the speaker. Clear Olaf's
 // raised shield and 8-native-pixel cups, including the arc to the table.
 const olaf=s.heroes[2];
 if(olaf.shieldUp&&Math.abs(olaf.x-anchor.x)<270)anchor.y=Math.min(anchor.y,q(olaf.y-60));
 const handoff=d.speaker==='ASTRID'&&['loading','carried'].includes(s.machine.cups.mode);
 return{kind:'speech',anchor,handoff,text:d.speaker+': '+formatDialogue(d.text,!!view.mobile),size:10,maxWidth:270,insetTop:view.insetTop??42};
}
