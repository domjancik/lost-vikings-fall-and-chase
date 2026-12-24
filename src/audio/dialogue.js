// Register, playback rate and spacing for each speaker. The samples are
// nonverbal mouth sounds. Text and audio use the same simulation clock.
const voices={
 KNUT:['mid',.93,.23], OLAF:['low',1.03,.25], BALEOG:['low',1.28,.20],
 ERIK:['high',1.12,.16], ASTRID:['high',.86,.19], RUNA:['high',1.02,.17],
 TORSTEN:['low',1.15,.22], EINAR:['mid',1.20,.19], HAKON:['mid',1.07,.21],
 HALLDOR:['mid',1.32,.17]
};

function phrase({speaker,t,prefix=0},now){
 const [register,rate,spacing]=voices[speaker]||voices.KNUT;
 const letters=[],sounds=[];
 let at=0,next=0;
 for(let i=prefix;i<t.length;i++){
  const ch=t[i];
  letters.push(at);
  if(at>=next&&/[a-z0-9]/i.test(ch)){
   const n=sounds.length;
   const variant='ABACBC'[n%6];
   const inflection=[1,.92,1.06,.97,1.02][n%5];
   sounds.push({at,name:'talk'+register+variant,pitch:rate*inflection});
   next=at+spacing;
  }
  if(/[.,?!…—]/.test(ch)){
   at+=ch===','?.085:.13;
  }else if(ch!=='“')at+=ch===' '?.014:.027;
 }
 if(sounds.length)sounds.at(-1).pitch*=t.includes('?')?1.12:.94;
 return {t,speaker,now,letters,sounds,prefix,index:0,beat:0};
}

export function createDialogueRoll(){
 let state,line;
 return (s,label,play)=>{
  if(!label?.speaker){line=null;return label?.t.length;}
  if(state!==s||line?.t!==label.t||line.speaker!==label.speaker||s.time<line.now){
   state=s;
   line=phrase(label,s.time);
  }
  const age=s.time-line.now;
  while(line.letters[line.index]<=age)line.index++;
  // A slow frame can cross several beats. Never replay them in a burst.
  let beat;
  while(line.sounds[line.beat]?.at<=age)beat=line.sounds[line.beat++];
  if(beat&&age-beat.at<.12)play(beat.name,beat.pitch);
  return line.prefix+line.index;
 };
}
