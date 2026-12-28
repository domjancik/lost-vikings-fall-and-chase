import {loadImage,imageReady} from './image-loader.js';

const atlas=typeof Image==='undefined'?null:loadImage('assets/dialogue/speakers.png');
const cast=['ERIK','BALEOG','OLAF','KNUT','ASTRID','EINAR','HAKON','TORSTEN','RUNA','HALLDOR'];
// Portrait well and cloth, indexed in sheet order.
const dyes=[
 ['#a34330','#46212b'],['#355c90','#202e50'],['#478064','#183639'],
 ['#894462','#402039'],['#298088','#153743'],['#56688a','#292e48'],
 ['#95552a','#422833'],['#71638b','#302741'],['#357c74','#153743'],['#9c4244','#46212b']
];

// Five-bit rows. Two extra rows below the baseline for descenders.
const glyphs={};
function alphabet(chars,rows){
 rows.split(' ').forEach((row,i)=>glyphs[chars[i]]=row.split(',').map(Number));
}
alphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ',
 '14,17,17,31,17,17,17 30,17,17,30,17,17,30 15,16,16,16,16,16,15 30,17,17,17,17,17,30 31,16,16,30,16,16,31 31,16,16,30,16,16,16 14,17,16,23,17,17,15 17,17,17,31,17,17,17 7,2,2,2,2,2,7 7,2,2,2,2,18,12 17,18,20,24,20,18,17 16,16,16,16,16,16,31 17,27,21,21,17,17,17 17,25,25,21,19,19,17 14,17,17,17,17,17,14 30,17,17,30,16,16,16 14,17,17,17,21,18,13 30,17,17,30,20,18,17 15,16,16,14,1,1,30 31,4,4,4,4,4,4 17,17,17,17,17,17,14 17,17,17,17,17,10,4 17,17,17,21,21,21,10 17,17,10,4,10,17,17 17,17,10,4,4,4,4 31,1,2,4,8,16,31');
alphabet('abcdefghijklmnopqrstuvwxyz',
 '0,0,14,1,15,17,15 16,16,30,17,17,17,30 0,0,7,8,8,8,7 1,1,15,17,17,17,15 0,0,14,17,31,16,14 3,4,15,4,4,4,4 0,0,15,17,17,17,15,1,14 16,16,30,17,17,17,17 1,0,1,1,1,1,1 1,0,1,1,1,1,1,1,6 8,8,9,10,12,10,9 2,2,2,2,2,2,1 0,0,26,21,21,21,21 0,0,30,17,17,17,17 0,0,14,17,17,17,14 0,0,30,17,17,17,30,16,16 0,0,15,17,17,17,15,1,1 0,0,11,12,8,8,8 0,0,7,8,6,1,14 4,4,15,4,4,4,3 0,0,17,17,17,17,15 0,0,17,17,17,10,4 0,0,17,17,21,21,10 0,0,17,10,4,10,17 0,0,17,17,17,17,15,1,14 0,0,31,2,4,8,31');
alphabet('0123456789',
 '14,17,19,21,25,17,14 2,6,2,2,2,2,7 14,17,1,2,4,8,31 30,1,1,14,1,1,30 2,6,10,18,31,2,2 31,16,16,30,1,1,30 14,16,16,30,17,17,14 31,1,2,4,8,8,8 14,17,17,14,17,17,14 14,17,17,15,1,1,14');
alphabet(".,!?:;'-/()+&…“”",
 '0,0,0,0,0,0,1 0,0,0,0,0,0,1,2 1,1,1,1,1,0,1 14,17,1,2,4,0,4 0,0,1,0,0,0,1 0,0,1,0,0,0,1,2 1,1,2 0,0,0,7 1,1,2,4,8,16,16 1,2,4,4,4,2,1 4,2,1,1,1,2,4 0,4,4,31,4,4 12,18,20,8,21,18,13 0,0,0,0,0,0,21 5,10,10 5,5,10');
