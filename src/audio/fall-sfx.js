// Seconds in assets/audio/fall-sfx/foley.wav. Source cuts are in cuts.json.
export const clips={
 rung:[0,0.29],
 wood:[0.31,0.32],
 knock:[0.65,0.48],
 rush:[1.15,0.47],
 strap:[1.64,0.4],
 clang:[2.06,1.01],
 raise:[3.09,0.61],
 slam:[3.72,0.74],
 keys:[4.48,0.83],
 tick:[5.33,0.17],
 latch:[5.52,0.58],
 snap:[6.12,0.265],
 chain:[6.405,0.615],
 rolling:[7.04,1.32],
 gear:[8.38,0.39],
 bell:[8.79,1.685],
 ting:[10.495,0.52],
 steam:[11.035,0.52],
 blast:[11.575,1.28],
 portal:[12.875,1.72],
 morph:[14.615,0.83],
 heavy:[15.465,1.97],
 door:[17.455,0.775],
 cut:[18.25,0.377],
 strain:[18.647,1.42],
 collapse:[20.087,1.66],
 drop:[21.767,0.535],
 flow:[22.322,1.69],
 pour:[24.032,1.29],
 clasp:[25.342,0.44],
 build:[25.802,0.82],
 bootL:[26.642,0.271],
 bootR:[26.933,0.35],
 land:[27.303,0.36],
 hit:[27.683,0.426],
 splash:[28.129,1.02],
 bubbles:[29.169,0.86],
 wash:[30.049,1.11],
 sword:[31.179,0.365],
 flap:[31.564,0.32],
 bow:[31.904,0.632],
 shot:[32.556,0.66],
 laser:[33.236,1.188],
 flame:[34.444,0.85],
 embers:[35.314,2.81],
 lowA:[38.144,0.254],
 lowB:[38.418,0.225],
 lowC:[38.663,0.23],
 midA:[38.913,0.19],
 midB:[39.123,0.215],
 midC:[39.358,0.21],
 highA:[39.588,0.18],
 highB:[39.788,0.165],
 highC:[39.973,0.145],
 plankL:[40.138,0.35],
 plankR:[40.508,0.35],
 cups:[40.878,1.17],
 cup:[42.068,0.42],
 dirtL:[42.508,0.44],
 dirtR:[42.968,0.5],
 ironL:[43.488,0.43],
 ironR:[43.938,0.46],
 motor:[44.418,7.81],
 burst:[52.248,1.86],
 hum:[54.128,2.69],
 link:[56.838,0.85],
 sparkTick:[57.708,0.63],
 release:[58.358,2.6],
 print:[60.978,6.31],
 arc:[67.308,0.75],
 contact:[68.078,0.17],
};
// Each entry selects a region of the mono bank, a mix gain and an optional playback rate.
// Spatial attenuation and character pitch from worldSoundOptions apply after these values.
export const fallCues={
 bubbles:['bubbles',.24,.84],intakeFlow:['flow',.22],glide:['steam',.09,.72],
 bag:['strap',.18,1.21],focus:['tick',.12,1.4],pause:['clasp',.22,.83],resume:['clasp',.2,1.26],
 plankL:['plankL',.16,1.26],plankR:['plankR',.16,1.26],
 ironL:['ironL',.18],ironR:['ironR',.18],dirtL:['dirtL',.13],dirtR:['dirtR',.13],
 wetL:['wash',.05,1.82],wetR:['splash',.043,2.02],
 motor:['motor',.14],sparkBurst:['burst',.48],sparkFlow:['hum',.17],
 sparkArc:['arc',.26],sparkLand:['contact',.31],sparkMiss:['contact',.24,.64],
 sparkTurn:['sparkTick',.085,1.05],sparkLink:['link',.31],sparkOff:['release',.22,1.4],
 sparkRebuild:['link',.16,.8],sparkReturn:['release',.37],orbWork:['print',.033,.92],
 sparkFuse:['sparkTick',.12,.86],floatMove:['rolling',.08,.62],
 talklowA:['lowA',.33],talklowB:['lowB',.33],talklowC:['lowC',.33],
 talkmidA:['midA',.29],talkmidB:['midB',.29],talkmidC:['midC',.29],
 talkhighA:['highA',.25],talkhighB:['highB',.25],talkhighC:['highC',.25],
 step:['bootL',.14],ladder:['rung',.22,1.35],jump:['rush',.19,1.04],land:['land',.5,.8],
 sword:['sword',.52],bow:['bow',.65],bash:['rush',.43,1.28],impact:['slam',.47,1.23],
 shieldRaise:['raise',.42,1.5],shieldLower:['strap',.42,.9],shieldHit:['clang',.55],reflect:['ting',.56],
 handoff:['strap',.35,1.18],useItem:['cut',.34,.87],
 hurt:['hit',.68,.72],death:['heavy',.7,.87],pickup:['keys',.42,1.3],heal:['bell',.34,1.6],
 explosion:['blast',.68],switch:['tick',.35],click:['snap',.27,1.6],start:['clasp',.46],
 portal:['portal',.43],arrival:['bell',.36,1.2],form:['morph',.36,1.35],lever:['snap',.5],
 lift:['motor',.15,.89],bell:['bell',.41],wrong:['knock',.31,.73],chain:['chain',.34,.82],
 pour:['pour',.37],forge:['flame',.46],pump:['steam',.33,.85],cart:['rolling',.14,1.08],lens:['ting',.41,.78],
 unlock:['latch',.49],plunger:['morph',.39,.87],shoot:['shot',.46],arrow:['laser',.47,1.45],
 gateStop:['slam',.43,.74],lowAir:['bubbles',.65,1.26],airPocket:['wash',.38],
 steamCharge:['build',.42,1.025],steamJet:['steam',.54,.53],laserCharge:['build',.52,1.37],
 inspectorAim:['build',.47,1.5],shutterOpen:['strain',.37,1.75],hookMiss:['knock',.36],
 hookRelease:['clasp',.41,.74],debrisWarning:['build',.53],cupThrow:['flap',.39],cupLand:['cup',.33,1.22],
 hallDoor:['door',.47],hallCups:['cups',.24,1.21],hallRope:['cut',.58],hallWood:['wood',.4],
 hallCreak:['strain',.52],hallCollapse:['collapse',.75],hallHearth:['embers',.19],hallGlobe:['tick',.1],
 sewerWood:['strain',.4,1.25],sewerLand:['slam',.64,.75],sewerDrip:['drop',.39],
 sewerClaw:['clang',.68,1.75],sewerBite:['snap',.47,.82],sewerCrawl:['chain',.32,1.34],
 sewerWater:['flow',.28],sewerSplash:['splash',.49],
 sewerHiss:['steam',.39,.63],sewerValve:['gear',.38,.85],sewerIgnite:['flame',.53],
 sewerChain:['chain',.43],sewerPour:['pour',.36,1.22],sewerLamp:['tick',.38,1.47],
 orbitLatch:['latch',.53,1.3],orbitReset:['morph',.4,.72],orbitRelease:['heavy',.62],
 magnetOn:['shot',.32,1.5],magnetOff:['laser',.33,1.63],magnetGrab:['clasp',.5],
 wardenCharge:['build',.61,.54],wardenLaser:['laser',.65],wardenDrop:['rush',.57,.69],
 wardenStomp:['collapse',.74,.9],wake:['wash',.32],embers:['embers',.22],
};

