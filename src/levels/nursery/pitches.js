// Keys include the requested world footprint. Each entry names a separate
// registered native cell. The shell aperture itself renders at 1:1.
export const pitches=[
 [2,20,18,20,18],[2,28,26],[2,32,32],[3,28,26],[3,32,48],[3,20,28],[3,26,42],
 [4,114,68,57,57],[5,130,140,65,65],[6,204,204],[6,76,76],[6,44,44],[6,38,38],
 [7,28,26],[7,54,54],[8,28,26],[8,34,26],[8,34,22],[8,36,26],[8,28,18],
 [9,40,40],[9,38,38],[10,102,126,63,63],[11,28,26],[11,80,86],
 [12,58,56],[13,68,68],[14,56,76,38,38]
].map(([id,w,h,width=w/2,height=h/2],index)=>({id,w,h,width,height,x:index%5*104,y:Math.floor(index/5)*104}));
