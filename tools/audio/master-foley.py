from pathlib import Path
import json, numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
base=Path("assets/audio/fall-sfx")
prompts=json.loads((base/'prompts.json').read_text())
cuts=json.loads((base/'cuts.json').read_text())
rate=24000
tracks=[]
at=0
with Path('output/fall-sfx/clips.js').open('w') as js:
 print('const clips={',file=js)
 for key,cues in cuts.items():
  sr,y=wavfile.read(Path('output/fall-sfx')/prompts[key]['file'])
  assert sr==48000
  a=resample_poly(y.mean(axis=1),1,2)
  for name,(start,end) in cues.items():
   clip=a[round(start*rate):round(end*rate)].copy()
   if name=='print':
    # Tuck filtered crackle under the field hum. Both sources are recordings.
    hz,field=wavfile.read(Path('output/fall-sfx')/prompts['electricOrb']['file'])
    hum=resample_poly(field.mean(axis=1),rate,hz)[:len(clip)]
    fizz=sosfilt(butter(2,1650,fs=rate,output='sos'),clip)
    clip=hum/np.std(hum)+.42*fizz/np.std(fizz)
   if name in ('motor','hum','rolling','print'):
    # Overlap the tail onto the head before wrapping at a shared sample.
    n=round(.15*rate)
    phase=np.linspace(0,np.pi/2,n)
    clip[:n]=clip[:n]*np.sin(phase)+clip[-n:]*np.cos(phase)
    clip=clip[:-n]
   if name in ('arc','contact'):
    # Keep the dry static transient. Stretch a lower register of the same
    # recording underneath it, then let the gap sputter before contact.
    t=np.arange(len(clip))/rate
    thick=resample_poly(clip,5,2)[:len(clip)]
    clip=sosfilt(butter(2,5900,fs=rate,output='sos'),.68*clip+thick)
    if name=='arc':
     clip*=np.interp(t,[0,.014,.07,.21,.23,.28,.41,.44,.56,.67,.75],
                        [2.1,2,.84,.5,.16,.67,.48,.14,.57,1,.24])
    else:
     clip*=np.exp(-t*21)
   if name in ('motor','link','burst','print','rush','sparkTick'):
    clip=sosfilt(butter(2,3100,fs=rate,output='sos'),clip)
   if name not in ('motor','hum','rolling','print'):
    clip[:48]*=np.linspace(0,1,48)
    n=min(1680,len(clip)//5)
    clip[-n:]*=np.linspace(1,0,n)
   clip*=min(.88/np.abs(clip).max(),.14/np.sqrt(np.mean(clip**2)))
   tracks.extend([clip,np.zeros(480)])
   print(f' {name}:[{at/rate:g},{len(clip)/rate:g}],',file=js)
   at+=480+len(clip)
 print('};',file=js)
wavfile.write(base/'foley.wav',rate,np.round(np.concatenate(tracks)*32767).astype('<i2'))
(base/'cuts.json').write_text(json.dumps(cuts,indent=2)+'\n')
