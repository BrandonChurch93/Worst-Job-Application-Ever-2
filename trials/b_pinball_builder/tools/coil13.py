import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil as c, coil3 as c3, coil6 as k
T=k.T
AX=np.array([5.2,5.43])
SIGN=[(4.5,2.5,-1.0),(6.6,2.5,-1.0),(4.5,3.75,-1.0),(6.6,3.75,-1.0)]
BOARD=[(2.6,-0.85,-1.5),(4.6,-0.85,-1.5),(2.6,-0.2,-1.5),(4.6,-0.2,-1.5)]
WX=(4.85,5.1,5.4,5.7,6.0,6.3,6.5,6.7); WY=(2.8,3.1,3.4,3.75)
ROLL=0.0
WARP=None
SLACK=0.0
PHASE=0.0
SAG=0.0
BOW=0.0
def pose2(p0,p1,k):
    ka=k+SLACK*(np.sin(2*np.pi*(k-PHASE))+np.sin(2*np.pi*PHASE))/(2*np.pi)
    A=np.radians(p0[0]+(p1[0]-p0[0])*ka); g=np.sin(np.pi*k)**2; R=p0[1]+(p1[1]-p0[1])*k+BOW*g; H=p0[2]+(p1[2]-p0[2])*k-SAG*g
    at=np.array([5.2+p0[3]+(p1[3]-p0[3])*k, 5.43+p0[4]+(p1[4]-p0[4])*k, p0[5]+(p1[5]-p0[5])*k])
    return at+np.array([-R*np.sin(A), R*np.cos(A), H]), at
FLOOR=-3.0
def heroP(f):
    w=c3.hero(6555+(f-6555)/2); return np.array([w[0]/96, -(w[1]-540)/96-c.Y2, w[2]/96])
def floorshare(C,n=(64,36)):
    e,f,r,u=C; W,H=n; xs=(np.arange(W)+0.5)/W*2-1; ys=1-(np.arange(H)+0.5)/H*2
    X,Y=np.meshgrid(xs,ys); D=f[None,None,:]+X[...,None]*T*16/9*r[None,None,:]+Y[...,None]*T*u[None,None,:]
    with np.errstate(divide='ignore',invalid='ignore'):
        t=(FLOOR*96-e[2])/D[...,2]
    P=e[None,None,:]+D*t[...,None]
    px=P[...,0]/96; py=-(P[...,1]-540)/96-c.Y2
    ok=(t>0)&(px>-6.75)&(px<6.75)&(py>0.3)&(py<11.0)
    return float(ok.mean())
def frames(p0,p1,e=0.5,n=82):
    out=[]
    for f in range(6564,6637):
        u=(f-6564)/73; kk=e*c.smooth(u)+(1-e)*u
        if WARP: kk=WARP(u)
        ey,at=pose2(p0,p1,kk); C=k.cam(ey,at); h=c3.hero(6555+(f-6555)/2)
        x,y,s,_=c.proj(c.world(ey),c.world(at),h)
        hp=heroP(f)
        if ROLL:
            th=np.radians(ROLL*(1-kk)); e_,f_,r_,u_=C; C=(e_,f_,r_*np.cos(th)+u_*np.sin(th),u_*np.cos(th)-r_*np.sin(th))
            q_=k.pt(C,list(hp)); x=q_[0]*2; y=q_[1]*2
        b=hp[:2]-AX; l=np.array(ey[:2])-AX
        rad=float(np.hypot(*b))
        phi=float(np.degrees(np.arccos(np.clip((b@l)/(np.hypot(*b)*np.hypot(*l)+1e-9),-1,1))))
        cut=False; cb=False
        for nm,S in (('b',BOARD),):
            pts=[k.pt(C,p) for p in S]
            ins=[p is not None and 24<=p[0]<=936 and 24<=p[1]<=516 for p in pts]
            near=[p is not None and -24<=p[0]<=984 and -24<=p[1]<=564 for p in pts]
            one=any(near) and not all(ins)
            if nm=='b': cb=one
            cut=cut or one
        nin=0; nall=0
        for xx in WX:
            for yy in WY:
                pp=k.pt(C,(xx,yy,-1.0)); nall+=1
                if pp is not None and 0<=pp[0]<=960 and 0<=pp[1]<=540: nin+=1
        roof=0<nin<nall
        out.append(dict(roof=roof,f=f,x=x/2,y=y/2,s=s/2,eye=ey,at=at,phi=phi,rad=rad,cut=cut,cb=cb,signin=all(ins),C=C))
    return out
