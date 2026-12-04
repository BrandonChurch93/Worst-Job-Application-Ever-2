import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil as c, coil3 as c3
T=np.tan(np.radians(20))
def cam(ey,at):
    e=c.world(ey); a=c.world(at); f=a-e; f=f/np.linalg.norm(f); r=np.cross(f,[0,0,1.]); r/=np.linalg.norm(r); u=np.cross(r,f); return e,f,r,u
def pt(C,p):
    e,f,r,u=C; d=c.world(p)-e; z=d@f
    if z<=1e-6: return None
    return 480+(d@r)/(z*T*16/9)*480, 270-(d@u)/(z*T)*270, z
def share(C,box,n=(96,54)):
    # share of the frame whose ray first meets the box (nothing in front considered)
    e,f,r,u=C; W,H=n; xs=(np.arange(W)+0.5)/W*2-1; ys=1-(np.arange(H)+0.5)/H*2
    X,Y=np.meshgrid(xs,ys); D=f[None,None,:]+X[...,None]*T*16/9*r[None,None,:]+Y[...,None]*T*u[None,None,:]
    lo=c.world([box[0],box[3],box[4]]); hi=c.world([box[1],box[2],box[5]])
    lo,hi=np.minimum(lo,hi),np.maximum(lo,hi)
    with np.errstate(divide='ignore',invalid='ignore'):
        t1=(lo-e)/D; t2=(hi-e)/D
    tn=np.minimum(t1,t2).max(axis=2); tf=np.maximum(t1,t2).min(axis=2)
    return float(((tf>=tn)&(tf>0)).mean())
POLICE=(4.25,6.75,2.3,3.8,-2.5,-0.5); BEACON=(5.5,2.75,-0.4)
def run(p0,p1,e=0.5,n=82,frames=range(6564,6637)):
    out=[]
    for f in frames:
        u=(f-6555)/n; k=e*c.smooth(u)+(1-e)*u
        ey,at=c3.pose(p0,p1,k); C=cam(ey,at); h=c3.hero(6555+(f-6555)/2)
        x,y,s,_=c.proj(c.world(ey),c.world(at),h)
        b=pt(C,BEACON); br=None
        if b: br=96*0.4/(b[2]*T)*270  # radius px at 960
        out.append(dict(f=f,x=x/2,y=y/2,s=s/2,eye=ey,at=at,beacon=(b[0],b[1],br) if b else None,police=share(C,POLICE) if f in (6590,6622,6628,6636) else None,k=k))
    return out
def show(p0,p1,e=0.5):
    o=run(p0,p1,e)
    def bvis(q):
        if not q['beacon']: return 0
        x,y,r=q['beacon']; return max(0,min(2*r, x+r, 960-(x-r), y+r, 540-(y-r))) if (-r<x<960+r and -r<y<540+r) else 0
    L=o[-1]
    print('p0',p0,'p1',p1,'e',e)
    print('  end eye',[round(float(v),2) for v in L['eye']],'at',[round(float(v),2) for v in L['at']])
    print('  him: x %d..%d  y %d..%d  ball %d..%d | 6636: x %d y %d ball %d | 6628: x %d y %d'%(min(q['x'] for q in o),max(q['x'] for q in o),min(q['y'] for q in o),max(q['y'] for q in o),min(q['s'] for q in o),max(q['s'] for q in o),L['x'],L['y'],L['s'],o[64]['x'],o[64]['y']))
    print('  police share 6590 %.2f 6622 %.2f 6628 %.2f 6636 %.2f | beacon px in frame 6622..6634: %s'%tuple([q['police'] for q in o if q['police'] is not None]+[' '.join('%d:%d'%(q['f'],bvis(q)) for q in o if 6622<=q['f']<=6634 and q['f']%4==2)]))
    print('  x by frame: '+' '.join('%d:%d,%d'%(q['f'],q['x'],q['y']) for q in o[::6]))
    return o
if __name__=='__main__':
    show([-90,4.6,2.75,0,0,1.6],[-210,3.9,0.85,0.35,0.1,-1.25])
