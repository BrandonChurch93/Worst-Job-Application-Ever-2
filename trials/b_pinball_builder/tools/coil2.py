import sys, itertools, numpy as np; sys.path.insert(0,'/tmp')
import coil as c
C=np.array([5.2,5.43,0.4])
def place(A,D,E,tz,tx=0,ty=0):
    ar=np.radians(A); e=np.radians(E); at=np.array([5.2+tx,5.43+ty,tz])
    return at+D*np.array([-np.sin(ar)*np.cos(e),np.cos(ar)*np.cos(e),np.sin(e)]), at
def run(p0,p1,frames=range(6555,6597)):
    e0=c.world(p0[0]); a0=c.world(p0[1]); e1=c.world(p1[0]); a1=c.world(p1[1]); out=[]
    fs=list(frames)
    for f in fs:
        u=(f-6555)/(6597-6555); k=c.smooth(u)
        eye=e0+(e1-e0)*k; tgt=a0+(a1-a0)*k
        r=c.R[f]; w=np.array([r['x']-960,540-r['y'],r['z']+48])
        x,y,s,_=c.proj(eye,tgt,w); out.append((f,x,y,s))
    return out
if __name__=='__main__':
    rows=[]
    for A0,D0,E0,z0 in itertools.product([0,15,30,45,60],[6,6.5,7,7.5],[8,15,22],[0.3,0.5,0.7]):
        p0=place(A0,D0,E0,z0)
        e0=c.world(p0[0]); a0=c.world(p0[1]); ok=True
        for z in (2.5,-1.5):
            for dx in (-1.3,1.3):
                x,y,s,_=c.proj(e0,a0,c.world([5.2+dx,5.43,z]))
                if not (60<=x<=1860 and 40<=y<=1040): ok=False
        if not ok: continue
        for dA,D1,E1,z1 in itertools.product([0,10,20],[4.5,5,5.5,6],[4,10],[-0.9,-0.6,-0.3]):
            p1=place(A0+dA,D1,E1,z1)
            out=run(p0,p1)
            if not all(o[3]>=150 and 420<=o[1]<=1500 and 160<=o[2]<=930 for o in out): continue
            rows.append((-min(o[3] for o in out),-out[-1][3],A0,D0,E0,z0,A0+dA,D1,E1,z1))
    rows.sort(); seen=set()
    for r in rows:
        if (r[2],r[4]) in seen: continue
        seen.add((r[2],r[4])); print('min %3.0f end %3.0f  from A %2d D %.1f E %2d z %.1f  to A %2d D %.1f E %2d z %.1f'%(-r[0],-r[1],*r[2:]))
    print(len(rows))