def met(p0,p1,e=0.5):
    o=frames(p0,p1,e); m={}
    end=[q for q in o if q['f']>=6622]
    m['slo']=min(q['s'] for q in o); m['shi']=max(q['s'] for q in o); m['under']=sum(1 for q in o if q['s']<110)
    m['ylo']=min(q['y'] for q in o); m['yhi']=max(q['y'] for q in o)
    m['xlo']=min(q['x']-q['s']/2 for q in o); m['xhi']=max(q['x']+q['s']/2 for q in o)
    m['ex']=(min(q['x'] for q in end),max(q['x'] for q in end))
    m['phi']=[round(q['phi']) for q in end if q['f']%2==0]
    hel=[q for q in end if q['f']<=6630]
    m['philo']=min(q['phi'] for q in hel); m['phihi']=max(q['phi'] for q in hel)
    run=0; best=0; early=0
    for q in o:
        run=run+1 if q['cut'] else 0; best=max(best,run)
        if q['f']<=6580 and q['cut']: early+=1
    m['cutrun']=best; m['cutearly']=early
    m['floor']=min(floorshare(q['C']) for q in end if q['f']%4==2)
    m['police']=max(k.share(q['C'],k.POLICE) for q in end if q['f']%4==2)
    m['roof']=sum(1 for q in o if q['roof']); m['roof0']=sum(1 for q in o if q['roof'] and q['f']<6590)
    m['near']=min(np.hypot(q['eye'][0]-5.2,q['eye'][1]-5.43) for q in o)
    m['inbox']=any(3.95<q['eye'][0]<7.05 and 2.0<q['eye'][1]<4.1 and q['eye'][2]<-0.4 for q in o)
    m['east']=max(q['eye'][0] for q in o)
    m['eye1']=[round(float(v),2) for v in o[-1]['eye']]; m['eye0']=[round(float(v),2) for v in o[0]['eye']]
    return m
def pen(m):
    p=0
    p+=max(0,118-m['slo'])/4+max(0,m['shi']-270)/10
    p+=max(0,190-m['ylo'])/8+max(0,m['yhi']-350)/8
    p+=max(0,20-m['xlo'])/10+max(0,m['xhi']-940)/10
    p+=max(0,480-m['ex'][0])/10+max(0,m['ex'][1]-620)/10
    p+=max(0,60-m['philo'])/5+max(0,m['phihi']-120)/5
    p+=m['cutearly']*1.0+max(0,m['cutrun']-4)*0.5
    p+=max(0,0.85-m['floor'])*40+max(0,m['police']-0.08)*40
    p+=max(0,2.3-m['near'])*10+(10 if m['inbox'] else 0)+max(0,m['east']-9.9)*10
    return p
def line(p,s,m):
    return '%.1f %s | ball %d..%d under110 %d | y %d..%d | end x %d..%d phi %s | cut early %d run %d | floor %.2f police %.2f | eye1 %s'%(p,s,m['slo'],m['shi'],m['under'],m['ylo'],m['yhi'],m['ex'][0],m['ex'][1],m['phi'],m['cutearly'],m['cutrun'],m['floor'],m['police'],m['eye1'])
if __name__=='__main__':
    v=list(map(float,sys.argv[1:13])); e=float(sys.argv[13]) if len(sys.argv)>13 else 0.5
    m=met(v[:6],v[6:],e); print(line(pen(m),v[6:],m)); print('eye0',m['eye0'],'near',round(m['near'],2),'east',round(m['east'],2))
