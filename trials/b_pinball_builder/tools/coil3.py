import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil as c
def hero(t):
    f=int(np.floor(t)); u=t-f; a=c.R[f]; b=c.R[min(f+1,6599)]
    return np.array([a['x']+(b['x']-a['x'])*u-960, 540-(a['y']+(b['y']-a['y'])*u), a["z"]+(b["z"]-a["z"])*u])
def pose(p0,p1,k):
    # p = (A deg, R, H, tx, ty, tz): at = garage centre + t ; eye = at + [-R sin A, R cos A, H] in page balls (x from MID, y down the tier, z up)
    A=np.radians(p0[0]+(p1[0]-p0[0])*k); R=p0[1]+(p1[1]-p0[1])*k; H=p0[2]+(p1[2]-p0[2])*k
    at=np.array([5.2+p0[3]+(p1[3]-p0[3])*k, 5.43+p0[4]+(p1[4]-p0[4])*k, p0[5]+(p1[5]-p0[5])*k])
    return at+np.array([-R*np.sin(A), R*np.cos(A), H]), at
def run(p0,p1,n=84):
    out=[]
    for j in range(n):
        k=c.smooth(j/n); e,a=pose(p0,p1,k)
        x,y,s,_=c.proj(c.world(e),c.world(a),hero(6555+j/2))
        out.append((6555+j,x/2,y/2,s/2))
    return out
def ends(p):
    e,a=pose(p,p,0); return [round(float(v),2) for v in e],[round(float(v),2) for v in a]
if __name__=='__main__':
    v=list(map(float,sys.argv[1:13])); p0=v[:6]; p1=v[6:]
    o=run(p0,p1)
    print('from eye/at',ends(p0),'to',ends(p1))
    print(' '.join('%d:%d,%d,%d'%(f,x,y,s) for f,x,y,s in o[::3]))
    print('x %d..%d y %d..%d size %d..%d ; 6638: %d,%d'%(min(q[1] for q in o[1:74]),max(q[1] for q in o[1:74]),min(q[2] for q in o[1:]),max(q[2] for q in o[1:]),min(q[3] for q in o),max(q[3] for q in o),o[83][1],o[83][2]))
