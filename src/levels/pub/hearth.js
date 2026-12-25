import {drawHeat,heatGeometry} from '../../render/heat.js';
import {snapPixel as q} from '../../render/pixel-grid.js';

// architecture-native cell11 is 64px: broad base ends at exclusive row60.
// At its unchanged 128-world size and floor760 its cell origin is1106,640.
// The recess is rows33..37 between the side stones, above the front lip.
const opening={x:1140,y:706,w:54,h:10};
const heatBounds={x:1142,y:624,w:58,h:82};
const palette=['#ad522a','#d98938','#e8b961','#f0d59a'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function hearthFlames(time){
 const flames=[];
 for(let n=0;n<16;n++){
  const age=(time*(1.35+n%3*.19)+n*.173)%1;
  const x=q(1168+Math.sin(n*2.4+age*3)*19),h=q(4+(1-age)*(n%4+2));
  const y=clamp(q(716-h-age*2),opening.y,714);
  flames.push({x:clamp(x,opening.x,opening.x+opening.w-4),y,w:4,h:Math.min(h,716-y),color:palette[n%4]});
 }
 return flames;
}

export function alehallHearthGeometry(time,view){
 const flames=hearthFlames(time);
 const heat=heatGeometry(heatBounds,view??{...heatBounds,width:heatBounds.w,height:heatBounds.h},time);
 return{opening:{...opening},flames,heat};
}

export function drawAlehallHearth(c,s){
 const flames=hearthFlames(s.time);
 c.save();c.beginPath();c.rect(opening.x,opening.y,opening.w,opening.h);c.clip();
 for(const f of flames){c.fillStyle=f.color;c.fillRect(f.x,f.y,f.w,f.h);}c.restore();
 const {x,y,w,h}=heatBounds;
 const heat=drawHeat(c,s.time,x+w/2,y+h,w,h);
 return {opening,flames,heat,readbacks:0};
}
