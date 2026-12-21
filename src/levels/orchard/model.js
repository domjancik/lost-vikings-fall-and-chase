export const floor=795, axle={x:628,y:550}, radius=338;
export const names=['Dizzy','First Samurai','Lemming'];
export function start(){
 return {time:0,active:2,angle:Math.PI/2,speed:0,dig:0,bell:'tree',wind:0,cut:false,gate:0,
  crew:[565,1120,138].map((x,id)=>({x,y:floor,id,facing:1,walk:0,v:0,vy:0,action:0,ride:null,ladder:false,away:false})),
  filled:Array(8).fill(false),chips:[],events:[]};
}
export function bucket(s,i){
 const a=s.angle+i*Math.PI/4;
 return {x:axle.x+Math.cos(a)*radius,y:axle.y+Math.sin(a)*radius};
}
export function streamX(y){return 450+Math.min(75,Math.sqrt(Math.max(0,y-181))*6)}
export function near(a,b,r){return Math.abs(a-b)<=r}
export function hint(s){
 if(s.dig<3)return 'Lemming   ·   Climb the ladder and break the cracked clay';
 if(s.bell==='tree')return 'Dizzy   ·   Jump into a rising scoop and leap for the bell';
 if(s.bell==='held')return 'Dizzy   ·   Bring the bell to the little shrine and use it';
 if(!s.cut)return 'Samurai   ·   Cut the red tether beside the portcullis';
 if(s.gate<1)return 'Ring the shrine bell to draw down the stone';
 return 'Bring everyone through the arch';
}
export function prompt(s,h){
 if(h.away)return '';
 if(h.id===2&&h.ladder&&h.y>153)return '↑ Climb';
 if(h.id===2&&h.y===floor&&near(h.x,196,92))return '↑ Ladder';
 if(h.id===2&&h.y<=155&&s.dig<3)return h.x<249?'→ Clay':'Dig';
 if(h.id===0&&h.ride!==null)return h.y<433&&h.x>773?'Jump':'Ride';
 if(h.id===0&&s.water&&s.bell==='tree'&&h.y===floor)return near(h.x,903,105)?'Jump':h.x<798?'→ Scoops':'← Scoops';
 if(h.id===0&&near(h.x,1062,108)&&h.y===floor&&s.bell==='held')return 'Hang bell';
 if(h.y===floor&&s.bell==='shrine'&&near(h.x,1062,108))return 'Ring';
 if(h.id===1&&!s.cut&&near(h.x,1412,143))return 'Slash';
 return '';
}
function ring(s){s.wind=8;s.events.push('bell')}
function hit(s,h){
 if(h.id===2&&h.y<=155&&h.x>=249&&s.dig<3){
  s.chips.push(s.time);s.dig++;if(s.dig===3)s.water=s.time;s.events.push(s.dig===3?'water':'chip');
 }
 if(h.id===1){
  if(!s.cut&&near(h.x,1412,143)){s.sever=s.time;s.cut=true;s.events.push('cut')}
  else if(s.bell==='shrine'&&near(h.x,1062,108))ring(s);
 }
}
export function tick(s,keys,dt){
 if(s.won)return;
 s.time+=dt;
 if(s.time<1.6)return;
 const sound=n=>s.events.push(n);
 const select=i=>{if(!s.crew[i].away&&s.active!==i){s.active=i;sound('pick')}};
 if(keys.select!=null)select(keys.select);
 if(keys.next)for(let i=1;i<=3;i++){if(!s.crew[(s.active+i)%3].away){select((s.active+i)%3);break}}
 s.wind=Math.max(0,s.wind-dt);
 s.speed+=((s.dig===3?-.74:0)-s.speed)*Math.min(1,dt*2);
 s.angle+=s.speed*dt;
 for(let i=0;i<8;i++){
  const p=bucket(s,i);
  if(p.y>floor)s.filled[i]=false;
  else if(s.water&&near(p.x,streamX(p.y),58)&&p.y<180+(s.time-s.water)*1150)s.filled[i]=true;
 }
 const previous=s.gate;
 if(s.wind>0||s.gate>=1)s.gate=Math.min(s.cut?1:.12,s.gate+dt*.62);
 else s.gate=Math.max(0,s.gate-dt*.35);
 if(previous<1&&s.gate===1)sound('gate');
 for(const h of s.crew){
  if(h.away)continue;
  const on=h.id===s.active,k=on?keys:{},dir=Number(!!k.right)-Number(!!k.left);
  const was=h.action;
  h.action=Math.max(0,h.action-dt);
  const contact=h.id===2?.18:.225;
  if(was>contact&&h.action<=contact)hit(s,h);
  h.stepping=false;
  if(h.id===2&&k.up&&near(h.x,196,92)&&h.y===floor){h.x+=Math.sign(196-h.x)*Math.min(300*dt,Math.abs(196-h.x));h.v=0;
   if(near(h.x,196,1)){h.ladder=true;h.x=196}}
  if(h.ladder){
   if(!h.action)h.y=Math.max(151,Math.min(floor,h.y+(k.down?1:k.up?-1:0)*dt*300));
   h.facing=1;
   if(k.up||k.down)h.walk+=dt*240;
   if(h.y===floor&&k.down)h.ladder=false;
   if(h.y===151&&dir)h.ladder=false;
  }
  if((k.use||k.act)&&near(h.x,1062,108)&&h.y===floor){
   if(h.id===0&&s.bell==='held'){s.bell='shrine';s.from=h.x-65;s.hung=s.time;ring(s);continue}
   if(s.bell==='shrine'&&(k.use||h.id!==1)){ring(s);continue}
  }
  if((k.act||k.use)&&h.id!==0&&!h.action){
   h.action=.56;
   if(h.id===2&&h.y===151)h.facing=1;
   if(h.id===1)h.facing=h.x>1412?-1:1;
   sound(h.id===1?'swing':'dig');
  }
  if(h.ladder)continue;
  if(h.id===2&&h.y===151){
   if(k.down&&!h.action){
    h.stepping=true;h.walk+=dt*260;h.facing=Math.sign(196-h.x)||1;
    h.x+=h.facing*Math.min(dt*260,Math.abs(196-h.x));
    if(near(h.x,196,1)){h.x=196;h.ladder=true}
    continue;
   }
   if(!h.action)h.x=Math.max(70,Math.min(302,h.x+dir*dt*260));
   if(dir&&!h.action){h.stepping=true;h.walk+=dt*260;h.facing=dir}
   continue;
  }
  const riding=h.ride!==null;
  if(h.id===0&&(k.act||k.use)&&(h.y===floor||riding)){
   h.ride=null;h.vy=-735+(riding?Math.min(0,s.speed*(h.x-axle.x)):0);h.jump=s.time;h.v=dir*320;
   sound('jump');
  }
  if(h.ride!==null){
   const p=bucket(s,h.ride);
   h.boardOffset*=Math.exp(-dt*16);h.x=p.x+h.boardOffset;h.y=p.y;
   if(h.y>=floor){h.ride=null;h.y=floor}
  }else{
   const target=dir*(h.id===0?390:335);
   h.v+=(target-h.v)*Math.min(1,dt*(on?15:24));
   if(!h.action){
    h.x=Math.max(57,Math.min(s.gate===1?1660:1395,h.x+h.v*dt));
    h.walk+=Math.abs(h.v)*dt;
    if(dir)h.facing=dir;
   }
   if(h.id===0){
    const y=h.y;
    h.vy+=dt*1690;h.y=Math.min(floor,h.y+h.vy*dt);
    if(h.y<145){h.y=145;h.vy=Math.max(0,h.vy)}
    if(h.y===floor)h.vy=0;
    if(h.vy>0&&s.dig===3&&s.bell==='tree'){
     for(let i=0;i<8;i++){
      const p=bucket(s,i);
      if(p.y<floor&&p.x>=axle.x-50&&near(h.x,p.x,102)&&y<=p.y+6&&h.y>=p.y-5){
       h.ride=i;h.boardOffset=h.x-p.x;h.y=p.y;h.v=h.vy=0;sound('land');break;
      }
     }
    }
   }
  }
  if(h.id===0&&s.bell==='tree'&&h.ride===null&&near(h.x,890,121)&&h.y<240){
   s.bell='held';s.taken=s.time;h.vy=Math.max(h.vy,-140);sound('collect');
  }
  if(s.gate===1&&h.x>1548&&h.y===floor){
   h.away=true;sound('exit');
   if(s.crew.every(c=>c.away))s.won=true;
   else if(on)select(s.crew.find(c=>!c.away).id);
  }
 }
}
