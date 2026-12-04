import sys,subprocess,shutil
p='src/scenes/pinball/kit/table-lights.ts'
base=open('/tmp/kit-mend.ts').read()
name,power,lift,reach,mouth,frames=sys.argv[1:7]
a="function tubeLight(out: DrawList, n: number, dark: number): void {\n"
assert base.count(a)==1
fn=f"""function holdLight(out: DrawList, n: number, dark: number): void {{
  if (dark <= 0 || n < f('lampsOut')) return
  const colour: RGB = [0.55, 0.66, 0.9]
  for (let k = 0; k < 3; k++) for (const x of [5.5, 14.5]) light(out, `hold.${{k}}.${{x}}`, x, TIER_Y[k]! + 5.6, px(floorZ(k) + {lift}), {power} * dark, colour, {reach})
  if (has('drainIn')) {{ const m = ballAt(f('drainIn')); light(out, 'hold.mouth', m.x, m.y - 1.5, px(m.z + 2.5), {mouth} * dark, colour, 6) }}
}}
"""
s=base.replace(a,fn+a)
b="  tubeLight(out, n, l.dark)\n"
assert s.count(b)>=1
s=s.replace(b,b+"  holdLight(out, n, l.dark)\n",1)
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
