import sys,subprocess,shutil
p='src/scenes/pinball/kit/table-lights.ts'
base=open('/tmp/kit-mend.ts').read()
name,power,lift,reach,mouth,sy,frames=sys.argv[1:8]
a="function tubeLight(out: DrawList, n: number, dark: number): void {\n"
assert base.count(a)==1
fn=f"""function holdLight(out: DrawList, n: number, dark: number): void {{
  if (dark <= 0 || n < f('lampsOut')) return
  const colour: RGB = [0.55, 0.66, 0.9]
  light(out, 'hold.street', 10, TIER_Y[2]! + {sy}, px(floorZ(2) + {lift}), {power} * dark, colour, {reach})
  light(out, 'hold.office', 10, TIER_Y[1]! + 5.6, px(floorZ(1) + {lift}), {mouth} * dark, colour, {reach})
  light(out, 'hold.corporate', 10, TIER_Y[0]! + 5.6, px(floorZ(0) + {lift}), {mouth} * dark, colour, {reach})
}}
"""
s=base.replace(a,fn+a)
b="  tubeLight(out, n, l.dark)\n"
assert s.count(b)>=1
s=s.replace(b,b+"  holdLight(out, n, l.dark)\n",1)
h="n >= f('hqStrike') ? HIS_ROOM : l.room"
assert s.count(h)==1
import os
if os.environ.get('HIS'): s=s.replace(h,"n >= f('hqStrike') ? HIS_ROOM : n >= f('lampsOut') ? Math.min(l.room, LIGHT.room.lit) : l.room")
open(p,'w').write(s)
shutil.rmtree('/tmp/'+name,ignore_errors=True)
r=subprocess.run(['node','tools/scene-frames.mjs','--scene','pinball','--film-frames',frames,'--out','/tmp/'+name],capture_output=True,text=True)
open(p,'w').write(base)
print(name, r.stdout.strip().splitlines()[-1][:80] if r.returncode==0 else (r.stdout[-300:]+r.stderr[-900:]))
from PIL import Image
import numpy as np
for f in frames.split(','):
    a=np.asarray(Image.open('/tmp/%s/f%06d.png'%(name,int(f))).convert('RGB')).astype(float); l=a.mean(2)
    print('  n',int(f)-3516,'share under 32: %.2f'%(l<32).mean(),'mean %.1f'%l.mean())
