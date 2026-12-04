import sys,subprocess,shutil
p='src/scenes/pinball/kit/table-lights.ts'
keep=open(p).read()
base=open('/tmp/kit-mend.ts').read()
name,power,lift,reach,dy,frames=sys.argv[1:7]
s=base
fn=f"""function himLight(out: DrawList, n: number): void {{
  if (n < f('lampsOut')) return
  const b = heAt(out, n)
  light(out, 'him', b.x, b.y + {dy}, px(b.z + 0.5 + {lift}), {power}, [1, 1, 1], {reach})
}}
"""
e="export function all(out: DrawList, n: number): void {\n"
i=s.index(e); k=s.rfind("\n/**",0,i); k = k if k>0 and i-k<600 else i-1
s=s[:k+1]+fn+s[k+1:]
i=s.index(e); b="  tubeLight(out, n, l.dark)\n"; j=s.index(b,i)
s=s[:j]+b+"  himLight(out, n)\n"+s[j+len(b):]
h="n >= f('hqStrike') ? HIS_ROOM : l.room)"
assert s.count(h)==1
s=s.replace(h,"n >= f('lampsOut') ? HIS_ROOM : l.room)")
open(p,'w').write(s)
shutil.rmtree('/tmp/'+name,ignore_errors=True)
r=subprocess.run(['node','tools/scene-frames.mjs','--scene','pinball','--film-frames',frames,'--out','/tmp/'+name],capture_output=True,text=True)
open(p,'w').write(keep)
print(name, r.stdout.strip().splitlines()[-1][:80] if r.returncode==0 else (r.stdout[-300:]+r.stderr[-1200:]))
from PIL import Image
import numpy as np
for f in frames.split(','):
    a=np.asarray(Image.open('/tmp/%s/f%06d.png'%(name,int(f))).convert('RGB')).astype(float); l=a.mean(2)
    print('  n',int(f)-3516,'share under 32: %.2f'%(l<32).mean(),'mean %.1f'%l.mean())
