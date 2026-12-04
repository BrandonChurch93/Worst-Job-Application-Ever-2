import sys, itertools; sys.path.insert(0,'/tmp')
import coil13 as t
p1=[float(v) for v in sys.argv[1:7]]; e=float(sys.argv[7])
rows=[]
for A0,R0,H0,tx,ty,tz in itertools.product([-45,-60,-75,-90],[3.0,3.6,4.2],[3.5,4.5],[0,-0.5],[0,0.5],[1.6,2.2,2.8]):
    m=t.met([A0,R0,H0,tx,ty,tz],p1,e)
    rows.append((t.pen(m),[A0,R0,H0,tx,ty,tz],m))
rows.sort(key=lambda r:r[0])
for p,s,m in rows[:10]: print(t.line(p,s,m),'eye0',m['eye0'])
