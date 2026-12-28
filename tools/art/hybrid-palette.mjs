// Native PNG build pass. Never feed a previously reduced background back into G.
import {PNG} from 'pngjs';
import {planes,trainColors,applyColors} from './fall-palette.mjs';

export const materials=(`
07080f 0d0f18 111521 181c29 202634 2c3240 394251 304048
100d15 1b141b 251d21 31272b 283840 59484a 74605b 384850
1d100f 351d16 502e1d 6d4327 895932 ad7848 d39c63 efc38e
2b1811 49291a 673b20 90512a b66630 d78744 f5ad5b ffda92
392515 573b20 795628 9f7535 c69443 eab754 ffd877 fff2ad
260f17 481b20 732621 9b3424 c74a25 ef6324 ff942f ffc448
141a24 202c38 324456 485d6d 637f8e 88a6af b6cdd0 e0eeee
151326 292338 403448 5d4a60 806779 a28a92 c8b2ad eadbd0
0a2028 133a47 175966 227c89 32a1ae 58cad1 8ff2ed d9fffd
3d2926 60403a 8f5a48 f09058 d89270 f7ae84 ffcca1 ffe6c7
28221f 443c32 625848 817663 a4977f caba9c ebd7b4 fffce1
17202c 242f44 354462 4e6081 677ea4 879ec9 b3c5ea ffffff`).trim().split(/\s+/).map(s=>Array.from(Buffer.from(s,'hex')));

const names=(dir,list)=>list.split(' ').map(s=>dir+'/'+s);
const native=(dir,list)=>names(dir,list).map(s=>s+'-native');
const night=names('nightshift','sky middle twilight');
const echo=['echo/distance','echo/arcades'];
// Stable campaign IDs. Each Echo level occupies its own rows on two atlases.
export const rooms=[
 [11,['alehall135/coast-native'],native('alehall135','architecture props cup')],
 [10,['sewer125/environment-native'],[...native('sewer125','props grounded'),...names('sewer141','winch-fixed winch-rotor winch-axle valve-fixed valve-rotor valve-axle')]],
 [4,['water92/scene-native'],[...native('water92','machines cradle nozzle terrain flora'),'water87/link-native']],
 [2,['momentum68/scene'],[...names('momentum68','tiles arm relay hazards furnace bumper'),'momentum72/ball']],
 [3,['clockwork69/scene'],[...names('clockwork69','catch dock machine parts pin'),'clockwork71/tower']],
 [7,native('freight109','far middle'),[...native('freight109','machines cart cell'),...native('freight112','fan-housing fan-rotor burner-body burner-mouth')]],
 [5,['warden89/scene-native'],[...native('warden97','plunger emitter'),'warden105/cart-native']],
 [8,native('orbit113','far middle'),['orbit113/parts-native',...native('orbit121','gear hardware plate'),'shoes124/rack-native']],
 [9,native('lode123','far middle'),native('lode123','stator kit')],
 [0,['cycle52/scene'],names('cycle52','carrier machines fan')],
 [13,names('orchard','valley aqueduct'),names('orchard','garden masonry vault native-parts native-wheel hoist')],
 [12,['nursery/grid'],names('nursery','kit carriers')],
 [14,echo,['echo/lock']],[15,echo,['echo/bower']],[16,echo,[]],
 [17,names('observatory','sky arcade'),names('observatory','hardware station')],
 [21,['overload/distance'],['overload/kit']],
 [18,names('suncrane','sky middle twilight palace'),names('suncrane','hardware stone station')],
 [19,night,names('nightshift','hardware fittings workshop')],
 [20,['chair/dawn',...night],['chair/machine']]
];
export const common=['platform56/ladder','gate61/gate','terrain48/terrain','connections53/connections',
 'depth94/a-native','depth94/b-native','refraction62/lift','echo/kit'];

// Small but important accents can be absent from large, distant sky samples.
// Count them against the same 32 local slots, including on mixed atlases.
const accents={
 4:'252f29 313931 485437 747d37 a7a14c',
 13:'d00b14 ff3330 ffad00 ffe533 3b621c 81973c 044843 0c7366',
 15:'37542c 718139 a5ad40 ffd13a',
 20:'fff8c8 fff8a8 fff898'
};

function sample({data}){
 const visible=[];
 for(let i=0;i<data.length;i+=4)if(data[i+3]>=128)visible.push(i);
 const bytes=[];
 // Cap the influence of large skies. Use the same deterministic stride as the study.
 for(let i=0;i<visible.length;i+=Math.max(1,visible.length/18000)){
  const j=visible[Math.floor(i)];
  bytes.push(data[j],data[j+1],data[j+2],255);
 }
 return Buffer.from(bytes);
}
function crop(image,rect){
 if(!rect)return image;
 const [x,y,width,height]=rect,part=new PNG({width,height});
 PNG.bitblt(image,part,x,y,width,height,0,0);
 return part;
}
function paint(image,colors,rect){
 const part=crop(image,rect);
 part.data=applyColors(part.data,part.width,part.height,colors);
 if(rect)PNG.bitblt(part,image,0,0,part.width,part.height,rect[0],rect[1]);
}
export function roomColors(id,plates){
 const [,sky]=rooms.find(([room])=>room===id);
 const samples=sky.flatMap(name=>{
  const regions=planes.get(name)??[null];
  return (sky===echo?[regions[id-14]]:regions).map(rect=>sample(crop(plates.get(name),rect)));
 });
 const reserved=accents[id]?.split(' ').map(s=>Array.from(Buffer.from(s,'hex')))??[];
 return materials.concat(reserved,trainColors(Buffer.concat(samples),32-reserved.length));
}

export async function finishCampaign(prepared,read){
 const entries=new Map(prepared.map(item=>[item.source,item]));
 const file=name=>'assets/'+name+'.png';
 const write=(name,png)=>{entries.get(file(name)).bytes=PNG.sync.write(png,{deflateLevel:9})};
 function foreground(name,colors){
  const image=PNG.sync.read(entries.get(file(name)).bytes);
  paint(image,colors);
  write(name,image);
 }
 const plates=new Map(),palettes=new Map();
 for(const name of planes.keys()){
  plates.set(name,PNG.sync.read(await read('assets/palette-source/'+name+'.png')));
 }
 // Finish training every palette before mutating shared source planes.
 for(const [id] of rooms)palettes.set(id,roomColors(id,plates));
 for(const [name,png] of plates){
  const owners=rooms.filter(([,sky])=>sky.includes(name));
  // Workshop planes reused by the finale retain their original room's palette.
  (planes.get(name)??[null]).forEach((rect,i)=>{
   const [id]=owners[echo.includes(name)?i:0];
   paint(png,palettes.get(id),rect);
  });
  write(name,png);
 }
 for(const [id,,art] of rooms)for(const name of art)foreground(name,palettes.get(id));
 for(const name of common)foreground(name,materials);
 return palettes;
}
