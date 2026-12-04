import json, numpy as np, itertools, pickle, sys
R={}
for l in open('/tmp/survey.jsonl'):
    if l.startswith('{'):
        r=json.loads(l)
        if 'x' in r: R[r['f']]=r
plain,first=pickle.load(open('/tmp/tempo-t1.pkl','rb'))
nf=lambda f: 4758+first[(f-4758)*4]/4
Y2=37.75
def world(p): return np.array([p[0]*96, -(Y2+p[1])*96+540, p[2]*96])
T=np.tan(np.radians(20))
def proj(eye,tgt,w):
    f=tgt-eye; f=f/np.linalg.norm(f); r=np.cross(f,[0,0,1.]); r/=np.linalg.norm(r); u=np.cross(r,f)
    d=w-eye; z=d@f
    return 960+(d@r)/(z*T*16/9)*960, 540-(d@u)/(z*T)*540, 96/(2*np.linalg.norm(d)*T)*1080, f
END_E=world([0,15.2,1.2]); END_A=world([0.7,3.5,-2.0])
smooth=lambda u:u*u*(3-2*u)
def run(fe,fa,a,c0=6566,c1=6666,frames=None):
    e0=world(fe); a0=world(fa); out=[]; prev=None; turn=0
    n0=nf(c0); n1=nf(c1)
    for f in (frames or range(c0,c1)):
        u=(nf(f)-n0)/(n1-n0); k=smooth(u**a)
        eye=e0+(END_E-e0)*k; tgt=a0+(END_A-a0)*k
        r=R[f]; w=np.array([r['x']-960,540-r['y'],r['z']+48])
        x,y,s,fw=proj(eye,tgt,w)
        if prev is not None: turn=max(turn,np.degrees(np.arccos(np.clip(prev@fw,-1,1)))/max(1e-9,(nf(f)-pf)))
        prev=fw; pf=nf(f); out.append((f,x,y,s,k))
    return out,turn
C=np.array([5.2,5.43,0.4])
if __name__=='__main__':
    rows=[]
    for A,D,E,dz,a in itertools.product([15,25,35,45,55,70],[5.5,6.5,7.5,8.5],[5,12,20,30],[-0.3,0.2,0.7],[1,1.5,2,3]):
        ar=np.radians(A); e=np.radians(E)
        fe=C+D*np.array([-np.sin(ar)*np.cos(e),np.cos(ar)*np.cos(e),np.sin(e)]); fa=C+np.array([0,0,dz])
        out,turn=run(fe,fa,a)
        coil=[o for o in out if o[0]<=6596]
        if not all(o[3]>=130 and 350<=o[1]<=1570 and 150<=o[2]<=930 for o in coil): continue
        # top and bottom of the spiral in frame at the start
        e0=world(fe); a0=world(fa)
        ok=True
        for z in (2.3,-1.4):
            for dx in (-1.25,1.25):
                x,y,s,_=proj(e0,a0,world([5.2+dx,5.43,z]))
                if not (40<=x<=1880 and 30<=y<=1050): ok=False
        if not ok: continue
        margin=min(min(o[1],1920-o[1],o[2],1080-o[2]) for o in out)
        if margin<90: continue
        rows.append((-min(o[3] for o in coil),A,D,E,dz,a,margin,turn,coil[-1][4],fe.round(2).tolist()))
    rows.sort()
    seen=set()
    for r in rows:
        if (r[1],r[3]) in seen: continue
        seen.add((r[1],r[3])); print('minsize %3.0f A %2d D %.1f E %2d dz %.1f a %.1f margin %3.0f turn %.1f deg/frame k at coil end %.2f eye %s'%(-r[0],*r[1:]))
    print(len(rows))
