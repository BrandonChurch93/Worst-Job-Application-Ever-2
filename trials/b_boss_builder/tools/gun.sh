cd /tmp/wtTHU && FROM=${FROM:-11996} TO=${TO:-12032} npx vitest run tests/zz-gun.test.ts 2>&1 | grep -E "rror|failed" | head -5
python3 - <<'P'
import re
prev=None
for l in open('/tmp/k2/r296/gun.log'):
    m=re.match(r'G (\d+) mid ([-\d.]+),([-\d.]+),([-\d.]+) tilt (-?\d+) yaw (-?\d+) z ([-\d.]+)\.\.([-\d.]+) pic (\S+) page (\S+) \| hull z (\S+) pic (\S+)',l)
    if not m: print(l[:150]); continue
    own=int(m.group(1)); x,y,z=map(float,m.group(2,3,4)); lo,hi=float(m.group(7)),float(m.group(8))
    step='' if prev is None else 'step %5.1f dz %+6.1f dtop %+6.2f'%(((x-prev[0])**2+(y-prev[1])**2+(z-prev[2])**2)**.5, z-prev[2], hi-prev[3])
    g=list(map(int,m.group(9).split(','))); h=list(map(int,m.group(12).split(',')))
    print(own,'c %4.0f,%3.0f h %5.1f'%(x,y,z),'tilt %3s yaw %4s'%(m.group(5),m.group(6)),'low %6.1f top %6.1f'%(lo,hi),step,'pic x %d..%d y %d..%d'%tuple(g),'gap over hull %d'%(h[2]-g[3]))
    prev=(x,y,z,hi)
P