// Pulses renew the same sample cursor. Fade after the longest expected
// interval for this source, even if simulation stops without a final event.
const holds={lift:.28,motor:.28,floatMove:.28,cart:.61,sparkFlow:.28,orbWork:.28,intakeFlow:.28,glide:.28};
export const continuousCue=name=>Object.hasOwn(holds,name);

export function createFallFoley(){
 const loops=new Map();
 function stopLoops(){
  for(const loop of loops.values())loop.fade();
  loops.clear();
 }
 let state='idle',bytes,decoding,buffer;
 // The jet and draft share one-shot recordings with other actions. Make a
 // seamless loop in a private buffer without modifying the original attack.
 const sustainedBeds=new Map();
 function bed(ctx,key,offset,duration){
  if(sustainedBeds.has(key))return sustainedBeds.get(key);
  const hz=buffer.sampleRate,start=Math.round(offset*hz),fade=Math.round(.11*hz);
  const length=Math.round(duration*hz)-fade;
  const out=ctx.createBuffer(buffer.numberOfChannels,length,hz);
  for(let c=0;c<buffer.numberOfChannels;c++){
   const from=buffer.getChannelData(c),to=out.getChannelData(c);
   to.set(from.subarray(start+fade,start+fade+length));
   for(let i=0;i<fade;i++){
    const a=i/(fade-1)*Math.PI/2,j=length-fade+i;
    to[j]=to[j]*Math.cos(a)+from[start+i]*Math.sin(a);
   }
  }
  sustainedBeds.set(key,out);
  return out;
 }
 const sampled=[],rightFoot=new Set();
 function prepare(ctx){
  if(state==='error'||buffer)return;
  if(!bytes){
   state='loading';
   bytes=fetch('assets/audio/fall-sfx/foley.wav').then(r=>{
    if(!r.ok)throw Error('Foley unavailable');
    return r.arrayBuffer();
   }).catch(()=>{state='error';});
  }
  if(ctx&&!decoding)decoding=bytes.then(data=>data&&ctx.decodeAudioData(data)).then(decoded=>{
   if(decoded){buffer=decoded;state='ready';}
  }).catch(()=>{state='error';});
 }
 function play(ctx,destination,name,{pan=0,volume=1,pitch=1,id=0,material,submerged}={}){
  if(!buffer||!fallCues[name])return null;
  if(name==='sparkArc'){
   loops.get('sparkFlow')?.fade();
   loops.delete('sparkFlow');
  }
  let [key,level,rate=1]=fallCues[name];
  if(name==='step'||name==='land'&&material){
   const foot=name==='step'&&rightFoot.delete(id)?'R':'L';
   if(name==='step'&&foot==='L')rightFoot.add(id);
   const surface=fallCues[(material||'boot')+foot];
   if(surface){
    [key,level,rate=1]=surface;
    if(name==='land'){level*=1.85;rate*=.8;}
   }else if(name==='step')key='boot'+foot;
  }
  if(name==='shieldHit'&&material==='plank')[key,level,rate]=['cup',.36,1.48];
  let [offset,duration]=clips[key];
  const now=ctx.currentTime;
  const sustain=holds[name],handle=name;
  const current=loops.get(handle);
  if(current&&current.end>now+.02){
   current.update(now,level*volume,rate*pitch,pan);
   return current;
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain(),spatial=ctx.createStereoPanner();
  if((name==='intakeFlow'||name==='glide')&&buffer.getChannelData){
   source.buffer=bed(ctx,key,offset,duration);
   offset=0;duration=source.buffer.duration;
  }else source.buffer=buffer;
  source.playbackRate.value=rate*pitch;
  gain.gain.value=level*volume;
  spatial.pan.value=Math.max(-1,Math.min(1,pan));
  const nodes=[source,gain,spatial];
  if(submerged){
   const filter=ctx.createBiquadFilter();
   filter.type='lowpass';filter.frequency.value=820;filter.Q.value=.45;
   source.connect(filter);filter.connect(gain);nodes.push(filter);
  }else source.connect(gain);
  gain.connect(spatial);spatial.connect(destination);

  sampled.push(name);
  if(sampled.length>64)sampled.shift();
  if(!sustain){
   source.onended=()=>nodes.forEach(node=>node.disconnect());
   source.start(now,offset,duration);
   return {nodes,end:now+duration/source.playbackRate.value};
  }
  source.loop=true;source.loopStart=offset;source.loopEnd=offset+duration;
  const loop={nodes,end:now,update(at,amplitude,speed,position){
   gain.gain.cancelScheduledValues(at);
   gain.gain.setTargetAtTime(amplitude,at,name==='orbWork'?.105:.045);
   gain.gain.setTargetAtTime(0,at+sustain,.035);
   source.playbackRate.setTargetAtTime(speed,at,.1);
   spatial.pan.setTargetAtTime(Math.max(-1,Math.min(1,position)),at,.06);
   loop.end=at+sustain+.19;
   source.stop(loop.end);
  },fade(){
   gain.gain.cancelScheduledValues(ctx.currentTime);
   gain.gain.setTargetAtTime(0,ctx.currentTime,.02);
   source.stop(ctx.currentTime+.12);
  }};
  source.onended=()=>{
   if(loops.get(handle)===loop)loops.delete(handle);
   nodes.forEach(n=>n.disconnect());
  };
  gain.gain.value=0;
  source.start(now,offset);
  loop.update(now,level*volume,rate*pitch,pan);
  loops.set(handle,loop);
  return loop;
 }
 return {prepare,play,stopLoops,get diagnostics(){return {state,sampled:[...sampled]};}};
}
