import sys, itertools, numpy as np; sys.path.insert(0,'/tmp')
import search as s
C=np.array([5.2,5.5,-0.9]); L=np.array([4.6,7.0,-2.5])
def run(fe,fa,a,b):
    e0=s.world(fe); a0=s.world(fa); out=[]; prev=None; turn=0
    for i in range(len(s.F)):
        kk=1-(1-s.U[i]**a)**b
        eye=e0+(s.END_E-e0)*kk; tgt=a0+(s.END_A-a0)*kk
        x,y,sz,f=s.proj(eye,tgt,s.Wd[i])
        if prev is not None: turn=max(turn,np.degrees(np.arccos(np.clip(prev@f,-1,1))))
        prev=f; out.append((s.F[i],x,y,sz,kk))
    return out,turn
if __name__=='__main__':
    best={}
    for A,D,E,t,a,b in itertools.product([-55,-40,-25,-10,5,20,40,60,80],[3.5,4,4.5,5,5.5],[2,6,12,20,30],[0,0.15,0.3,0.45],[1,1.3,1.6,2],[4,6,8,12,16,24]):
        ar=np.radians(A); e=np.radians(E)
        fe=C+D*np.array([-np.sin(ar)*np.cos(e),np.cos(ar)*np.cos(e),np.sin(e)]); fa=C+(L-C)*t
        out,turn=run(fe,fa,a,b)
        first=[o for o in out if o[0]<=6590]
        if turn>6 or not all(640<=o[1]<=1280 and 360<=o[2]<=720 and o[3]>=250 for o in first): continue
        margin=min(min(o[1],1920-o[1],o[2],1080-o[2]) for o in out)
        if A not in best or best[A][0]<margin: best[A]=(margin,min(o[3] for o in first),A,D,E,t,a,b,turn,fe.round(2).tolist(),fa.round(2).tolist())
    for kx in sorted(best): print('margin %4.0f size %3.0f A %3d D %.1f E %2d t %.2f a %.1f b %2d turn %.1f eye %s at %s'%best[kx])
