import sys, itertools, numpy as np; sys.path.insert(0,'/tmp')
import search as s, search2 as s2
C=np.array([5.2,5.5,-0.9]); L=np.array([4.6,7.0,-2.5])
rows=[]
for A,D,E,t,a,b in itertools.product([-40,-25,-10],[3.5,4,4.5,5,5.5,6],[4,8,12],[0,0.15,0.3],[1,1.3,1.6],[4,6,8,10,12,16]):
    ar=np.radians(A); e=np.radians(E)
    fe=C+D*np.array([-np.sin(ar)*np.cos(e),np.cos(ar)*np.cos(e),np.sin(e)]); fa=C+(L-C)*t
    out,turn=s2.run(fe,fa,a,b)
    first=[o for o in out if o[0]<=6590]
    if turn>3.5 or not all(640<=o[1]<=1280 and 360<=o[2]<=720 and o[3]>=200 for o in first): continue
    margin=min(min(o[1],1920-o[1],o[2],1080-o[2]) for o in out)
    if margin<120: continue
    rows.append((b,-margin,A,D,E,t,a,turn,min(o[3] for o in first),max(o[3] for o in first),fe.round(2).tolist(),fa.round(2).tolist()))
rows.sort()
seen=set()
for r in rows:
    if (r[2],r[0]) in seen: continue
    seen.add((r[2],r[0])); print('b %2d margin %3.0f A %3d D %.1f E %2d t %.2f a %.1f turn %.1f size %3.0f to %3.0f eye %s at %s'%(r[0],-r[1],*r[2:]))
