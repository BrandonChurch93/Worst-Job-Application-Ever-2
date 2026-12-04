import sys,subprocess,shutil
p='src/scenes/pinball/kit/table-lights.ts'
base=open('/tmp/kit-mend.ts').read()
a="  general(out, l.banks, l.flash, l.houseRed * LIGHT.house.lamps * (most > 0 ? 1 : 0), l.room, n >= f('hqStrike') ? HIS_ROOM : l.room)"
assert base.count(a)==1
name,banks,room,his,frames=sys.argv[1:6]
hold="(n >= f('lampsOut') && n < f('burstStreet'))"
new=f"  general(out, {hold} ? (l.banks.map((b) => Math.max(b, {banks})) as Triple) : l.banks, l.flash, l.houseRed * LIGHT.house.lamps * (most > 0 ? 1 : 0), {hold} ? Math.max(l.room, {room}) : l.room, n >= f('hqStrike') ? HIS_ROOM : {hold} ? {his} : l.room)"
open(p,'w').write(base.replace(a,new))
shutil.rmtree('/tmp/'+name,ignore_errors=True)
r=subprocess.run(['node','tools/scene-frames.mjs','--scene','pinball','--film-frames',frames,'--out','/tmp/'+name],capture_output=True,text=True)
open(p,'w').write(base)
print(name, r.stdout.strip().splitlines()[-1][:80] if r.returncode==0 else r.stderr[-600:])
from PIL import Image
import numpy as np
for f in frames.split(','):
    a=np.asarray(Image.open('/tmp/%s/f%06d.png'%(name,int(f))).convert('RGB')).astype(float); l=a.mean(2)
    print('  n',int(f)-3516,'share under 32: %.2f'%(l<32).mean(),'mean %.1f'%l.mean())
