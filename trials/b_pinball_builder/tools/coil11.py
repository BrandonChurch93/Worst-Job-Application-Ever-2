import sys, itertools; sys.path.insert(0,'/tmp')
import coil10 as t
rows=[]
p1=[-240,3.2,1.2,0.5,0,-1.25]
for A0,R0,H0,tz0,e,ty0 in itertools.product([-90,-75],[4.6,3.6,3.0],[2.75,3.6,4.5],[1.6,1.2],[0.5,0.8,0.2],[0,-0.6]):
    m=t.met([A0,R0,H0,0,ty0,tz0],p1,e)
    rows.append((t.pen(m),[A0,R0,H0,ty0,tz0,e],m))
rows.sort(key=lambda r:r[0])
for p,s,m in rows[:14]:
    print('%.1f'%p,s,'grey %.2f police %.2f beacon %d | x36 %d y %d..%d ball %d..%d east %.2f eye0 %s'%(m['grey'],m['police'],m['beacon'],m['x36'],m['ylo'],m['yhi'],m['slo'],m['shi'],m['east'],m['eye0']))
