import sys, itertools; sys.path.insert(0,'/tmp')
import coil10 as t
rows=[]
p0=[float(v) for v in sys.argv[1:7]]; e=float(sys.argv[7])
for A,R,H,tx,ty,tz in itertools.product([-222,-230,-238],[3.2,3.6,4.0],[0.85,1.3,1.8],[0.3,0.6,0.9],[-0.4,0,0.3],[-1.25,-0.95]):
    m=t.met(p0,[A,R,H,tx,ty,tz],e)
    rows.append((t.pen(m),[A,R,H,tx,ty,tz],m))
rows.sort(key=lambda r:r[0])
for p,s,m in rows[:16]:
    print('%.1f'%p,s,'grey %.2f police %.2f beacon %d | x36 %d,%d ball36 %d y %d..%d ball %d..%d eye %s'%(m['grey'],m['police'],m['beacon'],m['x36'],m['y36'],m['s36'],m['ylo'],m['yhi'],m['slo'],m['shi'],m['eye']))
