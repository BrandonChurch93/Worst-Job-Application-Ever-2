import sys, numpy as np
sys.path.insert(0,'/tmp'); import coil as c, coil3 as c3
G=np.array([5.2,5.45]); RO=1.525
BEAMS=[(-1.41,-1.07,'B0'),(-0.76,-0.42,'B1'),(-0.11,0.23,'B2'),(0.54,0.88,'B3'),(1.17,1.55,'rim')]
def ball(t):
    f=int(np.floor(t)); u=t-f; a=c.R[f]; b=c.R[min(f+1,6599)]
    g=lambda k: a[k]+(b[k]-a[k])*u
    return np.array([(g('x')-960)/96, g('y')/96-c.Y2, g('z')/96])
def az(p):  # degrees from north (up the page), clockwise through east
    return np.degrees(np.arctan2(p[0]-G[0], -(p[1]-G[1])))%360
def near(a,b): return abs((a-b+180)%360-180)
def cross(E,B):
    d=B[:2]-E[:2]; m=E[:2]-G
    A=d@d; Bq=2*m@d; C=m@m-RO*RO
    disc=Bq*Bq-4*A*C
    if disc<0: return None
    t=(-Bq-np.sqrt(disc))/(2*A)
    return t
def frame(E,B):
    t=cross(E,B)
    if t is None or t<=0 or t>=1: return None
    W=E[:2]+t*(B[:2]-E[:2]); a=az(W)
    out={}
    for name,dz in (('top',0.33),('mid',0),('bot',-0.33)):
        out[name]=E[2]+t*(B[2]+dz-E[2])
    return a,out,t
def covered(a,z0,z1):
    # share of the band z0..z1 at the wall that a beam covers
    cov=0
    for lo,hi,n in BEAMS:
        if near(a,0)<58 and n in ('B2','B3','rim'): continue
        if n=='B3' and near(a,180+11.5)<54: continue
        cov+=max(0,min(hi,z1)-max(lo,z0))
    return cov/(z1-z0)
def table(p0,p1,n=84,show=True):
    rows=[]
    for j in range(1,n):
        k=c.smooth(j/n); E,_=c3.pose(p0,p1,k); B=ball(6555+j/2)
        r=frame(E,B)
        if r is None: rows.append((6555+j,None)); continue
        a,z,t=r
        cv=covered(a,z['bot'],z['top'])
        rows.append((6555+j,(az(B),B[2],az(E),E[2],a,z['bot'],z['top'],cv)))
    if show:
        for f,r in rows:
            if r: print('%d ball az %3.0f z %5.2f | eye az %3.0f z %5.2f | wall az %3.0f band %5.2f..%5.2f covered %.2f'%((f,)+r))
    return rows
if __name__=='__main__':
    v=list(map(float,sys.argv[1:13])); table(v[:6],v[6:])