Object.assign(glyphs,{'’':glyphs["'"],'‘':[1,2,2],'—':[0,0,0,31],'–':[0,0,0,31],'"':[5,5],' ':[0]});
const glyph=c=>glyphs[c]||glyphs['?'];
const advance=c=>c===' '?4:33-Math.clz32(Math.max(...glyph(c)));
const measure=s=>[...s].reduce((w,c)=>w+advance(c),0);
function lettering(g,s,x,y,k,color){
 for(const c of s){
  const rows=glyph(c),w=advance(c)-1;
  for(let j=0;j<rows.length;j++)for(let i=0;i<w;i++)if(rows[j]&(1<<(w-i-1))){
   g.fillStyle=color;g.fillRect(x+i*k,y+j*k,k,k);
  }
  x+=(w+1)*k;
 }
}

// Frame cells follow the game raster. Text cells must also have a whole
// physical pixel pitch at fractional browser zoom and display densities.
export function dialogueLayout(label,p,view,scale,dpr=1){
 const stride=scale>1.25||view.width<310*scale||view.height<240*scale?2:1;
 const k=scale*2/stride;
 const round=n=>Math.round(n/stride)*stride,up=n=>Math.ceil(n/stride)*stride;
 const step=Math.max(1,Math.round(dpr*Math.min(2.5,Math.max(1.8,k))));
 const font=step/(dpr*k),padding=8,margin=Math.ceil(8/k);
 const max=Math.floor((label.keepRightClear?Math.min(view.width,Math.max(190*k,p.x+16*k)):view.width)/k)-2*margin;
 const nameW=54,limit=Math.max(6*font,Math.min(max,Math.ceil(70+161*font))-nameW-padding*2);
 const rows=[];
 let at=label.prefix||0,start=at,w=0,space=-1;
 while(at<label.t.length){
  const c=label.t[at];
  if(c===' ')space=at;
  if(w+advance(c)*font>limit&&at>start){
   const end=space>start?space:at;
   rows.push({start,text:label.t.slice(start,end)});
   start=at=end+(end===space?1:0);space=-1;w=0;
  }else{w+=advance(c)*font;at++;}
 }
 rows.push({start,text:label.t.slice(start)});
 const lineHeight=Math.ceil(11*font);
 const width=up(nameW+padding*2+Math.max(46,...rows.map(l=>measure(l.text)*font)));
 const height=up(Math.max(58,rows.length*lineHeight+padding*2-2*font));
 const left=Math.max(up(margin),Math.min(-up(width-max-margin),round(p.x/k-width/2)));
 const top=up(Math.max(8,(label.insetTop??42)*scale)/k),gap=8;
 const bottom=-up(height+margin-view.height/k);
 // Keep the panel above the cast when its tail can still point down.
 const below=p.y/k<top+height*.55&&p.y/k+gap<=bottom;
 const row=Math.max(0,Math.min(bottom,Math.max(top,round(p.y/k)+(below?gap:-gap-height))));
 const tailX=Math.max(10,Math.min(width-11,Math.round(p.x/k)-left));
 const first=Math.floor((height-rows.length*lineHeight+2*font)/2);
 const x=left*k,y=row*k;
 const lines=rows.map((l,i)=>({...l,x:x+(nameW+padding)*k,y:y+(first+i*lineHeight)*k,width:measure(l.text)*step/dpr}));
 return {x,y,w:width*k,h:height*k,k,padding:padding*k,lineHeight:lineHeight*k,fontSize:7*step/dpr,lines,anchor:{x:p.x,y:p.y},tail:{x:(left+tailX)*k,y:below?y:y+height*k},
  cells:{left,row,width,height,above:below,tx:tailX,step}};
}

