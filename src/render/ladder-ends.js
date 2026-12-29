import {snapPixel} from './pixel-grid.js';
// Native copper returns, 24×23 (48×46 world). The outer uprights align
// with columns 0..3 and 20..23 of platform56. Both palms have purchase at
// 19 and 6 native pixels above the landing. Leave the walk-off clear.
const returnRows=[
 '..####..',
 '.#hhha#.',
 '#hapbah#',
 '#ha##ba#',
 '#ah#.#a#',
 ...Array(14).fill('#ah#.#b#'),
 '#ah##ba#',
 '#ahhaab#',
 '#ahbbpb#',
 '#ah#####'
];
let grips;
function railEnds(){
 if(grips)return grips;
 const c=document.createElement('canvas');
 c.width=24;c.height=returnRows.length;
 const g=c.getContext('2d');
 const colors={'#':'#09162e',b:'#603522',a:'#905132',h:'#f39057',p:'#ffcd82'};
 returnRows.forEach((row,y)=>{
  for(let x=0;x<row.length;x++){
   if(row[x]==='.')continue;
   g.fillStyle=colors[row[x]];
   g.fillRect(x,y,1,1);
   // Mirror the bend, but keep the shaft highlight on the same side
   // as the rung tile below it. Only the inner return closes at the base.
   if(y>=4&&(x===1||x===2))g.fillStyle=x===1?'#f18c54':'#945233';
   g.fillRect(23-x,y,1,1);
  }
 });
 return grips=c;
}
export function drawRailEnds(ctx,ladders){
 for(const l of ladders){
  if(l.entry||l.bottom<=l.top)continue;
  const x=snapPixel(l.x),y=snapPixel(l.top);
  // A second flight can occupy one side of the same landing.
  for(const side of [-1,1]){
   const blocked=ladders.some(other=>other!==l&&other.bottom===l.top&&
    Math.abs(other.x-(l.x+side*16))<32);
   if(blocked)continue;
   const u=side<0?0:16,left=x+side*16-8;
   if(l.wallMount){
    // Shallow bolted hooks on the winding assembly, no walk-off here.
    ctx.drawImage(railEnds(),u,0,8,6,left,y-12,16,12);
    ctx.drawImage(railEnds(),u,19,8,4,left,y,16,8);
   }else ctx.drawImage(railEnds(),u,0,8,23,left,y-46,16,46);
  }
 }
}
