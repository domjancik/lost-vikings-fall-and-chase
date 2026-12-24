// Seconds in assets/audio/fall-sfx/foley.wav. Source cuts are in cuts.json.
export const clips={
 rung:[0,0.29],
 wood:[0.31,0.32],
 jump:[0.65,0.49],
 knock:[1.16,0.48],
 rush:[1.66,0.47],
 strap:[2.15,0.4],
 clang:[2.57,1.01],
 raise:[3.6,0.61],
 slam:[4.23,0.74],
 keys:[4.99,0.83],
 tick:[5.84,0.17],
 latch:[6.03,0.58],
 snap:[6.63,0.265],
 chain:[6.915,0.615],
 rolling:[7.55,1.47],
 gear:[9.04,0.39],
 bell:[9.45,1.685],
 ting:[11.155,0.52],
 steam:[11.695,0.52],
 blast:[12.235,1.28],
 portal:[13.535,1.72],
 morph:[15.275,0.83],
 heavy:[16.125,1.97],
 door:[18.115,0.775],
 cups:[18.91,1.37],
 china:[20.3,0.6],
 cut:[20.92,0.377],
 strain:[21.317,1.42],
 collapse:[22.757,1.66],
 drop:[24.437,0.535],
 flow:[24.992,1.69],
 pour:[26.702,1.29],
 clasp:[28.012,0.44],
 build:[28.472,0.82],
 bootL:[29.312,0.271],
 bootR:[29.603,0.35],
 land:[29.973,0.36],
 hit:[30.353,0.426],
 splash:[30.799,1.02],
 bubbles:[31.839,0.86],
 wash:[32.719,1.11],
 sword:[33.849,0.365],
 flap:[34.234,0.32],
 bow:[34.574,0.632],
 shot:[35.226,0.66],
 laser:[35.906,1.188],
 flame:[37.114,0.85],
 embers:[37.984,2.81],
 lowA:[40.814,0.254],
 lowB:[41.088,0.225],
 lowC:[41.333,0.23],
 midA:[41.583,0.19],
 midB:[41.793,0.215],
 midC:[42.028,0.21],
 highA:[42.258,0.18],
 highB:[42.458,0.165],
 highC:[42.643,0.145],
};
// Each entry selects a region of the mono bank, a mix gain and an optional playback rate.
// Spatial attenuation and character pitch from worldSoundOptions apply after these values.
export const fallCues={
 talklowA:['lowA',.33],talklowB:['lowB',.33],talklowC:['lowC',.33],
 talkmidA:['midA',.29],talkmidB:['midB',.29],talkmidC:['midC',.29],
 talkhighA:['highA',.25],talkhighB:['highB',.25],talkhighC:['highC',.25],
 step:['bootL',.14],ladder:['rung',.22,1.35],jump:['jump',.36,1.28],land:['land',.5,.8],
 sword:['sword',.52],bow:['bow',.65],bash:['rush',.43,1.28],impact:['slam',.47,1.23],
 shieldRaise:['raise',.42,1.5],shieldLower:['strap',.42,.9],shieldHit:['clang',.55],reflect:['ting',.56],
 handoff:['strap',.35,1.18],useItem:['cut',.34,.87],
 hurt:['hit',.68,.72],death:['heavy',.7,.87],pickup:['keys',.42,1.3],heal:['bell',.34,1.6],
 explosion:['blast',.68],switch:['tick',.35],click:['snap',.27,1.6],start:['clasp',.46],
 portal:['portal',.43],arrival:['bell',.36,1.2],form:['morph',.36,1.35],lever:['snap',.5],
 lift:['gear',.13,1.38],bell:['bell',.41],wrong:['knock',.31,.73],chain:['chain',.34,.82],
 pour:['pour',.37],forge:['flame',.46],pump:['steam',.33,.85],cart:['rolling',.17,1.75],lens:['ting',.41,.78],
 unlock:['latch',.49],plunger:['morph',.39,.87],shoot:['shot',.46],arrow:['laser',.47,1.45],
 gateStop:['slam',.43,.74],lowAir:['bubbles',.65,1.26],airPocket:['wash',.38],
 steamCharge:['build',.42,1.025],steamJet:['steam',.54,.53],laserCharge:['build',.52,1.37],
 inspectorAim:['build',.47,1.5],shutterOpen:['strain',.37,1.75],hookMiss:['knock',.36],
 hookRelease:['clasp',.41,.74],debrisWarning:['build',.53],cupThrow:['flap',.39],cupLand:['china',.45],
 hallDoor:['door',.47],hallCups:['cups',.36],hallRope:['cut',.58],hallWood:['wood',.4],
 hallCreak:['strain',.52],hallCollapse:['collapse',.75],hallHearth:['embers',.19],hallGlobe:['tick',.24],
 sewerWood:['strain',.4,1.25],sewerLand:['slam',.64,.75],sewerDrip:['drop',.39],
 sewerClaw:['clang',.68,1.75],sewerCrawl:['chain',.32,.51],sewerWater:['flow',.28],sewerSplash:['splash',.49],
 sewerHiss:['steam',.39,.63],sewerValve:['gear',.38,.85],sewerIgnite:['flame',.53],
 sewerChain:['chain',.43],sewerPour:['pour',.36,1.22],sewerLamp:['tick',.38,1.47],
 orbitLatch:['latch',.53,1.3],orbitReset:['morph',.4,.72],orbitRelease:['heavy',.62],
 magnetOn:['shot',.32,1.5],magnetOff:['laser',.33,1.63],magnetGrab:['clasp',.5],
 wardenCharge:['build',.61,.54],wardenLaser:['laser',.65],wardenDrop:['rush',.57,.69],
 wardenStomp:['collapse',.74,.9],wake:['wash',.32],embers:['embers',.22],
};

export function createFallFoley(){
 let state='idle',bytes,decoding,buffer;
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
 function play(ctx,destination,name,{pan=0,volume=1,pitch=1,id=0}={}){
  if(!buffer||!fallCues[name])return null;
  let [key,level,rate=1]=fallCues[name];
  if(name==='step'){
   if(rightFoot.delete(id))key='bootR';
   else rightFoot.add(id);
  }
  const [offset,duration]=clips[key],now=ctx.currentTime;
  const source=ctx.createBufferSource(),gain=ctx.createGain(),spatial=ctx.createStereoPanner();
  source.buffer=buffer;
  source.playbackRate.value=rate*pitch;
  gain.gain.value=level*volume;
  spatial.pan.value=Math.max(-1,Math.min(1,pan));
  source.connect(gain);gain.connect(spatial);spatial.connect(destination);
  const nodes=[source,gain,spatial];
  source.onended=()=>nodes.forEach(node=>node.disconnect());
  source.start(now,offset,duration);
  sampled.push(name);
  if(sampled.length>64)sampled.shift();
  return {nodes,end:now+duration/source.playbackRate.value};
 }
 return {prepare,play,get diagnostics(){return {state,sampled:[...sampled]};}};
}
