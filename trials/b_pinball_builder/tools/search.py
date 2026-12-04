import json, numpy as np, itertools, sys
P=[p for p in (json.loads(l) for l in open('/tmp/n5-path.jsonl')) if p['f']<=6665]
F=np.array([p['f'] for p in P]); Wd=np.array([p['w'] for p in P])
k=1-np.array([p['eye'][0] for p in P])/143.978534671404*(1-0)  # eye x from 144 to 0, first frame k about 0
x0=1.5*96
k=1-np.array([p['eye'][0] for p in P])/x0
k=np.clip(k,0,1); U=1-(1-k)**0.25
Y2=37.75
def world(p): return np.array([p[0]*96, -(Y2+p[1])*96+540, p[2]*96])
def proj(eye,tgt,w):
    f=tgt-eye; f=f/np.linalg.norm(f); r=np.cross(f,[0,0,1.]); r/=np.linalg.norm(r); u=np.cross(r,f)
    d=w-eye; z=d@f; t=np.tan(np.radians(20))
    return 960+ (d@r)/(z*t*16/9)*960, 540-(d@u)/(z*t)*540, 96/(2*np.linalg.norm(d)*t)*1080, f
END_E=world([0,15.2,1.2]); END_A=world([0.7,3.5,-2.0])
def run(fe,fa,swift,show=False):
    e0=world(fe); a0=world(fa); out=[]; prev=None; turn=0
    for i in range(len(F)):
        kk=1-(1-U[i])**swift if swift else U[i]**2*(3-2*U[i])
        eye=e0+(END_E-e0)*kk; tgt=a0+(END_A-a0)*kk
        x,y,s,f=proj(eye,tgt,Wd[i])
        if prev is not None: turn=max(turn,np.degrees(np.arccos(np.clip(prev@f,-1,1))))
        prev=f; out.append((F[i],x,y,s,kk))
    return out,turn
if __name__=='__main__':
    C=np.array([5.2,5.5,-0.9]); L=np.array([4.6,7.0,-2.5])
    res=[]
    for A,D,E,t,sw in itertools.product([10,25,40,55,70,85],[5,6,7,8],[8,18,28,40],[0,0.25,0.5],[3,4,6]):
        a=np.radians(A); e=np.radians(E)
        fe=C+D*np.array([-np.sin(a)*np.cos(e),np.cos(a)*np.cos(e),np.sin(e)]); fa=C+(L-C)*t
        out,turn=run(fe,fa,sw)
        first=[o for o in out if o[0]<=6590]
        if not all(640<=o[1]<=1280 and 360<=o[2]<=720 for o in first): continue
        size=min(o[3] for o in first)
        margin=min(min(o[1],1920-o[1],o[2],1080-o[2]) for o in out)
        res.append((margin,size,A,D,E,t,sw,turn))
    res.sort(reverse=True)
    for r in res[:25]: print('margin %4.0f size %3.0f A %2d D %d E %2d t %.2f swift %d turn %.1f'%r)
    print(len(res))
