"""Regenerate the walk from the original 3/4 rig, before any surface work."""
import importlib.util,json
from pathlib import Path
from PIL import Image
spec=importlib.util.spec_from_file_location('guide90',Path(__file__).with_name('guide-vikings90.py'))
M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M)
G,V=M.G,M.V
D=M.ROOT/'assets/vikings160';D.mkdir(exist_ok=True)
G.xy=V.N.native_xy;G.poly=V.poly;G.torso=M.torso;G.limb=M.limb;G.head=V.head
G.shield_image=V.N.shield_native;G.equipment_olaf=V.N.registered_equipment;G.equipment=V.equipment
h=G.HEROES['baleog'];h.update(V.PALETTES['baleog'])
sheet=Image.new('RGBA',(512,128));grid=Image.new('RGB',(192,96),'#19b786')
data=json.loads((M.ROOT/'assets/vikings90/baleog-guide.json').read_text())
for i in range(8):
 f=M.pose('baleog','walk',i);f['cell']=i
 # Screen right arm, matching the entire forward slash. No equipment on near arm.
 target=G.p([45,45,44,43,43,44,45,46][i],f['shoulders']['far'][1]+8.6)
 f['limbs']['farArm']=G.ik(f['shoulders']['far'],target,h['upper'],h['fore'],G.p(-1,1))
 f['equipment']=[dict(type='sword',arm='far',grip=f['limbs']['farArm']['end'],angle=-66,length=14)]
 im=V.render(f);f['opaqueBoundsNative']=list(im.getbbox())
 sheet.alpha_composite(im,(64*i,0));grid.paste(im.crop((8,17,56,65)),(i%4*48,i//4*48),im.crop((8,17,56,65)))
 data['frames'][i]=f;data['allFrames'][i]=f
old=Image.open(M.ROOT/'assets/vikings90/baleog-guide-native.png');sheet.paste(old.crop((0,64,512,128)),(0,64))
sheet.save(D/'baleog-guide-native.png');(D/'baleog-guide.json').write_text(json.dumps(data,indent=1))
grid.resize((1152,576),Image.Resampling.NEAREST).save(D/'guide.png')