// The cloth, portrait and tail stay fixed through the entire line reveal.
const cache=new Map();
function sprite({width:w,height:h,above,tx},id,anonymous){
 const layer=document.createElement('canvas');layer.width=w;layer.height=h+8;
 const g=layer.getContext('2d'),[well,cloth]=dyes[id];
 g.imageSmoothingEnabled=false;
 if(above)g.translate(0,8);
 const ink='#110f1e',gold='#e9b660';
 function box(d,color){
  g.fillStyle=color;
  for(let j=d;j<h-d;j++){
   const cut=[6,4,3,2,1,1][Math.min(j-d,h-d-j-1)]||0;
   g.fillRect(d+cut,j,w-2*(d+cut),1);
  }
 }
 box(0,ink);box(1,'#88543b');box(2,gold);box(3,ink);box(4,cloth);
 g.fillStyle=well;
 for(let j=4;j<h-4;j++){
  const left=[10,8,7,6,5,5][Math.min(j-4,h-5-j)]||4;
  g.fillRect(left,j,50-left,1);
 }
 g.fillStyle=ink;g.fillRect(50,3,3,h-6);
 const mid=Math.floor((h-52)/2);
 g.fillRect(5,mid+39,45,11);
 g.fillStyle=gold;g.fillRect(51,4,1,h-8);
 g.fillStyle='#ffebac';g.fillRect(9,1,w-18,1);
 for(let i=0;i<8;i++){
  const dy=above?3-i:h-4+i;
  g.fillStyle=ink;g.fillRect(tx-7+i,dy,15-i*2,1);
  if(i<7){g.fillStyle=gold;g.fillRect(tx-6+i,dy,13-i*2,1);}
  if(i<6){g.fillStyle=tx<51?well:cloth;g.fillRect(tx-5+i,dy,11-i*2,1);}
 }
 if(anonymous)lettering(g,'?',17,mid+6,4,'#ffdc89');
 else g.drawImage(atlas,id%5*40,Math.floor(id/5)*40,40,40,7,mid,40,40);
 return layer;
}

export function drawConversation(g,label,p,view,scale,count,dpr,screen){
 const anonymous=label.speaker==='VOICE';
 const id=cast.indexOf(anonymous?'KNUT':label.speaker);
 if(id<0||!imageReady(atlas))return null;
 const panel=dialogueLayout(label,p,view,scale,dpr);
 const {k,cells,lines}=panel;
 const {left,row,width,height,above,tx,step}=cells;
 const key=[label.speaker,width,height,above,tx].join('/');
 if(!cache.has(key)){
  if(cache.size>=4)cache.delete(cache.keys().next().value);
  cache.set(key,sprite(cells,id,anonymous));
 }
 const frame=screen||g,pitch=screen?Math.round(k/scale):k*dpr;
 frame.save();frame.resetTransform();frame.imageSmoothingEnabled=false;
 frame.drawImage(cache.get(key),left*pitch,(row-(above?8:0))*pitch,width*pitch,(height+8)*pitch);
 frame.restore();
 const px=screen?pitch*g.canvas.width/screen.canvas.width:k*dpr;
 const py=screen?pitch*g.canvas.height/screen.canvas.height:k*dpr;
 const name=label.speaker,mid=Math.floor((height-52)/2);
 const nameStep=Math.max(1,Math.floor(Math.min(44*px/measure(name),10*py/7,px+.5)));
 g.save();g.resetTransform();
 // Lower priority labels live on this overlay, above the world framebuffer.
 // Keep them behind the panel while preserving the rounded corners.
 if(screen){
  g.clearRect(Math.round((left+6)*px),Math.round(row*py),Math.round((width-12)*px),Math.round(height*py));
  g.clearRect(Math.round(left*px),Math.round((row+6)*py),Math.round(width*px),Math.round((height-12)*py));
 }
 lettering(g,name,Math.round((left+27)*px-measure(name)*nameStep/2),
  Math.round((row+mid+44.5)*py-3.5*nameStep),nameStep,'#ffdc89');
 for(const line of lines){
  const part=line.text.slice(0,Math.max(0,count-line.start));
  lettering(g,part,Math.round(line.x/k*px),Math.round(line.y/k*py),step,'#fff2cf');
 }
 g.restore();
 return panel;
}
