import sys, itertools; sys.path.insert(0,'/tmp')
import coil13 as t
p0=[float(v) for v in sys.argv[1:7]]; e=float(sys.argv[7])
As=[float(v) for v in sys.argv[8].split(',')]
rows=[]
for A,R,H,tx,ty,tz in itertools.product(As,[2.5,3.0,3.5],[1.8,2.4,3.0],[-0.3,0.2,0.6],[-0.3,0.2,0.7],[-1.6,-1.2]):
    m=t.met(p0,[A,R,H,tx,ty,tz],e)
    rows.append((t.pen(m),[A,R,H,tx,ty,tz],m))
rows.sort(key=lambda r:r[0])
for p,s,m in rows[:8]: print(t.line(p,s,m))
