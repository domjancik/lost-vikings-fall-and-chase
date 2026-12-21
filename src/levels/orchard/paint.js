import {axle,bucket,floor,prompt,streamX} from './model.js';
const pi=Math.PI, {round:R,sin,cos}=Math;
const crops={
 wheel:[75,3,753,763], ladder:[744,748,202,458], brace:[981,749,246,466],
 bell:[325,791,155,238], cup:[54,835,240,135], lock:[875,4,319,415],
 weight:[923,424,194,304], pulley:[521,795,167,201], clay:[53,1011,482,205]
};
const rows=[0,172,338,510,690,841,1024];
// Centre each pose on its body, including the sword extension and tool arc.
const origins=[
 [111,304,495,686,877,1066,1259,1446],
 [109,303,480,675,858,1043,1241,1439],
 [88,281,473,663,855,1043,1232,1425],
 [86,287,476,655,842,1032,1225,1422],
 [92,287,477,670,859,1050,1235,1430],
 [74,266,450,649,827,1020,1210,1414]
];
function register(image){
 const a=document.createElement('canvas');a.width=image.width;a.height=image.height;
 const c=a.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
 const {data}=c.getImageData(0,0,a.width,a.height);
 return origins.map((xs,r)=>xs.map((origin,i)=>{
  const left=r===3&&i===4?764:r===3&&i===5?962:192*i,right=r===3&&i===3?764:r===3&&i===4?962:192*(i+1);
  let feet=rows[r];
  for(let y=rows[r];y<rows[r+1];y++)for(let x=left;x<right;x++)
   if(data[(y*a.width+x)*4+3]>128)feet=y;
  return [left,rows[r],right-left,rows[r+1]-rows[r],origin-left,feet-rows[r]];
 }));
}
export async function assets(){
 const images=await Promise.all(['stage','mill','heroes','rest','details'].map(async n=>{
  const im=new Image();im.src='../../../assets/'+(n==='rest'?'vikings173/rest':'concepts/orchard/'+n)+'.png';
  await im.decode();return im;
 }));
 return [...images,register(images[2])];
}
export function renderer(canvas,[scene,mill,cast,rest,details,frames]){
 const g=canvas.getContext('2d',{alpha:false});
 const blit=(id,x,y)=>{const [a,b,w,h]=crops[id];g.drawImage(mill,a,b,w,h,R(x),R(y),w,h)};
 function pivot(id,x,y,angle,cx,cy){
  g.save();g.translate(R(x),R(y));g.rotate(angle);blit(id,-cx,-cy);g.restore();
 }
 function item(i,y,height,x,top){
  g.drawImage(details,i*192,y,192,height,R(x)-96,R(top),192,height);
 }
 function path(color,w,...pts){
  g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();
 }
 function cord(x,y,u,v,red=false){
  path('#281327',15,x,y,u,v);path(red?'#be2131':'#9a5225',10,x,y,u,v);
  g.setLineDash([6,5]);path(red?'#ff8870':'#ffd583',5,x-1,y,u-1,v);g.setLineDash([]);
 }
 function glow(x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
 }
 function label(x,y,str){
  g.font='bold 25px Georgia';g.textAlign='center';
  const w=R(g.measureText(str).width/2)+16;
  x=Math.max(w+5,Math.min(1667-w,x));
  g.fillStyle='#1b1124ee';g.fillRect(x-w,y-28,2*w,42);g.strokeStyle='#f6c878';g.lineWidth=2;g.strokeRect(x-w,y-28,w*2,42);
  g.fillStyle='#ffecb8';g.fillText(str,x,y+1);
 }
 function actor(s,h){
  if(h.away)return;
  const x=R(h.x),y=R(h.y),t=s.time;
  const phase=Math.max(0,Math.min(1,(t-.42-h.id*.25)*2.4));
  const air=h.id===0&&y<floor&&h.ride===null;
  const r=h.id*2+Number(air||!!h.action);
  const i=air?Math.min(7,Math.floor((t-h.jump)*9)):h.action?Math.min(7,Math.floor((.56-h.action)*14.28)):
   h.ride!==null?0:Math.abs(h.v)<15&&!h.stepping?0:Math.floor(h.walk/27)%8;
  const [a,b,w,d,ox,oy]=frames[r][i];
  if(h.ride===null&&!h.ladder){
   g.fillStyle='#2a0d24aa';g.beginPath();g.ellipse(x,y===151?153:floor,45,9,0,0,2*pi);g.fill();
  }
  g.save();g.translate(x,y);g.scale(h.facing,1);
  if(h.ladder&&y>151){
   const climb=Math.floor((floor-y)/23)%8;
   item(climb,10,170,0,-[163,159,159,155,164,159,158,154][climb]);
  }else if(phase===0)g.drawImage(rest,h.id*160,0,80,80,-160,-279,320,320);
  else if(phase===1)g.drawImage(cast,a,b,w,d,-ox,-oy,w,d);
  else{
   const top=R(-152*phase);
   g.save();g.beginPath();g.rect(-160,-300,320,300+top);g.clip();
   g.drawImage(rest,h.id*160,0,80,80,-160,-279,320,320);g.restore();
   for(let j=0;j<d;j+=6){
    const shift=R(18*sin(j*32+t*72)*sin(phase*pi));
    if(j-oy>=top)g.drawImage(cast,a,b+j,w,Math.min(6,d-j),shift-ox,j-oy,w,Math.min(6,d-j));
   }
   glow(0,top,125,'#8fffffe0');path('#ffe9a7',5,-76,top,76,top);
  }
  g.restore();
 }
 function sluice(s){
  const t=s.time;
  if(!s.water)return;
  let bottom=Math.min(floor,181+(t-s.water)*1150);
  for(let j=0;j<8;j++){
   const p=bucket(s,j);
   if(p.y<bottom&&Math.abs(p.x-streamX(p.y))<58)bottom=p.y-3;
  }
  for(let k=0;k<8;k++){
   const points=[];
   for(let y=181;y<=bottom;y+=5){
    points.push(R(streamX(y)+k*3+sin(y*.06-t*8+k*.3)*3-8),R(y));
   }
   if(points.length>2)path(['#18517c','#259ec7','#72e0ff','#ddfaff'][k%4],6,...points);
  }
  for(let j=0;j<58;j++){
   const f=(t*2.15+j*.618)%1;
   g.fillStyle=j%2?'#eaffff':'#87cde4';
   g.fillRect(R(streamX(bottom)+sin(j*32)*f*51),R(bottom-122*f+118*f*f),4,5);
  }
 }
 function mechanism(s){
  const t=s.time;
  g.save();g.beginPath();g.rect(0,0,1672,floor);g.clip();
  blit('brace',558,339);
  pivot('wheel',axle.x,axle.y,s.angle-pi/2,375,381);
  for(let i=0;i<8;i++){
   const p=bucket(s,i);
   const full=s.filled[i];
   if(p.y<floor+30)item(full?7:0,398,116,p.x,p.y-31);
  }
  g.restore();
  // Keep the floor drain level with the deck between the passing cups.
  g.fillStyle='#281928';g.fillRect(472,floor-3,108,14);
  g.drawImage(mill,937,188,108,14,472,floor-3,108,14);
  sluice(s);
  g.save();g.beginPath();g.rect(75,150,234,646);g.clip();
  blit('ladder',95,148);blit('ladder',95,581);g.restore();
  const age=t-(s.chips.at(-1)??0);
  const phase=s.dig===3?Math.min(7,4+Math.floor(age*10)):Math.max(0,s.dig*2-(age<.12?1:0));
  if(!s.water||age<.52)item(phase,692,126,390,104+(s.water?R(age*age*360):0));
  const lift=R(248*s.gate);
  // Bed the pulley frame into the arch on two braced timber uprights.
  g.save();g.beginPath();g.rect(1250,64,400,273);g.clip();
  blit('brace',1388,60);blit('brace',1538,60);g.restore();
  cord(1283,268+lift,1283,148);cord(1283,148,1555,148);cord(1555,148,1555,505-lift);
  g.drawImage(mill,990,756,222,54,1232,64,222,54);
  g.drawImage(mill,990,756,222,54,1438,64,222,54);
  item(0,850,160,1283,63);item(1,850,160,1555,63);
  blit('weight',1186,244+lift);
  g.save();g.beginPath();g.moveTo(1454,797);g.lineTo(1454,562);g.quadraticCurveTo(1550,440,1650,562);g.lineTo(1650,797);g.clip();
  blit('lock',1395,384-lift);g.restore();
  if(!s.cut){
   cord(1456,644-lift,1406,644-lift,true);cord(1406,644-lift,1406,790,true);
   glow(1406,705,47,'#ff4b20b0');
   g.save();g.translate(1406,718-lift/2);g.rotate(pi/2);g.beginPath();g.rect(-74,-48,148,96);g.clip();item(2,880,100,0,-50);g.restore();
  }else if(t-s.sever<.48){
   const k=(t-s.sever)/.48;
   cord(1456,644-lift,1406+k*90,712-lift,true);cord(1406,794,1406-k*60,712+k*82,true);
  }
  const swing=s.wind?sin(t*11)*.27*Math.min(1,s.wind):0;
  if(s.bell==='tree'){glow(898,130,100,'#ffbd3799');item(0,540,125,898,57)}
  if(s.bell==='held'){
   const h=s.crew[0],f=Math.min(1,(t-s.taken)*5);
   item(0,540,125,898*(1-f)+(h.x-65)*f,57*(1-f)+(h.y-137)*f);
  }
  if(s.bell==='shrine'){
   const f=Math.min(1,(t-s.hung)*3);
   g.save();g.translate(R(s.from*(1-f)+1061*f),R(676-115*f));g.rotate(swing);
   item(0,540,125,0,-10);g.restore();
  }
  if(s.wind>0){
   for(let i=0;i<6;i++){
    const f=((8-s.wind)*1.2+i/6)%1;
    g.strokeStyle='rgba(255,236,153,'+((1-f)*.85)+')';g.lineWidth=5;
    g.beginPath();g.arc(1061,635,18+f*260,0,2*pi);g.stroke();
   }
  }
 }
 return function paint(s,z,cam){
  const hero=s.crew[s.active],w=R(1672/z),h=R(941/z);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const left=R(Math.min(1672-w,Math.max(0,cam.x-w/2))),top=R(Math.min(941-h,Math.max(0,cam.y-h/2)));
  g.imageSmoothingEnabled=false;
  g.save();g.translate(-left,-top);
  g.drawImage(scene,0,0);
  for(let i=0;i<43;i++){
   const x=R((i*213+s.time*(13+i%37))%1672),y=R((i*67+s.time*(11+i%29))%810);
   g.fillStyle=['#df5227','#feae31','#ffdf7f'][i%3];g.fillRect(x,y,R(5+3*sin(s.time*5+i)),4);
  }
  mechanism(s);
  for(const a of s.crew)if(a!==hero)actor(s,a);
  actor(s,hero);
  if(s.time>1.6&&!s.won){
   const x=R(hero.x),y=R(hero.y)-(hero.id===1||hero.ladder?186:148);
   const msg=prompt(s,hero);
   if(msg)label(x,hero.y<top+226?hero.y+48:y,msg);
   else if(y>=top+42){
    g.fillStyle='#ffdc71';g.strokeStyle='#381928';g.lineWidth=3;g.beginPath();
    g.moveTo(x-13,y-12);g.lineTo(x+13,y-12);g.lineTo(x,y+2);g.closePath();g.fill();g.stroke();
   }
  }
  g.restore();
  canvas.dataset.camera=JSON.stringify({zoom:z,width:w,height:h,left,top});
 };
}
