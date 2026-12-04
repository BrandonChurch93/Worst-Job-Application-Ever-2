import sys, json, numpy as np; sys.path.insert(0,'/tmp')
import coil13 as t, coil18 as h, coil6 as k
c=t.c
G=json.load(open('/tmp/garage-geo.json')); Z=G['zone']
def toworld(p): return p+np.array([0.0,-Z['top'],Z['floor']])
TRI=[]; KIND=[]
for name in ('paint','metal','glow','glass'):
    v=G['geo'][name]; p=toworld(np.array(v['pos']).reshape(-1,3,3)); col=np.array(v['col']).reshape(-1,3,3)[:,0,0]
    TRI.append(p)
    if name=='glass': KIND+= [3 if x<1.5 else 4 for x in col]
    else: KIND+=[{'paint':0,'metal':1,'glow':2}[name]]*len(p)
RG=json.load(open('/tmp/ramp-geo.json'))
AK={0.035:5,0.09:6,0.1:6,0.78:7,0.36:8,0.14:9,0.7:10,0.22:11}
for name in ('clear','fixed','fine'):
    p=toworld(np.array(RG[name]['pos']).reshape(-1,3,3)); TRI.append(p)
    if name=='clear': KIND+=[AK[x] for x in RG[name]['alpha']]
    else: KIND+=[12]*len(p)
TRI=np.concatenate(TRI); KIND=np.array(KIND); NAMES=['paint','metal','glow','deck','edge','floor','wall','lip','foot','newel','newtop','tab','wire']; NK=13; SEEN=[0,1,2,3,4,7,8,9,10,11,12]
V0=TRI[:,0]; E1=TRI[:,1]-TRI[:,0]; E2=TRI[:,2]-TRI[:,0]
CEN=TRI.mean(1); RAD=np.linalg.norm(TRI-CEN[:,None,:],axis=2).max(1)
LAMPS=[toworld(np.array(l['at'])) for l in G['lamps']]
# the Street tier's right bat: pivot and tip, on the floor
PIV=np.array([13.47*96-960, 540-46.7*96, Z['floor']+22.0]); TIP=PIV+288*np.array([-np.cos(np.radians(25)),-np.sin(np.radians(25)),0])
def hits(o,targets,tmax):
    # o eye (3,), targets (n,3); returns nearest t per kind (n,5), inf if none; only t<tmax[n]
    out=np.full((len(targets),NK),np.inf)
    for i,p in enumerate(targets):
        d=p-o; L=np.linalg.norm(d); dn=d/L
        # cull by distance of triangle centre to the ray
        w=CEN-o; tt=w@dn; perp=np.linalg.norm(w-tt[:,None]*dn,axis=1); m=(perp<RAD+0.5)&(tt>-RAD)&(tt<L*tmax[i]+RAD)
        if not m.any(): continue
        v0=V0[m]; e1=E1[m]; e2=E2[m]; kd=KIND[m]
        pv=np.cross(d,e2); det=(e1*pv).sum(1); ok=np.abs(det)>1e-9
        inv=np.where(ok,1/np.where(ok,det,1),0); tv=o-v0; u=(tv*pv).sum(1)*inv; qv=np.cross(tv,e1); vv=(qv@d)*inv; ts=(e2*qv).sum(1)*inv
        hit=ok&(u>=0)&(vv>=0)&(u+vv<=1)&(ts>1e-4)&(ts<tmax[i])
        for kk in range(NK):
            s=ts[hit&(kd==kk)]
            if len(s): out[i,kk]=s.min()
    return out
def disc(C,hw,rad,n=3):
    e,f,r,u=C; pts=[hw]
    for ring in range(1,n+1):
        rr=rad*ring/n
        for j in range(6*ring):
            a=2*np.pi*j/(6*ring); pts.append(hw+rr*(np.cos(a)*r+np.sin(a)*u))
    return np.array(pts)
def px(C,w):
    e,f,r,u=C; d=w-e; zz=d@f
    return np.array([480+(d@r)/(zz*k.T*16/9)*480, 270-(d@u)/(zz*k.T)*270])
FACE=0.28
def frame(q):
    f=q['f']; C=q['C']; e=C[0]; hw=c.world(list(t.heroP(f))); dist=np.linalg.norm(hw-e)
    pts=disc(C,hw,FACE*96); tm=np.full(len(pts),1-0.5*96/dist)
    H=hits(e,pts,tm); sh=np.isfinite(H).mean(0)
    rim=disc(C,hw,0.5*96,4)[19:]  # outer rings of the glass
    HR=hits(e,rim,np.full(len(rim),1-0.5*96/dist)); shr=np.isfinite(HR).mean(0)
    gap,front,over=h.tube(q,f)
    tube=front and not over and gap<FACE-0.5
    # tail direction on the picture and the bat
    b0=px(C,hw); past=px(C,c.world(list(t.heroP(f-6)))); td=past-b0; tl=np.hypot(*td); td=td/max(tl,1e-6)
    a=px(C,PIV); b=px(C,TIP); best=1e9; along=0
    for s in np.linspace(0,1,25):
        p=a+(b-a)*s; v=p-b0; al=v@td; pe=abs(v[0]*td[1]-v[1]*td[0])
        if al>0 and pe<best: best=pe; along=al
    bang=np.degrees(np.arctan2(b[1]-a[1],b[0]-a[0])); tang=np.degrees(np.arctan2(td[1],td[0]))
    dang=abs(((bang-tang)+90)%180-90)
    return dict(f=f,face=sh,rim=shr,tube=tube,gap=gap,bat=(best/q['s'],along/q['s'],dang),bpx=(a,b),x=q['x'],y=q['y'],s=q['s'])
D14=([-89.49,3.65,2.36,-0.59,-0.63,1.32],[-193.27,3.13,2.66,-0.06,0.42,-1.55])
def run(p0,p1,slack=0.7,warp=None,frames=None):
    t.SLACK=slack; t.WARP=warp; o=t.frames(p0,p1,0); t.WARP=None
    return [frame(q) for q in o if (frames is None or q['f'] in frames)]
def show(R):
    for r in R:
        fa=r['face']; ri=r['rim']
        print('%d face: %s tube %d | rim: %s | bat: %.2f off the tail line, %.1f along, %d deg | he %d,%d %d px'%(r['f'],' '.join('%s %.2f'%(NAMES[i],fa[i]) for i in range(NK) if fa[i]>0) or 'clear',r['tube'],' '.join('%s %.2f'%(NAMES[i],ri[i]) for i in range(NK) if ri[i]>0) or 'clear',r['bat'][0],r['bat'][1],r['bat'][2],r['x'],r['y'],r['s']))
if __name__=='__main__':
    R=run(*D14,frames=set(range(6592,6637)))
    show(R)
    r=[x for x in R if x['f']==6610][0]; print('bat px on 6610',r['bpx'])
def only(kinds):
    global V0,E1,E2,CEN,RAD,KIND
    m=np.isin(KIND,kinds); V0=V0[m]; E1=E1[m]; E2=E2[m]; CEN=CEN[m]; RAD=RAD[m]; KIND=KIND[m]
