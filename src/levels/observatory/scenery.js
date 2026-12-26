import {loadImage,imageReady} from '../../render/image-loader.js';
import {snapPixel} from '../../render/pixel-grid.js?v=arc46';
import {drawTerrain,terrainReady,lightCachedTread} from '../../render/terrain-render.js?v=depth146';
import {drawConnection,connectionsReady} from '../../render/connection-render.js?v=connections53';

const sky=loadImage('assets/observatory/sky.png');
const arcade=loadImage('assets/observatory/arcade.png');
const masonry=loadImage('assets/depth94/b-native.png');
const brass=loadImage('assets/clockwork69/parts.png');
const width=1440, floor=770, bottom=880; // Native coordinates inside the architecture pass.

// Reflect only the overscan. Keep the optical centre fixed as the view changes
// size and the original pixel pitch even on a screen wider than the plane.
function plane(c,image,camera,view,dx,dy,centreY){
 if(!imageReady(image))return;
 const w=image.naturalWidth*2,h=image.naturalHeight*2;
 const cx=camera.x+view.width/2,cy=camera.y+view.height/2;
 const x=snapPixel(cx+(width-cx)*dx-w/2);
 const y=snapPixel(cy+(bottom-cy)*dy+centreY-h/2);
 for(let i=Math.floor((camera.x-x)/w);x+i*w<camera.x+view.width;i++){
  c.save();
  c.translate(x+i*w,y);
  if(i%2){c.translate(w,0);c.scale(-1,1);}
  c.drawImage(image,0,0,w,h);
  c.restore();
 }
}

function rect(c,colour,x,y,w,h){
 c.fillStyle=colour;
 c.fillRect(x,y,w,h);
}

// Clockwork's rear wall cell. Clip the last course instead of rescaling it.
function stone(c,x,y,w,h){
 for(let j=0;j<h;j+=52)for(let i=0;i<w;i+=54){
  const a=Math.min(w-i,54),b=Math.min(h-j,52);
  c.drawImage(masonry,197,10,a,b,x+i,y+j,a,b);
 }
 rect(c,'#24203959',x,y,w,h);
}

const dark='#181926',edge='#46383b',lit='#bb8254';
function collar(c,x,y,w){
 const left=x-w/2;
 rect(c,dark,left,y,w,10);
 rect(c,'#704938',left+1,y+1,w-2,6);
 rect(c,lit,left+1,y+1,w-2,1);
 rect(c,edge,left+2,y+3,w-4,3);
 for(const u of [left+3,x-2,left+w-7]){
  rect(c,dark,u,y+2,5,5);
  rect(c,lit,u,y+2,4,3);
  rect(c,'#805139',u+1,y+3,3,3);
 }
}

function pier(c,x,y,end){
 const h=end-y;
 rect(c,dark,x-18,y,36,h);
 stone(c,x-16,y,32,h);
 for(const u of [x-14,x+8]){
  rect(c,dark,u-1,y,8,h);
  rect(c,'#503739',u,y,6,h);
  rect(c,'#865942',u+2,y,3,h);
  rect(c,lit,u+4,y,1,h);
 }
 for(let j=end-92;j>y+24;j-=96)collar(c,x,j,36);
 collar(c,x,y,48);
 collar(c,x,y+10,40);
 collar(c,x,end-18,40);
 collar(c,x,end-10,48);
}

// Radial joints and concentric lips share an integer silhouette. The inner
// bevel faces the light from the right, leaving the soffit in cool shadow.
function arch(c,x,y){
 const faces=['#47404a','#55454a','#504552','#5d5154'];
 for(let v=0;v<=146;v++)for(let u=-146;u<=146;u++){
  const r=Math.floor(Math.hypot(u,v));
  if(r<125||r>146)continue;
  const joint=(Math.atan2(v,u)/Math.PI)*23;
  let colour=faces[Math.floor(joint)%4];
  if(r===125||r===146||r===132||r===143)colour=dark;
  else if(r<129)colour=u<0?'#916249':'#292938';
  else if(r<132||r>143)colour=r===131||r===145?lit:'#674337';
  else if(joint%1<.07)colour=dark;
  else if(joint%1<.14||r===142)colour='#78605a';
  rect(c,colour,x+u,y-v,1,1);
 }
}

function serviceBay(c){
 c.save();
 c.scale(.5,.5);
 drawTerrain(c,{campaign:'story',round:5},0,floor*2,width*2,(bottom-floor)*2);
 c.restore();
 // Recess the bronze stringcourse below the continuous collision edge.
 rect(c,dark,0,floor+4,width,10);
 rect(c,'#7c5036',0,floor+5,width,2);
 rect(c,'#d29a57',0,floor+5,width,1);
 rect(c,'#865538',0,floor+12,width,1);
 for(let x=0;x<=width;x+=72)collar(c,x,floor+4,16);
 // Plumbed recess behind the walking edge, framed by the same ribs as the
 // windows above. Pipe ends disappear into the end piers.
 stone(c,0,floor+18,width,78);
 rect(c,'#0b1020ab',0,floor+18,width,78);
 c.save();
 c.scale(.5,.5);
 drawConnection(c,[[0,1620],[2880,1620]],'pipe');
 drawConnection(c,[[0,1704],[2880,1704]],'pipe');
 c.restore();
 for(const x of [144,720,1296])c.drawImage(brass,288,0,96,96,x-48,799,96,96);
 rect(c,'#12122055',0,floor+18,width,78);
 for(let x=0;x<=width;x+=288)pier(c,x,floor+16,bottom-13);
}

let architecture;
function fixed(){
 if(architecture)return architecture;
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=bottom;
 const c=canvas.getContext('2d');
 c.imageSmoothingEnabled=false;
 for(const x of [0,width-46])stone(c,x,0,46,floor);
 for(const x of [46,width-46])pier(c,x,-12,floor);
 for(let x=144;x<width;x+=288)arch(c,x,600);
 for(let x=0;x<=width;x+=288)pier(c,x,600,floor);
 stone(c,0,732,width,38);
 rect(c,dark,0,732,width,2);
 rect(c,'#89654b',0,734,width,1);
 serviceBay(c);
 architecture=canvas;
 return canvas;
}

export function scenery(c,s,camera,view){
 c.save();
 c.imageSmoothingEnabled=false;
 rect(c,'#182338',camera.x,camera.y,view.width+2,view.height+2);
 // Use spare overscan in narrow views to keep the ringed planet and the
 // setting sun on the two ends of the climb. Never magnify the source.
 const spare=Math.max(0,790-view.height);
 const pan=Math.min(.33,Math.max(.12,(1672-view.width)/Math.max(1,2880-view.width)));
 plane(c,sky,camera,view,pan,.15+spare*.00042,0);
 // Keep the skyline's bottom behind the parapet when the camera first
 // sees it. At that instant camera centre y = 1464 - view.height/2.
 const half=view.height/2;
 plane(c,arcade,camera,view,.45,.38,half-240+4+.38*(1464-half-bottom));
 rect(c,'#17152d38',camera.x,camera.y,view.width+2,view.height+2);
 const ready=terrainReady()&&connectionsReady()&&imageReady(masonry)&&imageReady(brass);
 if(ready)c.drawImage(fixed(),0,0,width*2,bottom*2);
 if(ready)lightCachedTread(c,{campaign:"story",round:5},0,floor*2,width*2,(bottom-floor)*2);
 c.restore();
 return ready&&imageReady(sky)&&imageReady(arcade);
}
